import { h } from '../../engine/dom.ts';
import { lerp } from '../../engine/ease.ts';
import { curve } from '../../art/brush.ts';
import { data, dice, fill, poly, svg, wob, type P2, type P3 } from '../../ui/scrap.ts';
import { ln } from '../phone/draw.ts';

/** Your own eyelids. They are painted black over the picture, with a wide brush that runs dry at the edge, and they cover everything except words. */
const W = 2000, UP = 1100, LOW = 1000, DARK = '#050308';
/** Height of the edge at x, in the drawing of that lid. The upper one hangs lower at the sides. */
const edge = (up: boolean, x: number): number => { const u = (x - W / 2) / (W / 2); return up ? 860 + 150 * u * u : 240 - 96 * u * u; };
function lid(up: boolean): string {
  const s = up ? 1 : -1, z = up ? 0 : 61, xs = Array.from({ length: 21 }, (_, i) => -40 + i * 104), line = xs.map((x, i) => [x, edge(up, x) + 5 * wob(i, up ? 3 : 8)] as P2), far = up ? -20 : LOW + 20; let r = fill(poly([...curve(line, 6), [W + 60, far], [-60, far]]), DARK);
  // Long strokes along the edge. Near it they are thick and close, further out short, thin and few.
  for (let j = 0; j < 9; j++) { const off = 8 + j * 11, k = 1 - j / 9; let x = -80 + 260 * dice(j, 2 + z); while (x < W + 40) { const l = (140 + 760 * dice(Math.round(x) + j, 4 + z)) * (0.25 + 0.75 * k), n = Math.max(3, Math.round(l / 110)), p: P3[] = Array.from({ length: n + 1 }, (_, i) => { const q = x + (l * i) / n; return [q, edge(up, q) + s * (off + 3 * wob(i + j * 5, 6 + z)), (15 * k + 3) * Math.sin(Math.PI * (0.06 + 0.88 * (i / n))) ** 0.6 + 0.4]; }); r += ln(p, DARK, j * 17 + Math.round(x), 0.7, 5); x += l + (20 + 420 * (1 - k) ** 1.4) * (0.4 + dice(Math.round(x), j + z)); } }
  return svg(W, up ? UP : LOW, r);
}
export interface Eye { el: HTMLElement; /** 0 open, 1 shut. `y` moves the place where the lids meet. */ set(k: number, y?: number): void }
export function eyelids(): Eye {
  const make = (up: boolean): HTMLImageElement => { const i = h('img', { src: data(lid(up)), alt: '' }) as HTMLImageElement; i.style.left = '-40px'; return i; }, up = make(true), low = make(false);
  return { el: h('div.en-eye', null, up, low), set(k, y = 0) { up.style.transform = `translateY(${(lerp(-250, 664, k) - 860 + y).toFixed(1)}px)`; low.style.transform = `translateY(${(lerp(1270, 596, k) - 240 + y).toFixed(1)}px)`; } };
}
