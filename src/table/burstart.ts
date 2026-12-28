/** What is painted with the brush for a whole round of light that comes down at once: a jagged star, and rays from all sides. */
import { INK, shape, stroke, type P2, type P3 } from '../art/brush.ts';

/** The star behind the sum. Wide and flat, because her hands are right above it. */
export const STAR = { w: 860, h: 190 } as const;
const SPIKES = 22;
const INK_AROUND = 9;

/** `seed`: every number makes another star. Two of them in turn, and the ink is alive. */
export function paintStar(seed: number): HTMLCanvasElement {
  const [canvas, ctx] = blank(STAR.w, STAR.h);
  const outside = star(seed, 1);
  shape(ctx, outside, '#c0165c', false);
  shape(ctx, star(seed + 1, 0.8), '#ff3d8b', false);
  shape(ctx, star(seed + 2, 0.6), '#ff8a3d', false);
  const edge = [...outside, outside[0]].map(([x, y], i): P3 => [x, y, i % 2 ? INK_AROUND * 1.25 : 3]);
  for (let i = 0; i + 1 < edge.length; i++) stroke(ctx, [edge[i], edge[i + 1]], INK, 0.3, seed + i);
  return canvas;
}

/** Long and short spikes in turn, none of them like the next. */
function star(seed: number, size: number): P2[] {
  const random = dice(seed);
  return Array.from({ length: SPIKES * 2 }, (_, i): P2 => {
    const angle = ((i + 0.5 * random()) / (SPIKES * 2)) * Math.PI * 2;
    const reach = size * (i % 2 ? 0.58 + 0.12 * random() : 0.8 + 0.18 * random());
    return [STAR.w * 0.5 * (1 + reach * Math.cos(angle)), STAR.h * 0.5 * (1 + reach * Math.sin(angle))];
  });
}

/** Rays are soft anyway, so half the size of the stage is enough. */
const RAYS = { w: 960, h: 540, count: 96 } as const;
/** They come in from the edge of the picture and end far away from her. In parts of the picture. */
const FREE = { x: 0.5, y: 0.52, wide: 0.4, high: 0.44 } as const;
const RAY_COLOURS = ['#ffe9b0', '#ffd23d', '#ffb84d', '#ff8fbe'] as const;

/** The light of all lamps at once, as in an old comic. */
export function paintRays(seed: number): HTMLCanvasElement {
  const [canvas, ctx] = blank(RAYS.w, RAYS.h);
  const random = dice(seed);
  for (let i = 0; i < RAYS.count; i++) {
    const angle = ((i + 0.8 * random()) / RAYS.count) * Math.PI * 2;
    const inner = 1 + 0.35 * random() ** 2;
    const half = 0.004 + 0.012 * random();
    const at = (turn: number, reach: number): P2 => [
      RAYS.w * (FREE.x + FREE.wide * reach * Math.cos(turn)),
      RAYS.h * (FREE.y + FREE.high * reach * Math.sin(turn)),
    ];
    const colour = RAY_COLOURS[Math.floor(random() * RAY_COLOURS.length)];
    shape(ctx, [at(angle, inner), at(angle + half, 2), at(angle - half, 2)], colour, false);
  }
  return canvas;
}

function blank(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext('2d')!];
}

/** Numbers from 0 to 1 that look random and are the same every time. */
function dice(seed: number): () => number {
  let nth = 0;
  return () => {
    const s = Math.sin(++nth * 12.9898 + seed * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
}
