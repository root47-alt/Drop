/** The small moth who sits on whatever is chosen: on the title, on sliders and, for keys and pads, on every button. Her wings beat by themselves (`wl` and `wr` in the style sheets). */
import type { P3 } from '../../art/places.ts';
import { at, INK, line, PINK, poly, spot } from '../scrawl.ts';
import './moth.css';

const WING = '#dfe5c8';

// ---------------------------------------------------------------- the drawing, 92 x 92
// prettier-ignore
const LEFT_WING = [[45, 48], [30, 24], [10, 14], [5, 32], [16, 48], [32, 54], [20, 64], [24, 80], [36, 74], [45, 58]];
// prettier-ignore
const RIGHT_WING = [[48, 48], [62, 24], [82, 13], [88, 31], [77, 48], [61, 54], [73, 64], [70, 80], [57, 74], [48, 58]];
// prettier-ignore
const BODY: P3[] = [[46, 34, 8], [46.5, 50, 12], [47, 72, 4]];
// prettier-ignore
const LEFT_ANTENNA: P3[] = [[45, 33, 2.6], [40, 20, 2.6], [30, 10, 1.6]];
// prettier-ignore
const RIGHT_ANTENNA: P3[] = [[48, 33, 2.6], [54, 20, 2.6], [63, 9, 1.6]];

export const mothArt = (seed = 1): string =>
  [
    `<g class="wl">${wing(LEFT_WING, 20, seed)}</g>`,
    `<g class="wr">${wing(RIGHT_WING, 73, seed + 1)}</g>`,
    line(BODY, INK, seed),
    line(LEFT_ANTENNA, INK, seed),
    line(RIGHT_ANTENNA, INK, seed + 1),
  ].join('');

function wing(corners: readonly number[][], eyespotX: number, seed: number): string {
  const outline = poly(corners);
  return [
    at(outline, INK, `stroke="${INK}" stroke-width="9" stroke-linejoin="round"`),
    at(outline, WING),
    spot(eyespotX, 32, 6, PINK, seed),
  ].join('');
}
