/** How a lamp dangles from her hand: she holds it by its cord, between thumb and index finger. (Gesture `hold` in gestures.ts.) */
import type { Gfx, Tex } from '../engine/gfx.ts';
import { INK, stroke } from './brush.ts';

/** So far below her fingers the lamp begins, in units of her drawing. */
export const CORD = 34;

/** The picture of the cord: its size, and the place in it that lies between her fingers. */
export const CORD_PICTURE = { w: 40, h: 64, x: 14, y: 22 } as const;
const PIXELS = 4;

let picture: Tex | undefined;

/** The cord comes up from the lamp. A short loose end looks out above her fingers. */
export function pieceOfCord(gfx: Gfx): Tex {
  if (picture) return picture;
  const { w, h, x, y } = CORD_PICTURE;
  const canvas = document.createElement('canvas');
  canvas.width = w * PIXELS;
  canvas.height = h * PIXELS;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(PIXELS, PIXELS);
  ctx.translate(x, y);
  const looseEnd = [
    [18, -10, 3.6],
    [13, -17, 4.4],
    [5, -14, 4.6],
    [0, 0, 4.8],
  ] as const;
  const downToTheLamp = [
    [0, 0, 4.8],
    [1.5, CORD / 2, 4.6],
    [0, CORD + 4, 5],
  ] as const;
  for (const line of [looseEnd, downToTheLamp])
    stroke(
      ctx,
      line.map(([a, b, wide]) => [a, b, wide]),
      INK,
    );
  picture = gfx.tex(canvas, true);
  return picture;
}
