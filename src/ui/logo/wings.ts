/** The wings behind the words, and the warm light of the bulb on them. */
import { dice, wob } from '../../art/chance.ts';
import { curve, middle, type P2, type P3 } from '../../art/places.ts';
import { area, at, blob, clip, ink, line, PINK, rim } from '../scrawl.ts';
import { grow, hair, lock, type Lock } from './lock.ts';
import type { Palette } from './palette.ts';
import { BULB, onSide, type Side } from './plan.ts';

type Points = readonly (readonly number[])[];

// prettier-ignore
const UPPER = {
  border: [[30, 340], [33, 256], [83, 174], [175, 104], [285, 56], [405, 22], [530, 5], [588, 17], [592, 48], [560, 102], [528, 162], [514, 228], [503, 298], [456, 346], [325, 368], [175, 374]],
  shadeNearTheBulb: [[30, 380], [30, 230], [95, 170], [195, 150], [255, 220], [235, 300], [195, 390]],
  shadeAtTheTips: [[615, 0], [605, 60], [548, 162], [534, 300], [456, 366], [395, 374], [463, 312], [484, 228], [496, 150], [534, 80]],
  light: [[315, 92], [415, 62], [455, 74], [425, 112], [335, 128], [255, 146]],
  veins: [
    [[35, 320], [175, 206], [335, 126], [540, 62]],
    [[37, 330], [205, 258], [365, 214], [512, 188]],
    [[39, 338], [205, 312], [365, 290], [497, 276]],
  ],
  frontEdge: [[33, 262], [83, 184], [177, 114], [287, 66], [407, 33], [530, 16], [590, 30]],
  /** Short strokes from the outer edge into the wing: from there, to there. */
  notches: [
    [[574, 80], [528, 94]],
    [[546, 138], [498, 142]],
    [[528, 196], [478, 192]],
    [[520, 254], [470, 244]],
    [[498, 314], [454, 290]],
  ],
};
// prettier-ignore
const LOWER = {
  border: [[30, 340], [165, 340], [305, 356], [395, 386], [417, 428], [395, 470], [345, 500], [275, 512], [195, 500], [105, 466], [35, 424]],
  light: [[295, 480], [365, 470], [405, 430], [391, 396], [355, 380], [435, 370], [435, 480], [335, 530], [255, 530]],
  veins: [
    [[35, 380], [165, 400], [275, 440], [335, 500]],
    [[55, 360], [205, 372], [315, 392], [399, 424]],
  ],
};
// prettier-ignore
const TAIL: Lock = [[225, 480, 34], [305, 512, 34], [388, 547, 25], [468, 566, 18], [532, 551, 12], [550, 520, 6], [532, 504, 0]];

/** Both wings are the same drawing, but the hand trembles in another way. */
const seedOf = (side: Side): number => (side > 0 ? 5 : 3);

export const wing = (side: Side, colours: Palette): string =>
  tail(side, colours) + lowerWing(side, colours) + upperWing(side, colours);

function tail(side: Side, colours: Palette): string {
  const seed = seedOf(side);
  const stroke = TAIL.map(([x, y, w]): Lock[number] => [...onSide(side)([x, y]), w]);
  const fold = hair(stroke, { from: 0.2, to: 0.86, sides: [0.1, 0.1], width: 3 });
  return [
    at(lock(grow(stroke, 9), seed), colours.line),
    at(lock(stroke, seed), colours.deep),
    at(lock(stroke, seed, 5, [0, 9]), colours.wing),
    at(lock(fold, seed, 2), colours.line),
  ].join('');
}

function lowerWing(side: Side, colours: Palette): string {
  const seed = seedOf(side);
  const border = LOWER.border.map(onSide(side));
  const outline = blob(border);
  const inside = [
    area(LOWER.light.map(onSide(side)), colours.wing),
    ...LOWER.veins.map((points, i) => vein(points, 7, side, seed + 1 + i, colours)),
  ];
  return (
    at(outline, colours.deep) +
    clip(outline, inside.join('')) +
    rim(border, 10, side * 0.25, 0.9, seed, colours.line)
  );
}

function upperWing(side: Side, colours: Palette): string {
  const seed = seedOf(side);
  const border = UPPER.border.map(onSide(side));
  const outline = blob(border);
  const inside = [
    area(UPPER.shadeNearTheBulb.map(onSide(side)), colours.deep),
    at(dryStrokes(side, seed), colours.deep),
    area(UPPER.shadeAtTheTips.map(onSide(side)), colours.deep),
    area(UPPER.light.map(onSide(side)), colours.high),
    ...UPPER.veins.map((points, i) => vein(points, 8, side, seed + 3 + i, colours)),
    frontEdge(side, seed, colours),
    ...UPPER.notches.map(([from, to], i) => notch(from, to, side, seed + i, colours)),
  ];
  return (
    at(outline, colours.wing) +
    clip(outline, inside.join('')) +
    rim(border, 11, side * 0.25, 0.9, seed + 1, colours.line)
  );
}

/** It swells quickly and then gets thinner all the way. */
function vein(points: Points, width: number, side: Side, seed: number, colours: Palette): string {
  const places = curve(points, 5);
  const stroke = places.map((place, i): P3 => {
    const t = i / (places.length - 1);
    return [...onSide(side)(place), width * (t < 0.12 ? 0.5 + t * 4 : 1.04 - t)];
  });
  return line(stroke, colours.line, seed, 0.3);
}

/** The brush ran dry on the way out: that is the shade under the words. */
function dryStrokes(side: Side, seed: number): string {
  const put = onSide(side);
  let strokes = '';
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    const [x, y] = [95 + 40 * dice(i, seed), 190 + 170 * t];
    const length = 130 + 250 * dice(i, seed + 3) * (0.5 + 0.5 * t);
    const stroke: P3[] = [
      [...put([x, y]), 10],
      [...put([x + length * 0.55, y - 24 * (1 - t) - 8]), 8 + 5 * dice(i, seed + 5)],
      [...put([x + length, y - 60 * (1 - t) - 14]), 0],
    ];
    strokes += ink(stroke, seed + i, 0.4);
  }
  return strokes;
}

function frontEdge(side: Side, seed: number, colours: Palette): string {
  const places = curve(UPPER.frontEdge.map(onSide(side)), 6);
  const stroke = places.map(([x, y], i): P3 => {
    const swell = Math.sin(Math.PI * (i / places.length) * 0.86 + 0.24);
    return [x, y, 23 * (0.45 + 0.7 * swell)];
  });
  return line(stroke, colours.rim, seed, 0.2);
}

function notch(
  from: readonly number[],
  to: readonly number[],
  side: Side,
  seed: number,
  colours: Palette,
): string {
  const put = onSide(side);
  const [x, y] = middle(from, to);
  return line(
    [
      [...put(from), 13],
      [...put([x, y + 2]), 6],
      [...put(to), 0],
    ],
    colours.line,
    seed,
  );
}

// ---------------------------------------------------------------- the light of the bulb
/** In two flat steps around the glass. It never leaves the wings. */
export function lightOnTheWings(): string {
  const sides: Side[] = [1, -1];
  const wings = sides.flatMap((side) =>
    [UPPER, LOWER].map(({ border }) => blob(border.map(onSide(side)), 4)),
  );
  return clip(wings.join(''), at(spot(1.95, 3), PINK) + at(spot(1.42, 7), '#ff7a5c'));
}

/** `size` in radii of the bulb. */
function spot(size: number, seed: number): string {
  const points = Array.from({ length: 16 }, (_, i): P2 => {
    const angle = (i / 16) * 6.283;
    const far = BULB.r * size * (1 + 0.1 * wob(i, seed));
    return [BULB.x + Math.cos(angle) * far * 1.12, BULB.y - 4 + Math.sin(angle) * far];
  });
  return blob(points, 4);
}
