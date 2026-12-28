/** Two feathered antennae that grow out of the bulb. */
import { dice } from '../../art/chance.ts';
import { ahead, aside, curve, wayAt, type P2 } from '../../art/places.ts';
import { at } from '../scrawl.ts';
import { grow, lock, type Lock } from './lock.ts';
import type { Palette } from './palette.ts';

// prettier-ignore
const LEFT: P2[] = [[707, 128], [695, 84], [657, 48], [599, 26], [537, 30], [511, 50]];
// prettier-ignore
const RIGHT: P2[] = [[727, 128], [741, 82], [781, 46], [843, 24], [903, 30], [929, 50]];
/** Narrow barbs, close together: so many on each side. */
const BARBS = 21;
const LENGTH = 30;

export const antennae = (colours: Palette): string => antenna(LEFT, 3, colours) + antenna(RIGHT, 8, colours);

/** Every barb has its own thin outline, and one thick outline goes round all of them. */
function antenna(points: readonly P2[], seed: number, colours: Palette): string {
  const line = curve(points, 8);
  let border = '';
  let barbs = '';
  for (const side of [-1, 1]) {
    // From the tip to the root: the lower ones lie on top.
    for (let i = BARBS; i >= 1; i--) {
      const { barb, isInTheShade } = barbAt(line, i, side, seed);
      border += lock(grow(barb, 5), i, 2);
      barbs += at(lock(grow(barb, 1.1), i, 2), colours.line);
      barbs += at(lock(barb, i, 2), isInTheShade ? colours.deep : colours.feather);
    }
  }
  const stem = line.map(([x, y], i): Lock[number] => [x, y, 6.5 - 5 * (i / line.length)]);
  border += lock(grow(stem, 5), seed, 1);
  return at(border, colours.line) + barbs + at(lock(stem, seed, 1), colours.line);
}

/** A barb leaves the stem sideways and bends towards its tip. In the middle of the antenna they are longest. */
function barbAt(
  line: number[][],
  i: number,
  side: number,
  seed: number,
): { barb: Lock; isInTheShade: boolean } {
  const t = i / (BARBS + 0.4);
  const nth = Math.min(line.length - 1, Math.floor(t * (line.length - 1)));
  const way = wayAt(line, nth);
  const length = LENGTH * Math.sin(Math.PI * (0.1 + 0.84 * t)) ** 0.75 * (0.86 + 0.28 * dice(i, seed + side));
  const place = (out: number, on: number): P2 =>
    ahead(aside(line[nth], way, out * side * length), way, on * length);
  return {
    barb: [
      [line[nth][0], line[nth][1], 5],
      [...place(0.5, 0.16), 7.4],
      [...place(1, 0.62), 0],
    ],
    isInTheShade: side > 0 === way[0] > 0,
  };
}
