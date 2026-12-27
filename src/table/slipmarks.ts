/**
 * The two signs of the game. A pink wave is a lie, so the card is harmless.
 * A tiny black card is the truth, so the card is the Blackout.
 * They look the same on her tags, in the notebook and in every paper.
 */
import { INK, stroke, type P3 } from '../art/brush.ts';

export type SlipMark = 'lie' | 'truth';

export const LIE_PINK = '#e0186a';
const MOONLIGHT = '#fff3dc';
/** Pictures for the page have more dots than they need, so that they stay sharp on a large screen. */
const DOTS = 2;

/** One wave of a brush, for a sign of the size 1 around (0, 0): x, y and how thick the line is. */
const WAVE: readonly P3[] = [
  [-0.44, 0.17, 0.21],
  [-0.21, -0.2, 0.28],
  [0, 0, 0.3],
  [0.21, 0.2, 0.28],
  [0.44, -0.17, 0.2],
];

/** Paints a sign around (x, y). On a dark ground the black card gets a light edge. */
export function paintMark(
  ctx: CanvasRenderingContext2D,
  mark: SlipMark,
  x: number,
  y: number,
  size: number,
  onDark = false,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  if (mark === 'lie') stroke(ctx, WAVE, onDark ? MOONLIGHT : LIE_PINK, 0.012, 3);
  else paintBlackout(ctx, onDark);
  ctx.restore();
}

/** The Blackout as small as it gets: a black card with a moon and a window sill. */
function paintBlackout(ctx: CanvasRenderingContext2D, onDark: boolean): void {
  ctx.rotate(-0.06);
  ctx.beginPath();
  ctx.roundRect(-0.37, -0.5, 0.74, 1, 0.13);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.strokeStyle = ctx.fillStyle = MOONLIGHT;
  if (onDark) {
    ctx.lineWidth = 0.075;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, -0.13, 0.19, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-0.19, 0.29);
  ctx.lineTo(0.19, 0.29);
  ctx.lineWidth = 0.09;
  ctx.stroke();
}

/** A sign as a picture for the page. */
export function markPicture(mark: SlipMark, size: number, onDark = false): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = `slipmark ${mark}`;
  canvas.width = canvas.height = Math.ceil(size * DOTS);
  canvas.style.width = canvas.style.height = `${size}px`;
  paintMark(canvas.getContext('2d')!, mark, canvas.width / 2, canvas.height / 2, canvas.width * 0.94, onDark);
  return canvas;
}
