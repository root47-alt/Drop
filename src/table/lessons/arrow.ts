/** The arrow from a lesson to the thing it talks about: two pulls of a white brush with ink around them. */
import type { P3 } from '../../art/brush.ts';
import { CREAM, INK, line } from '../../ui/scrawl.ts';

export type Spot = readonly [x: number, y: number];

/** How thick the brush is at the beginning, in the middle and at the end, and how much ink shows on both sides. */
const SHAFT = [5, 13, 15, 11];
const RIM = 13;
/** The two strokes of the head: how long, and how far they open. */
const HEAD = { length: 46, angle: 0.62 };

/** `bend` is how far the arrow swings out to its left, as a part of its length. */
export function arrow([x0, y0]: Spot, [x1, y1]: Spot, bend: number): string {
  const [dx, dy] = [x1 - x0, y1 - y0];
  const middle: Spot = [(x0 + x1) / 2 + dy * bend, (y0 + y1) / 2 - dx * bend];
  const shaft = SHAFT.map((width, i): P3 => [...pointOn([x0, y0], middle, [x1, y1], i / 3), width]);
  const direction = Math.atan2(y1 - middle[1], x1 - middle[0]);
  const strokes = [shaft, ...[-1, 1].map((side) => barb([x1, y1], direction, side))];
  return drawn(strokes, INK, RIM) + drawn(strokes, CREAM, 0);
}

const drawn = (strokes: readonly P3[][], colour: string, more: number): string =>
  strokes
    .map((points, seed) =>
      line(
        points.map(([x, y, w]) => [x, y, w + more]),
        colour,
        seed + 5,
      ),
    )
    .join('');

function barb([x, y]: Spot, direction: number, side: number): P3[] {
  const back = direction + Math.PI + side * HEAD.angle;
  const at = (far: number): Spot => [x + Math.cos(back) * far, y + Math.sin(back) * far];
  return [
    [...at(-3), 9],
    [...at(HEAD.length / 2), 13],
    [...at(HEAD.length), 6],
  ];
}

/** A point on a curve that is pulled toward `middle`. */
function pointOn(from: Spot, middle: Spot, to: Spot, t: number): Spot {
  const mix = (axis: 0 | 1): number =>
    from[axis] * (1 - t) ** 2 + 2 * middle[axis] * t * (1 - t) + to[axis] * t ** 2;
  return [mix(0), mix(1)];
}
