/** How a lamp dangles from her hand: she holds it by its cord, between thumb and index finger. (Gesture `dangle` in gestures.ts.) */
import type { Gfx, Tex } from '../engine/gfx.ts';
import { INK, stroke } from './brush.ts';

/** So far below her fingers the lamp begins, in units of her drawing. */
export const CORD = 34;

/** The picture of the cord: its size, and the place in it that lies between her fingers. */
export const CORD_PICTURE = { w: 20, h: 48, x: 10, y: 5 } as const;
const PIXELS = 4;

let picture: Tex | undefined;

/** The cord comes up from the lamp and ends between her fingers. */
export function pieceOfCord(gfx: Gfx): Tex {
  if (picture) return picture;
  const { w, h, x, y } = CORD_PICTURE;
  const canvas = document.createElement('canvas');
  canvas.width = w * PIXELS;
  canvas.height = h * PIXELS;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(PIXELS, PIXELS);
  ctx.translate(x, y);
  stroke(
    ctx,
    [
      [0, -2, 4.6],
      [1.5, CORD / 2, 4.6],
      [0, CORD + 4, 5],
    ],
    INK,
  );
  picture = gfx.tex(canvas, true);
  return picture;
}
