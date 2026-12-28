/** Somebody has kissed the paper. */
import { dice, wob } from '../../art/chance.ts';
import type { P2, P3 } from '../../art/places.ts';
import { CREAM } from './colours.ts';
import { line } from './lines.ts';
import { blob } from './outlines.ts';
import { at } from './svg.ts';

// prettier-ignore
const UPPER_LIP: P2[] = [[8, 58], [34, 34], [66, 14], [88, 18], [100, 28], [114, 17], [138, 12], [168, 32], [192, 54], [150, 57], [102, 62], [52, 60]];
// prettier-ignore
const LOWER_LIP: P2[] = [[18, 70], [56, 72], [102, 74], [148, 69], [184, 64], [166, 92], [134, 114], [102, 120], [68, 114], [38, 96]];
// prettier-ignore
const SHINE: P3[] = [[60, 96, 0], [98, 103, 5], [140, 94, 0]];

/** 200 x 130, with the fine creases that lipstick leaves. */
export const kissed = (colour = '#e8276a', seed = 3): string =>
  at(blob(UPPER_LIP), colour) +
  at(blob(LOWER_LIP), colour) +
  creases(14, 60, seed) +
  creases(72, 120, seed + 9) +
  line(SHINE, '#ff8fb8', 4);

/** The creases of one lip run from top to bottom and spread to the corners of the mouth. The paper shows through. */
function creases(top: number, bottom: number, seed: number): string {
  const height = bottom - top;
  const lines = Array.from({ length: 17 }, (_, i) => {
    const x = 22 + i * 9.8 + wob(i, seed) * 3;
    const fromMiddle = x - 100;
    const width = 3.2 * (1 - Math.abs(fromMiddle) / 105) + 0.6;
    const crease: P3[] = [
      [x, top + height * dice(i, seed + 2) * 0.4, 0.5],
      [x + fromMiddle * 0.05, (top + bottom) / 2, width],
      [x + fromMiddle * 0.08 + wob(i, seed + 4) * 2, bottom - height * dice(i, seed + 5) * 0.4, 0.5],
    ];
    return line(crease, CREAM, i + seed);
  });
  return lines.join('');
}
