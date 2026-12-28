/**
 * The mouth that somebody has drawn for her. It stays their drawing, but it is alive like a rubber band: the corners
 * rise when she laughs and sink when she sulks, and when she talks it opens and shows an inside.
 */
import type { MouthShape } from '../content/types.ts';
import { curve, smudge, type P2, type P3 } from './brush.ts';

/** A mouth as the player has drawn it and as it stands in the save file: strokes made of points, each with the width of the pen. */
export type Drawn = [x: number, y: number, width: number][][];
/** The same for everybody who only looks at it. */
export type Strokes = readonly (readonly P3[])[];

/** What a mood does to the drawing. Whatever is not named stays as it was drawn. */
interface Bend {
  /** So many times as wide and as high. */
  wide?: number;
  tall?: number;
  /** So far its corners rise, in units of her drawing. */
  up?: number;
  /** One corner is higher than the other. */
  turn?: number;
  /** So much it trembles. */
  wave?: number;
}

const BENDS: Partial<Record<MouthShape, Bend>> = {
  grin: { wide: 1.12, up: 6 },
  laugh: { wide: 1.1, tall: 1.15, up: 7 },
  smirk: { up: 2, turn: -0.12 },
  open: { wide: 0.95, tall: 1.15 },
  hey: { wide: 0.92, tall: 1.12 },
  pout: { wide: 0.82, up: -11 },
  flat: { tall: 0.8, up: -5 },
  wobble: { up: -6, wave: 1.7 },
  dizzy: { turn: 0.06, wave: 2.4 },
  kiss: { wide: 0.72 },
};

/** A dot has no corners: even the smallest mouth bends as if it were so wide. */
const NARROWEST = 30;
/** The middle of the mouth sinks a little when its corners rise. */
const LEVEL = 0.4;

/** So far it opens while she talks: shut, half open, open. */
export const OPEN = [0, 0.3, 0.6] as const;
/** The lipstick is pressed on harder than the pen of the player. */
const PRESSED = 1.3;
const INSIDE = '#4a0a24';
const TONGUE = { fill: '#e0557f', edge: '#8e1f49' };
const TEETH = '#f6f1f4';
/** A short straight line so deep inside of the mouth is the gap between two teeth. */
const GAP = { deep: 5, narrow: 0.25, straight: 0.85 };

export interface DrawnLook {
  shape: MouthShape;
  /** 0 is shut, 1 as far as it goes. */
  open: number;
  color: string;
  seed: number;
}

export function paintDrawnMouth(
  ctx: CanvasRenderingContext2D,
  drawn: Strokes,
  { shape, open, color, seed }: DrawnLook,
): void {
  const shut = withHerMood(drawn, shape, seed);
  const strokes = open > 0 ? pulledApart(shut, open) : shut;
  if (open > 0) paintInside(ctx, strokes, open, color);
  for (const [nth, points] of strokes.entries()) {
    const pressed = points.map(([x, y, width]): P3 => [x, y, width * PRESSED]);
    smudge(ctx, pressed, color, seed + nth);
  }
}

export function withHerMood(drawn: Strokes, shape: MouthShape, seed = 0): Strokes {
  const bend = BENDS[shape];
  if (!bend) return drawn;
  const { wide = 1, tall = 1, up = 0, turn = 0, wave = 0 } = bend;
  const across = reach(drawn, 0);
  const down = reach(drawn, 1);
  const half = Math.max(NARROWEST, across.size) / 2;
  return eachPoint(drawn, ([x, y, width]) => {
    const dx = x - across.middle;
    const corner = (dx / half) ** 2;
    const rise = up * (corner - LEVEL) - turn * dx - wave * Math.sin(x * 0.33 + seed);
    return [across.middle + dx * wide, down.middle + (y - down.middle) * tall - rise, width];
  });
}

/** How far a drawing reaches across (0) or down (1), and where its middle is. */
export function reach(drawn: Strokes, axis: 0 | 1): { size: number; middle: number } {
  const all = drawn.flatMap((stroke) => stroke.map((point) => point[axis]));
  const [least, most] = [Math.min(...all), Math.max(...all)];
  return { size: most - least, middle: (least + most) / 2 };
}

/** The jaw goes down: the lower a line lies, the further it goes, and most of all in the middle. */
function pulledApart(drawn: Strokes, open: number): Strokes {
  const across = reach(drawn, 0);
  const down = reach(drawn, 1);
  const width = Math.max(8, across.size);
  const left = across.middle - across.size / 2;
  const top = down.middle - down.size / 2;
  /** A single thin line has no height that could stretch, so it opens further. */
  const jaw = 9 * Math.max(0.35, 1.5 - down.size / 24);
  return eachPoint(drawn, ([x, y, thick]) => {
    const middle = Math.sin(Math.PI * Math.min(1, Math.max(0, (x - left) / width)));
    const low = (y - top) / Math.max(6, down.size);
    const drop = 0.42 * (y - top) + jaw * middle * (0.35 + 0.65 * low) - 2;
    return [x - (x - across.middle) * 0.1 * open, y + open * drop, thick];
  });
}

/** Between the lines is everything that a rubber band around the drawing would hold. */
function paintInside(ctx: CanvasRenderingContext2D, strokes: Strokes, open: number, color: string): void {
  const band = rubberBand(strokes.flatMap((points) => curve(points, 6)).map(([x, y]): P2 => [x, y]));
  if (band.length < 3) return;
  const isGrin = strokes.some((points) => isGapInTeeth(points, band, reach(strokes, 0).size));
  ctx.save();
  ctx.beginPath();
  for (const [x, y] of band) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = isGrin ? TEETH : INSIDE;
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.clip();
  if (!isGrin) paintTongue(ctx, strokes, Math.max(...band.map(([, y]) => y)), open);
  ctx.restore();
}

function paintTongue(ctx: CanvasRenderingContext2D, strokes: Strokes, bottom: number, open: number): void {
  const { size, middle } = reach(strokes, 0);
  ctx.beginPath();
  ctx.ellipse(middle + 2, bottom + 3 - 4 * open, size * 0.27, 10 * open, 0.05, 0, 7);
  ctx.fillStyle = TONGUE.fill;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = TONGUE.edge;
  ctx.stroke();
}

const eachPoint = (drawn: Strokes, move: (point: P3) => P3): Strokes =>
  drawn.map((stroke) => stroke.map(move));

function isGapInTeeth(points: readonly P3[], band: readonly P2[], wideMouth: number): boolean {
  const [across, down] = [reach([points], 0), reach([points], 1)];
  if (across.size > wideMouth * GAP.narrow || depth(band, [across.middle, down.middle]) < GAP.deep)
    return false;
  const steps = points.slice(1).map(([x, y], nth) => Math.hypot(x - points[nth][0], y - points[nth][1]));
  const length = steps.reduce((sum, step) => sum + step, 0);
  const [from, to] = [points[0], points[points.length - 1]];
  return Math.hypot(to[0] - from[0], to[1] - from[1]) > length * GAP.straight;
}

/** The convex hull, from the left end along the top and back along the bottom. */
function rubberBand(points: readonly P2[]): P2[] {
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
function depth(band: readonly P2[], point: P2): number {
  const distances = band.map((from, nth) => {
    const to = band[(nth + 1) % band.length];
    return Math.abs(side(from, to, point)) / (Math.hypot(to[0] - from[0], to[1] - from[1]) || 1);
  });
  return Math.min(...distances);
}
