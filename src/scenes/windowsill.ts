import { shape, stroke, type P2, type P3 } from '../art/brush.ts';

/** Where the sill of your window lies, in pixels of the room picture. The painted frame covers both of its ends. */
export const SILL = { x: 836, y: 718, w: 604, h: 102 } as const;

/** The colours of the wood around it. */
const WOOD = '#9d5d78';
const SHADE = '#74445f';
const LIGHT = '#e2a9b2';
const INK = '#090b1a';

const BACK = 12;
const FRONT = 88;
const SLANT = 30;

/** Its broad upper side, seen from the room. She leans on it when the window is open. */
export function windowSill(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SILL.w;
  canvas.height = SILL.h;
  const ctx = canvas.getContext('2d')!;
  const board: P2[] = [
    [SLANT, BACK],
    [SILL.w - SLANT, BACK],
    [SILL.w, FRONT],
    [0, FRONT],
  ];
  shape(ctx, board, WOOD, false);
  grain(ctx);
  const across = (y: number, width: number, colour: string, seed: number): void => {
    const slant = (SLANT * (FRONT - y)) / (FRONT - BACK);
    const line: P3[] = [
      [slant, y, width],
      [SILL.w * 0.4, y - 1, width * 1.15],
      [SILL.w - slant, y, width],
    ];
    stroke(ctx, line, colour, 0.6, seed);
  };
  across(BACK, 8, INK, 3);
  across(BACK + 6, 3, LIGHT, 4); // the moon behind her
  across(FRONT + 2, 5, LIGHT, 5);
  across(FRONT + 8, 9, INK, 6);
  return canvas;
}

/** A few long brush lines along the wood, so thin that they break off. */
function grain(ctx: CanvasRenderingContext2D): void {
  const lines: [x: number, y: number, length: number][] = [
    [44, 34, 170],
    [330, 30, 150],
    [180, 55, 240],
    [470, 62, 100],
    [26, 74, 130],
  ];
  lines.forEach(([x, y, length], i) => {
    const line: P3[] = [
      [x, y, 0.8],
      [x + length * 0.5, y + 1.5, 3],
      [x + length, y, 0.8],
    ];
    stroke(ctx, line, SHADE, 0.7, 11 + i);
  });
}
