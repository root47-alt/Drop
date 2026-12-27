/** How a lamp hangs on her raised finger: by a loop of its own cord, in front of her hand. (Gesture `hold` in gestures.ts.) */
import type { Gfx, Tex } from '../engine/gfx.ts';
import { INK, stroke } from './brush.ts';

/** Where the cord lies on her finger, in units of her drawing. */
export const RAISED_FINGER: readonly [x: number, y: number, turn: number] = [225, 411, 0];
/** So far below her finger the lamp begins. */
export const CORD = 30;

/** The picture of the loop: its size, and the middle of her finger in it. */
export const LOOP = { w: 48, h: 48, x: 24, y: 12 } as const;
const PIXELS = 4;

let picture: Tex | undefined;

/** The cord goes once around the finger, so only its front is to be seen. Then both ends run down to the lamp. */
export function loopOfCord(gfx: Gfx): Tex {
  if (picture) return picture;
  const canvas = document.createElement('canvas');
  canvas.width = LOOP.w * PIXELS;
  canvas.height = LOOP.h * PIXELS;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(PIXELS, PIXELS);
  ctx.translate(LOOP.x, LOOP.y);
  const left = [-15, 2, 4] as const;
  const right = [14, -5, 4] as const;
  stroke(ctx, [left, [-9, 9, 4.4], [0, 14, 4.8]], INK);
  stroke(ctx, [right, [9, 6, 4.4], [0, 14, 4.8]], INK);
  stroke(
    ctx,
    [
      [0, 12, 5],
      [1, 22, 4.6],
      [0, CORD + 3, 5],
    ],
    INK,
  );
  picture = gfx.tex(canvas, true);
  return picture;
}
