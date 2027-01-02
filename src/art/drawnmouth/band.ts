/** A rubber band around a drawing (its convex hull), and how well the drawing fills it. */
import { clamp } from '../../engine/ease.ts';
import type { P2 } from '../brush.ts';

/** From the left end along the top and back along the bottom. */
export function rubberBand(points: readonly P2[]): P2[] {
  const inOrder = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return [...halfABand(inOrder), ...halfABand(inOrder.reverse())];
}

function halfABand(points: readonly P2[]): P2[] {
  const half: P2[] = [];
  for (const point of points) {
    while (half.length > 1 && side(half[half.length - 2], half[half.length - 1], point) <= 0) half.pop();
    half.push(point);
  }
  half.pop();
  return half;
}

/** Greater than 0 if you have to turn clockwise at `b` on your way from `a` to `c`. */
const side = (a: P2, b: P2, c: P2): number => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

/** How far a point inside of the band is from its nearest edge. */
export function depthIn(band: readonly P2[], point: P2): number {
  const distances = band.map((from, nth) => {
    const to = band[(nth + 1) % band.length];
    return Math.abs(side(from, to, point)) / (Math.hypot(to[0] - from[0], to[1] - from[1]) || 1);
  });
  return Math.min(...distances);
}

/** The highest and the lowest line that one meets on the way down at `x`. Null if there is none. */
export function edgesAt(lines: readonly (readonly P2[])[], x: number): { top: number; low: number } | null {
  const met = lines.flatMap((line) =>
    line.slice(1).flatMap((to, nth) => {
      const from = line[nth];
      if ((from[0] - x) * (to[0] - x) > 0) return [];
      if (from[0] === to[0]) return [from[1], to[1]];
      return [from[1] + ((to[1] - from[1]) * (x - from[0])) / (to[0] - from[0])];
    }),
  );
  return met.length ? { top: Math.min(...met), low: Math.max(...met) } : null;
}

const COLUMNS = 24;

/** From the left end of a drawing to its right one in even steps. */
export function columns(lines: readonly (readonly P2[])[]): number[] {
  const all = lines.flat().map(([x]) => x);
  const [left, right] = [Math.min(...all), Math.max(...all)];
  return Array.from({ length: COLUMNS + 1 }, (_, nth) => left + ((right - left) * nth) / COLUMNS);
}

/** How far the band stays away from the drawing where the gap is widest: above it and below it. */
export function gapsIn(lines: readonly (readonly P2[])[]): { above: number; below: number } {
  const band = rubberBand(lines.flat());
  const gaps = { above: 0, below: 0 };
  for (const x of columns(lines)) {
    const [line, around] = [edgesAt(lines, x), edgesAt([[...band, band[0]]], x)];
    if (!line || !around) continue;
    gaps.above = Math.max(gaps.above, line.top - around.top);
    gaps.below = Math.max(gaps.below, around.low - line.low);
  }
  return gaps;
}

/** The lowest place of a drawing between two parts of its width (0 to 1). */
export function lowestBetween(lines: readonly (readonly P2[])[], from: number, to: number): P2 {
  const all = columns(lines);
  const part = all.slice(Math.round(clamp(from) * COLUMNS), Math.round(clamp(to) * COLUMNS) + 1);
  const places = part.flatMap((x): P2[] => {
    const edges = edgesAt(lines, x);
    return edges ? [[x, edges.low]] : [];
  });
  return places.reduce((lowest, place) => (place[1] > lowest[1] ? place : lowest), places[0] ?? lines[0][0]);
}
