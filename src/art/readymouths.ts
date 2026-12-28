/** Ready-made mouths, for a controller or for shy people. Drawn on her face around (566, 456), like those that a player draws. */
import type { Drawn } from './drawnmouth.ts';

export const READY_MADE: readonly Drawn[] = [
  [
    [
      [534, 446, 3],
      [548, 456, 4],
      [566, 460, 4.4],
      [586, 455, 4],
      [602, 443, 2.6],
    ],
  ],
  [
    [
      [532, 448, 3],
      [546, 458, 4],
      [562, 452, 3],
      [566, 446, 2],
    ],
    [
      [566, 446, 2],
      [572, 453, 3],
      [588, 458, 4],
      [604, 446, 2.6],
    ],
  ],
  [
    [
      [548, 458, 3],
      [556, 450, 3.6],
      [566, 448, 3.6],
      [577, 451, 3.6],
      [582, 460, 3.6],
      [574, 468, 3.6],
      [562, 469, 3.4],
      [551, 465, 3],
      [548, 457, 3],
    ],
  ],
  [
    [
      [536, 456, 3],
      [544, 449, 3.4],
      [552, 459, 3.4],
      [561, 449, 3.4],
      [570, 459, 3.4],
      [579, 449, 3.4],
      [588, 459, 3.4],
      [598, 450, 2.6],
    ],
  ],
  [
    [
      [532, 444, 3],
      [566, 448, 3.6],
      [602, 440, 3],
    ],
    [
      [532, 444, 3],
      [542, 462, 4],
      [566, 472, 4.4],
      [592, 461, 4],
      [602, 440, 3],
    ],
    [
      [552, 450, 2],
      [553, 460, 2],
    ],
    [
      [580, 449, 2],
      [580, 459, 2],
    ],
  ],
  [
    [
      [546, 464, 3],
      [556, 456, 4],
      [568, 454, 4],
      [580, 458, 4],
      [588, 466, 3],
    ],
  ],
];

/** A mouth as it goes into the save file: fewer points, and shorter numbers. */
export const thinned = (mouth: Drawn): Drawn =>
  mouth.map((stroke) =>
    stroke
      .filter((_, nth) => nth === 0 || nth === stroke.length - 1 || nth % 2 === 0)
      .map(([x, y, width]) => [tenths(x), tenths(y), tenths(width)]),
  );
const tenths = (value: number): number => Math.round(value * 10) / 10;

/** Did somebody take one of these just as it was? What she writes is always true, so she does not write that you drew it. */
export const isReadyMade = (mouth: Drawn): boolean =>
  READY_MADE.some((it) => JSON.stringify(thinned(it)) === JSON.stringify(mouth));
