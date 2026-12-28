/** The strokes of the logo. They are drawn like her hair: every one is a lock that starts as a point, swells and runs out. */
import { drift } from '../../art/chance.ts';
import { ahead, along, aside, curve, wayAt, wayTo, type P2 } from '../../art/places.ts';
import { poly } from '../scrawl.ts';

/** From the first touch of the brush to the last. */
export type Lock = [x: number, y: number, w: number][];

/** The outline of a stroke. `cut` takes that much away from the side that looks to (x, y): what is left over is the shade. */
export function lock(points: Lock, seed: number, steps = 5, cut: P2 = [0, 0]): string {
  const line = curve(points, steps);
  const there: P2[] = [];
  const back: P2[] = [];
  line.forEach((place, i) => {
    const way = wayAt(line, i);
    const half = Math.max(0.2, place[2]) / 2;
    const tremble = 0.2 * Math.min(1.6, 0.35 + half * 0.16);
    const bend = (i * 3.8) / steps;
    /** Above 0 it goes off the right side of the stroke, below 0 off the left one. */
    const off = way[0] * cut[1] - way[1] * cut[0];
    let right = half + drift(bend, seed) * tremble - Math.max(0, off);
    let left = half + drift(bend, seed + 31) * tremble - Math.max(0, -off);
    if (right + left < 0) {
      // More was cut off than there is: both edges meet.
      if (off > 0) right = -left;
      else left = -right;
    }
    there.push(aside(place, way, right));
    back.push(aside(place, way, -left));
  });
  return poly([...there, ...back.reverse()]);
}

/** The same stroke with so much more on every side. A pointed end stays pointed, it only reaches further. */
export function grow(points: Lock, by: number, reach = 1.5): Lock {
  const grown = points.map(([x, y, w]): Lock[number] => [x, y, w + 2 * by]);
  const [first, second] = points;
  const [last, beforeLast] = [points[points.length - 1], points[points.length - 2]];
  const isPointed = ([, , w]: Lock[number]): boolean => w < 2;
  const pointBeyond = (end: Lock[number], from: Lock[number]): Lock[number] => [
    ...ahead(end, wayTo(from, end), by * reach),
    0,
  ];
  if (isPointed(last)) grown.splice(-1, 1, [last[0], last[1], by * 1.25], pointBeyond(last, beforeLast));
  if (isPointed(first)) grown.splice(0, 1, pointBeyond(first, second), [first[0], first[1], by * 1.25]);
  return grown;
}

interface Hair {
  /** Where on the stroke it begins and ends, 0 to 1. */
  from: number;
  to: number;
  /** It drifts from one side of the stroke to the other: -1 and 1 are its edges. */
  sides: readonly [begin: number, end: number];
  width: number;
}

/** A hair inside a stroke. */
export function hair(points: Lock, { from, to, sides, width }: Hair): Lock {
  const line = curve(points, 8);
  return Array.from({ length: 9 }, (_, i): Lock[number] => {
    const t = i / 8;
    const far = (from + (to - from) * t) * (line.length - 1);
    const nth = Math.min(line.length - 2, Math.floor(far));
    const [before, after] = [line[nth], line[nth + 1]];
    const part = far - nth;
    const wide = before[2] + (after[2] - before[2]) * part;
    const off = ((sides[0] + (sides[1] - sides[0]) * t) * wide) / 2;
    const place = aside(along(before, after, part), wayTo(before, after), -off);
    return [...place, width * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1))];
  });
}
