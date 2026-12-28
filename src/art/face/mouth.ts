/** Her mouth, painted in black lipstick with a dry brush: one of the paintings, or the one that the player has drawn for her. */
import type { MouthShape } from '../../content/types.ts';
import { smudge, type P3 } from '../brush.ts';
import { OPEN, paintDrawnMouth, type Strokes } from '../drawnmouth.ts';
import { LIP_PX, LIP_SHEET } from '../lipsheet.ts';

type Pen = CanvasRenderingContext2D;
/** The name of a painted mouth. */
type Lips = keyof typeof LIP_SHEET;

export const LIP = '#08040a';
/** All painted mouths (art/lumi/lips.webp). They are loaded together with the rest of her. */
export const lipstick: { sheet: CanvasImageSource | null } = { sheet: null };
/** The middle of her mouth in the master drawing. */
const MIDDLE = { x: 566, y: 456 };
/** The mouths are painted from very near. This size reads from the other side of the table. */
const SIZE = 1.1;

// ---------------------------------------------------------------- which painting
/** Lips that tremble: how high the waves are and how long, in units of the master drawing. */
interface Wave {
  high: number;
  long: number;
}
const TREMBLING: Wave = { high: 1.3, long: 18.7 };
const SOFT_WAVES: Wave = { high: 3.1, long: 46 };

/** Which painting, so many times as wide and as high, where from the middle of her mouth, and how far it is tipped. */
type Cel = readonly [
  name: Lips,
  wide: number,
  tall: number,
  right: number,
  down: number,
  turn?: number,
  wave?: Wave,
];
/** Talking is drawn in poses, not in between them. */
type Poses = readonly [shut: Cel, half: Cel, open: Cel];

// prettier-ignore
const MOUTHS: Record<Exclude<MouthShape, 'none'>, Poses> = {
  smile: [['smile', 0.62, 0.62, 0, 1], ['half', 0.84, 0.92, 0, 1], ['open', 0.68, 0.7, 0, 1]],
  smirk: [['smile', 0.52, 0.5, 6, 0, -0.16], ['half', 0.86, 0.95, 5, 0, -0.18], ['open', 0.58, 0.56, 6, 0, -0.14]],
  grin: [['grin', 0.76, 0.8, 0, 0], ['grin', 0.74, 0.9, 0, 1], ['shout', 0.9, 0.7, 0, -2]],
  laugh: [['open', 0.88, 0.86, 0, 0], ['shout', 0.92, 0.82, 0, -2], ['shout', 0.98, 0.98, 0, -2]],
  open: [['oh', 0.78, 1, 0, 2], ['oh', 0.76, 1.2, 0, 3], ['shout', 0.72, 0.84, 0, 0]],
  kiss: [['kiss', 0.72, 0.86, 0, 1], ['kiss', 0.72, 0.86, 0, 1], ['kiss', 0.72, 0.86, 0, 1]],
  pout: [['sulk', 0.6, 0.78, 0, 3], ['sulk', 0.62, 0.95, 0, 3], ['half', 0.66, 1.15, 0, 3]],
  flat: [['sulk', 0.78, 0.56, 0, 1, 0.05], ['sulk', 0.78, 0.76, 0, 1, 0.05], ['half', 0.8, 0.95, 0, 1, 0.05]],
  wobble: [['sulk', 0.8, 0.64, 0, 1, 0, TREMBLING], ['sulk', 0.8, 0.84, 0, 1, 0, TREMBLING], ['half', 0.84, 1, 0, 1, 0, TREMBLING]],
  /** Too much light: her smile runs over her face, and it opens crookedly when she talks. */
  dizzy: [['smile', 0.62, 0.42, 1, 0, 0.05, SOFT_WAVES], ['grin', 0.6, 0.5, 1, 0, 0.05, SOFT_WAVES], ['open', 0.66, 0.6, 1, -1, 0.05, SOFT_WAVES]],
};

// ---------------------------------------------------------------- her mouth now
interface MouthLook {
  shape: MouthShape;
  /** 0 to 1: opens and closes while she talks. */
  talk: number;
  /** The one that the player has drawn. She has no other mouth then. */
  drawn?: Strokes | null;
  /** 0 to 1: wiped off to the side. */
  smear?: number;
  alpha?: number;
  seed: number;
}

/** `wide` and `tall` squash the mouth around its middle while it changes. */
export function drawMouth(pen: Pen, look: MouthLook, wide = 1, tall = 1): void {
  const { shape, talk, drawn, smear = 0, alpha = 1, seed } = look;
  if (shape === 'none' || alpha === 0) return;
  const pose = talk < 0.22 ? 0 : talk < 0.58 ? 1 : 2;
  const { x, y } = MIDDLE;
  pen.save();
  pen.translate(x, y);
  pen.scale(wide, tall);
  pen.translate(-x, -y);
  if (smear) wipe(pen, smear, alpha, seed);
  pen.globalAlpha = alpha * (1 - 0.35 * smear);
  if (drawn?.length) paintDrawnMouth(pen, drawn, { shape, open: OPEN[pose], color: LIP, seed });
  else drawCel(pen, MOUTHS[shape][pose], seed);
  pen.restore();
}

function drawCel(pen: Pen, [name, wide, tall, right, down, turn, wave]: Cel, seed: number): void {
  const place = { x: MIDDLE.x + right, y: MIDDLE.y + down, wide: wide * SIZE, tall: tall * SIZE, turn, wave };
  paint(pen, name, place, seed);
}

/** The trace of a hand that has wiped the lipstick off. */
function wipe(pen: Pen, smear: number, alpha: number, seed: number): void {
  for (let i = 0; i < 8; i++) {
    const pull: P3[] = [
      [548 + i * 4, 452 + i * 1.8, 3 + (i % 3)],
      [584 + i * 8, 451 - i * 2, 5 + (i % 2) * 2],
      [604 + 34 * smear + i * 5, 441 - i * 3.3, 1],
    ];
    pen.globalAlpha = alpha * (0.16 + 0.09 * (i % 3)) * Math.min(1, smear * 1.6);
    smudge(pen, pull, LIP, seed + i);
  }
}

// ---------------------------------------------------------------- one painted mouth
/** Its middle lies at (x, y), and it is so many times as wide and as high as on the painting. */
export function lips(pen: Pen, name: Lips, x: number, y: number, wide = 1, tall = wide): void {
  paint(pen, name, { x, y, wide, tall });
}

interface Place {
  x: number;
  y: number;
  wide: number;
  tall: number;
  turn?: number;
  wave?: Wave;
}

function paint(pen: Pen, name: Lips, { x, y, wide, tall, turn = 0, wave }: Place, seed = 0): void {
  const { sheet } = lipstick;
  if (!sheet) return;
  pen.save();
  pen.imageSmoothingQuality = 'high';
  pen.translate(x, y);
  pen.rotate(turn + 0.007 * Math.sin(seed * 2.4));
  pen.scale(wide * (1 + 0.006 * Math.sin(seed * 1.7)), tall * (1 + 0.012 * Math.sin(seed * 3.1)));
  if (wave) paintInWaves(pen, sheet, name, wave, seed);
  else {
    const [fromX, fromY, width, height, left, top] = LIP_SHEET[name];
    pen.drawImage(sheet, fromX, fromY, width, height, left, top, width / LIP_PX, height / LIP_PX);
  }
  pen.restore();
}

let shaky: HTMLCanvasElement | null = null;
/** The waves run through strips that are so many pixels wide. */
const STRIP = 8;

/** Strip by strip on a canvas of its own, some higher and some lower, and from there on her face. */
function paintInWaves(
  pen: Pen,
  sheet: CanvasImageSource,
  name: Lips,
  { high, long }: Wave,
  seed: number,
): void {
  const [fromX, fromY, width, height, left, top] = LIP_SHEET[name];
  const margin = Math.ceil(14 + Math.max(0, high - 2) * LIP_PX);
  shaky ??= document.createElement('canvas');
  shaky.width = width; // a new width empties it
  shaky.height = height + margin * 2;
  const strips = shaky.getContext('2d')!;
  for (let x = 0; x < width; x += STRIP) {
    const wide = Math.min(STRIP, width - x);
    const down = Math.round(high * LIP_PX * Math.sin((x * 2 * Math.PI) / (long * LIP_PX) + seed));
    strips.drawImage(sheet, fromX + x, fromY, wide, height, x, margin + down, wide, height);
  }
  pen.drawImage(shaky, left, top - margin / LIP_PX, width / LIP_PX, shaky.height / LIP_PX);
}
