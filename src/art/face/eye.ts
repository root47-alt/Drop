/** One of her eyes: the ink of a painting that can look around and blink, and the brow above it. */
import { INK, shape, stroke, type P2, type P3 } from '../brush.ts';
import { CORNER_INK, EYE_INK } from '../faceink.ts';
import { ink, type Shift } from './ink.ts';
import { closeIris, drawIris, drawSwirl, outline, type Iris } from './iris.ts';
import {
  comingDown,
  foldComingDown,
  lidsOf,
  lowerEdge,
  openingNow,
  upperEdge,
  type Lids,
  type Side,
} from './lids.ts';
import { MOODS, type FaceLook } from './look.ts';

type Pen = CanvasRenderingContext2D;

/** Middles of the eyes in the master drawing. The head is tilted a little, so the two are not twins. */
export const EYE_AT = [
  { x: 492, y: 385 },
  { x: 631, y: 379 },
] as const;

const WHITE = '#ffffff';
const WHITE_IN_THE_DARK = '#1a0a1f';
/** The red below the black ink. */
const WINE = '#5e0d24';
/** The inner corner of her left eye. Only the painting `calm` shows it. */
const RED_CORNER = '#6b0a1c';
const SHADOW = '#d5cdec';
/** So far she can turn an eye: away from her nose, toward it, and up or down. */
const GAZE = { outwards: 11, inwards: 8, up: 7 };
/** Two white spots, measured from the middle of the iris. */
// prettier-ignore
const SPARKLES: P2[][] = [
  [[-13, -9], [-8, -15], [-2, -12], [-5, -4], [-11, -3]],
  [[8, 9], [12, 6], [13, 10], [9.5, 13]],
];
/** So far shut nothing shows between the lids any more, and here the fold above them is gone. */
const NOTHING_SHOWS = 0.94;
const FOLD_IS_GONE = 0.95;

export function drawEye(pen: Pen, side: Side, look: FaceLook): void {
  const { painting, brow } = MOODS[look.eyes];
  const { open, iris, fold, low, lash } = EYE_INK[painting][side];
  const { seed } = look;
  const shut = Math.min(1, Math.max(0, look.blink));
  const lids = open ? lidsOf(open, side) : null;
  if (lids && iris && shut < NOTHING_SHOWS) drawBetweenTheLids(pen, lids, iris, look, shut);
  drawFold(pen, fold, lids, shut, seed);
  redAndBlack(pen, low, seed);
  redAndBlack(pen, lash, seed, lids ? comingDown(lids, shut) : undefined);
  drawBrow(pen, side, brow, shut, seed);
}

function redAndBlack(pen: Pen, [red, black]: number[][][], seed: number, shift?: Shift): void {
  ink(pen, red, WINE, seed, shift);
  ink(pen, black, INK, seed, shift);
}

// ---------------------------------------------------------------- between the lids
function drawBetweenTheLids(
  pen: Pen,
  lids: Lids,
  painted: readonly number[],
  look: FaceLook,
  shut: number,
): void {
  const { side } = lids;
  const { glow, seed, swirl, spin = 0 } = look;
  const { painting, sparkles } = MOODS[look.eyes];
  const opening = openingNow(lids, comingDown(lids, shut));
  const iris = irisNow(painted, side, look);
  pen.save();
  outline(pen, opening);
  pen.fillStyle = glow > 0.5 ? WHITE_IN_THE_DARK : WHITE;
  pen.fill();
  pen.clip();
  if (painting === 'calm' && side === 1 && glow < 0.5) ink(pen, CORNER_INK, RED_CORNER, seed);
  drawIris(pen, side, iris, seed);
  if (swirl) drawSwirl(pen, side, iris, swirl, spin);
  closeIris(pen, iris, opening);
  drawShadowOfTheLid(pen, lids, shut);
  if (sparkles) drawSparkles(pen, iris);
  pen.restore();
}

/** Where the painted iris is while she looks around, and how large. */
function irisNow([x, y, rx, ry, turn = 0]: readonly number[], side: Side, look: FaceLook): Iris {
  const { gx, gy, pupil, eyes } = look;
  const isInwards = side ? gx < 0 : gx > 0;
  const size = pupil * (MOODS[eyes].iris ?? 1);
  return {
    x: x + gx * (isInwards ? GAZE.inwards : GAZE.outwards),
    y: y + gy * GAZE.up,
    rx: rx * size,
    ry: ry * size,
    turn: (turn * Math.PI) / 180,
  };
}

/** The flat shadow that the lid throws on the eye. */
function drawShadowOfTheLid(pen: Pen, lids: Lids, shut: number): void {
  const { side, left, right } = lids;
  const lid = (x: number): number => {
    const upper = upperEdge(lids, x);
    return upper + (lowerEdge(lids, x) - upper) * shut;
  };
  pen.beginPath();
  for (let x = left; x <= right; x += 3) {
    if (x === left) pen.moveTo(x, lid(x) - 3);
    else pen.lineTo(x, lid(x) - 3);
  }
  for (let x = right; x >= left; x -= 3) {
    const t = (x - left) / (right - left);
    const deep = 8.5 * Math.sin(Math.PI * (side ? 0.96 - 0.9 * t : 0.06 + 0.9 * t) ** 0.8);
    pen.lineTo(x, lid(x) + deep + Math.sin(x * 0.4) * 0.6);
  }
  pen.closePath();
  pen.globalCompositeOperation = 'multiply';
  pen.fillStyle = SHADOW;
  pen.fill();
  pen.globalCompositeOperation = 'source-over';
}

function drawSparkles(pen: Pen, iris: Iris): void {
  for (const sparkle of SPARKLES) {
    const corners = sparkle.map(([x, y]): P2 => [iris.x + x, iris.y + y]);
    shape(pen, corners, WHITE);
  }
}

// ---------------------------------------------------------------- above the eye
/** The fold comes down together with the lid, and it is gone before the eye is shut. */
function drawFold(pen: Pen, fold: number[][][], lids: Lids | null, shut: number, seed: number): void {
  if (shut > FOLD_IS_GONE) return;
  pen.globalAlpha = Math.min(1, (FOLD_IS_GONE - shut) * 2);
  redAndBlack(pen, fold, seed, foldComingDown(lids, shut));
  pen.globalAlpha = 1;
}

/** One stroke, and a thin second one below its middle. Brows are painted over her hair. */
function drawBrow(pen: Pen, side: Side, brow: readonly P3[], shut: number, seed: number): void {
  const eye = EYE_AT[side];
  const inwards = side ? -1 : 1;
  const line = brow.map(([x, y, width], i): P3 => {
    // The head is tilted a little, so the two are not twins.
    if (side) return [eye.x - x * 0.95, eye.y + y * 0.97 + shut * 3 + (i === 1 ? 1.5 : 0), width];
    return [eye.x + x, eye.y + y + shut * 3, width];
  });
  const [, [x1, y1], [x2, y2]] = line;
  stroke(pen, line, INK, 0.5, seed + 9);
  const second: P3[] = [
    [x1 - 9 * inwards, y1 + 6.4, 0.3],
    [x1 + 5 * inwards, y1 + 4.4, 1.1],
    [x2 + 2 * inwards, y2 + 4.6, 0.3],
  ];
  stroke(pen, second, INK, 0.3, seed + 4);
}
