import type { Gfx, Tex } from '../engine/gfx.ts';
import { numberCandle } from './candle.ts';
import { texture } from './load.ts';
import type { Lumi } from './lumi.ts';

/**
 * Things small enough to be held between thumb and finger: `item` in a pose. Her arm comes up with it (the gesture `hold`), her thumb lies on it.
 * A thing is held near its lower end. Sizes are in units of her drawing: her face is about 230 wide.
 */
export const ITEMS = {
  card: { pic: 'cards/blackout', w: 104, ax: 0.52, ay: 0.95, r: -0.1 }, back: { pic: 'cards/back', w: 104, ax: 0.52, ay: 0.95, r: -0.1 },
  spoon: { pic: 'props/spoon', w: 48, ax: 0.5, ay: 0.84, r: -0.16 }, lipstick: { pic: 'props/lipstick', w: 34, ax: 0.5, ay: 0.86, r: -0.12 },
  leaf: { pic: 'cut/leaf', w: 74, ax: 0.66, ay: 0.93, r: -0.2 }, slice: { pic: 'props/slice', w: 112, ax: 0.58, ay: 0.93, r: -0.14 }, nine: { pic: 'props/nine', w: 46, ax: 0.62, ay: 0.95, r: 0.04 },
  /** A page out of the moth guide, and one square of toilet paper. */ page: { pic: 'props/page', w: 128, ax: 0.62, ay: 0.95, r: -0.1 }, square: { pic: 'props/square', w: 124, ax: 0.6, ay: 0.95, r: -0.08 }, bike: { pic: 'cut/bike', w: 104, ax: 0.8, ay: 0.82, r: 0.5 },
  /** What is left of the 9 on night 5: a 1, on its saucer. */ one: { pic: () => numberCandle(9, 1).canvas, w: 150, ax: 0.62, ay: 0.95, r: -0.05 },
} as const satisfies Record<string, { /** A painting, or something drawn by the program. */ pic: string | (() => HTMLCanvasElement); w: number; /** Where it is held, in parts of the picture. */ ax: number; ay: number; r: number }>;
export type Item = keyof typeof ITEMS;

const got = new Map<Item, Promise<Tex>>(); let wanted: Item | null = null;
/** Puts it into her hand. The picture is only loaded when she needs it. */
export async function hand(g: Gfx, L: Lumi, id: Item): Promise<void> {
  const i = ITEMS[id]; let t = got.get(id); if (!t) got.set(id, (t = typeof i.pic === 'string' ? texture(g, `${i.pic}.webp`) : Promise.resolve(g.tex(i.pic(), true)))); wanted = id;
  const tex = await t.catch(() => { got.delete(id); return null; }); if (wanted === id) L.held = tex ? { tex, w: i.w, h: (i.w * tex.h) / tex.w, ax: i.ax, ay: i.ay, r: i.r } : null;
}
