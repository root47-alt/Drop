/** The name of the game in letters. */
import type { P2 } from '../../art/places.ts';
import { at } from '../scrawl.ts';
import { LETTERS } from './letters.ts';
import { grow, hair, lock, type Lock } from './lock.ts';
import type { Palette } from './palette.ts';
import { BULB } from './plan.ts';

/** `y` is the middle of the letter. `size`: 1 is as big as the letters are written down. `turn`: in radians. */
type Placed = readonly [letter: string, x: number, y: number, size: number, turn?: number];

const MOTH_GIRL: readonly Placed[] = [
  ['M', 330, 140, 0.78, -0.03],
  ['O', 422, 136, 0.78],
  ['T', 494, 138, 0.78],
  ['H', 570, 136, 0.78],
  ['G', 788, 136, 0.78],
  ['I', 860, 136, 0.78],
  ['R', 894, 138, 0.78],
  ['L', 970, 134, 0.78, 0.02],
];
/** The O is the bulb, and the K lies in front of the bulb. */
const BLAC_UT: readonly Placed[] = [
  ['B', 60, 322, 1.6, -0.03],
  ['L', 182, 326, 1.46],
  ['A', 288, 320, 1.46],
  ['C', 404, 322, 1.46],
  ['U', 858, 322, 1.46],
  ['T', 1004, 318, 1.52],
];
const K: Placed = ['K', 514, 320, 1.46];

export const wordsBehindTheBulb = (colours: Palette): string =>
  drawLetters(MOTH_GIRL, 8.5, 5, colours) + drawLetters(BLAC_UT, 11.5, 7, colours);

export const letterBeforeTheBulb = (colours: Palette): string => drawLetters([K], 11.5, 7, colours);

/**
 * Black around everything and heavier below, flat colour, one flat shade on the side that looks away from the bulb, two hairs in every wide lock.
 * `edge`: how wide the black is. `steps`: places from point to point of a stroke.
 */
function drawLetters(letters: readonly Placed[], edge: number, steps: number, colours: Palette): string {
  let border = '';
  let front = '';
  letters.forEach((letter, nth) => {
    const [, x, , size] = letter;
    const away = x + 40 * size < BULB.x ? -1 : 1;
    strokesOf(letter).forEach((stroke, i) => {
      const seed = nth * 7 + i;
      const widest = Math.max(...stroke.map(([, , w]) => w));
      const shade: P2 = [away * widest * 0.18, widest * 0.18 * 0.7];
      border += lock(moved(grow(stroke, edge * 1.16), edge * 0.12, edge * 0.3), seed, steps - 2);
      front += at(lock(grow(stroke, edge * 0.17, 0.6), seed, steps), colours.line);
      front += at(lock(stroke, seed, steps), colours.shade);
      front += at(lock(stroke, seed, steps, shade), colours.paper);
      if (widest > 15 * size) front += at(twoHairs(stroke, 2.5 * size, i), colours.line);
    });
  });
  return at(border, colours.line) + front;
}

/** A letter turns around the middle of its left side. */
function strokesOf([letter, x, y, size, turn = 0]: Placed): Lock[] {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const put = ([right, down, w]: Lock[number]): Lock[number] => {
    const [a, b] = [right * size, (down - 70) * size];
    return [x + a * cos - b * sin, y + a * sin + b * cos, w * size * 1.2];
  };
  return LETTERS[letter].map((stroke) => stroke.map(put));
}

const moved = (stroke: Lock, right: number, down: number): Lock =>
  stroke.map(([x, y, w]) => [x + right, y + down, w]);

function twoHairs(stroke: Lock, width: number, seed: number): string {
  const atTheBegin = hair(stroke, { from: 0.09, to: 0.34, sides: [-0.1, 0.25], width });
  const atTheEnd = hair(stroke, { from: 0.985, to: 0.76, sides: [0.15, -0.3], width });
  return lock(atTheBegin, seed, 1) + lock(atTheEnd, seed, 1);
}
