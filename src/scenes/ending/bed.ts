import { h } from '../../engine/dom.ts';
import { INK, bend, data, dice, doodle, fill, group, poly, svg, wob, type P2, type P3 } from '../../ui/scrap.ts';
import { ln } from '../phone/draw.ts';
import { carve, cast, corner, engrave, grain, within } from './ink.ts';
import { bake } from './stage.ts';
import type { Word } from '../../engine/words.ts';

/**
 * Your bed: the patchwork quilt that you hide under, and the tin in which the cards sleep.
 */
export const BW = 2100, BH = 700;
export type Side = 'top' | 'low' | 'knees';
const bump = (t: number, at: number, w: number): number => Math.exp(-(((t - at) / w) ** 2));
/** The hem at t = 0..1 from left to right. */
const hem = (how: Side, t: number): number => how === 'top' ? BH - 40 - Math.sin(t * Math.PI) ** 0.9 * 232 + bend(t * 9, 3) * 17 : how === 'low' ? 40 + Math.sin(t * Math.PI) ** 0.9 * 212 + bend(t * 9, 9) * 17 : 262 - Math.sin(t * Math.PI) * 96 - 74 * bump(t, 0.4, 0.075) - 80 * bump(t, 0.6, 0.075) + bend(t * 9, 9) * 9;
const CLOTH = ['#33215f', '#452a78', '#552d60', '#242c5e', '#3c2452', '#4d3585', '#2b2050'], PRINT = ['#5b45a0', '#7352b4', '#834a86', '#3f5199', '#6a4688', '#7d62c4', '#51429a'];
/** A quilt out of old dresses. Every piece has its own print, is a little too full for its seams, and lies in the light on its upper left. */
function quilt(how: Side): string {
  const s = how === 'top' ? -1 : 1, deep = how === 'top' ? 620 : 660, cols = 8, rows = 3, at = (u: number, v: number): P2 => { const x = u * BW * 1.06 - BW * 0.03 + wob(Math.round(u * cols), 4 + Math.round(v * rows)) * 16 + 26 * bend(v * 3 + u * 9, 5) * v; return [x, hem(how, Math.max(0, Math.min(1, x / BW))) + s * (54 + v * deep) + 10 * bend(u * 14 + v * 3, 8)]; }; let r = '', seams = '';
  for (let j = rows - 1; j >= 0; j--) for (let i = 0; i < cols; i++) {
    const n = i * 3 + j * 5, kind = (n + (i >> 1)) % CLOTH.length, side = (a: P2, b: P2): P2[] => Array.from({ length: 5 }, (_, q) => at(a[0] + ((b[0] - a[0]) * q) / 5, a[1] + ((b[1] - a[1]) * q) / 5)), u0 = i / cols, u1 = (i + 1) / cols, v0 = j / rows, v1 = (j + 1) / rows, p = [...side([u0, v0], [u1, v0]), ...side([u1, v0], [u1, v1]), ...side([u1, v1], [u0, v1]), ...side([u0, v1], [u0, v0])], c = PRINT[kind]; let m = '';
    // The prints: stripes, moons, dots, checks, sprigs.
    const spots = (f: (x: number, y: number, k: number) => string, a: number, b: number): string => Array.from({ length: a * b }, (_, q) => { const [x, y] = at(u0 + ((q % a) + 0.5 + 0.22 * wob(q, n)) / a / cols, v0 + (Math.floor(q / a) + 0.5 + 0.22 * wob(q, n + 3)) / b / rows); return f(x, y, q); }).join('');
    if (kind % 5 === 0) for (let q = 0; q < 8; q++) m += ln(Array.from({ length: 4 }, (_, z) => [...at(u0 + (q + 0.5) / 8 / cols, v0 + z / 3 / rows), 5 + 3 * dice(z, q)] as P3), c, q); else if (kind % 5 === 1) m += spots((x, y, q) => ln([[x + 14, y - 22, 1], [x - 10, y - 12, 9], [x - 12, y + 10, 10], [x + 12, y + 20, 1]], c, q), 4, 3); else if (kind % 5 === 2) m += spots((x, y, q) => ln([[x - 8, y, 6], [x, y - 2, 12], [x + 8, y + 1, 6]], c, q), 6, 5); else if (kind % 5 === 3) { for (let q = 0; q < 5; q++) m += ln(Array.from({ length: 4 }, (_, z) => [...at(u0 + (q + 0.5) / 5 / cols, v0 + z / 3 / rows), 9] as P3), c, q) + ln(Array.from({ length: 4 }, (_, z) => [...at(u0 + z / 3 / cols, v0 + (q + 0.5) / 5 / rows), 9] as P3), c, q + 9); } else m += spots((x, y, q) => [0, 1, 2, 3, 4].map((z) => { const a = z * 1.257 + q; return ln([[x, y, 3], [x + Math.cos(a) * 9, y + Math.sin(a) * 9, 8], [x + Math.cos(a) * 18, y + Math.sin(a) * 18, 1]], c, q + z); }).join(''), 4, 3);
    r += fill(poly(p), CLOTH[kind]) + within(p, m + engrave(p, { soft: false, seed: n, gap: 10, deep: 46, width: 3.4, cross: 0.35, from: 0.05 }) + ln([[...at(u0 + 0.1 / cols, v0 + 0.8 / rows), 1], [...at(u0 + 0.08 / cols, v0 + 0.4 / rows), 6], [...at(u0 + 0.14 / cols, v0 + 0.1 / rows), 1]], '#8f78d4', n), false);
    // The seam, and the thread.
    for (const [a, b] of [[[u0, v0], [u0, v1]], [[u0, v1], [u1, v1]]] as [P2, P2][]) { const l = side(a, b).concat([at(b[0], b[1])]); seams += ln(l.map(([x, y], q) => [x, y, 6 + 3 * dice(q, n)] as P3), INK, n) + Array.from({ length: 9 }, (_, q) => { const [x, y] = at(a[0] + ((b[0] - a[0]) * (q + 0.5)) / 9, a[1] + ((b[1] - a[1]) * (q + 0.5)) / 9), v = a[0] === b[0]; return v ? ln([[x + 11, y - 9, 1], [x + 12, y, 4], [x + 11, y + 9, 1]], '#b9a4ea', q) : ln([[x - 9, y - 12, 1], [x, y - 11, 4], [x + 9, y - 12, 1]], '#b9a4ea', q); }).join(''); }
  } return r + seams;
}
/** The quilt. 'top' hangs over your eyes, 'low' lies in front of you, 'knees' is the same one with your knees under it. */
export function blanket(how: Side): string {
  const s = how === 'top' ? -1 : 1, T = Array.from({ length: 43 }, (_, i) => i / 42), E = T.map((t) => [t * BW, hem(how, t)] as P2), F = T.map((t) => [t * BW, hem(how, t) + s * (58 + 5 * bend(t * 20, 2))] as P2), band: P2[] = [...E, ...[...F].reverse()]; let r = quilt(how), folds = '';
  // Where the cloth is pulled together at the hem, folds run into it.
  for (let i = 0; i < 11; i++) { const t = 0.05 + i * 0.09 + 0.025 * wob(i, 11), x = t * BW, y = hem(how, t) + s * 50, l = 190 + 300 * dice(i, 12), a = wob(i, 13) * 60, w = 17 + 13 * dice(i, 14); folds += ln([[x, y, 4], [x + a * 0.4, y + s * l * 0.42, w], [x + a, y + s * l, 1]], INK, i, 0.8) + [1, 2, 3, 4].map((q) => ln([[x + q * 11 - 2, y + s * (10 + 12 * q), 1], [x + a * 0.4 + w * 0.5 + q * 13, y + s * l * (0.42 - 0.03 * q), 4.6 - q * 0.7], [x + a + q * 16, y + s * l * (0.86 - q * 0.13), 0.8]], INK, i * 5 + q)).join('') + ln([[x - 12, y + s * 16, 1], [x + a * 0.4 - w * 0.6 - 9, y + s * l * 0.4, 6], [x + a - 12, y + s * l * 0.82, 1]], '#8f78d4', i + 40); }
  r += folds;
  // The hem is satin. It shines where it turns, and every stitch pulls a crease into it.
  r += fill(poly(band), '#6d4ab8') + within(band, grain(E.map(([x, y]) => [x, y + s * 14] as P2), F.map(([x, y]) => [x, y - s * 6] as P2), 3, '#9a7ae2', 6, 5, { gaps: 0.2 }) + engrave(band, { soft: false, gap: 8, deep: 26, width: 3, seed: 4 }) + Array.from({ length: 92 }, (_, i) => { const t = (i + 0.5 + 0.3 * wob(i, 3)) / 92, x = t * BW, y = hem(how, t), k = 14 + 26 * dice(i, 4); return ln([[x, y + s * 56, 4.4], [x + 5 * wob(i, 5), y + s * (56 - k * 0.5), 3], [x + 9 * wob(i, 6), y + s * (56 - k), 0.6]], INK, i); }).join(''), false) + Array.from({ length: 64 }, (_, i) => { const t = (i + 0.4) / 64, x = t * BW, y = hem(how, t) + s * 42, y2 = hem(how, Math.min(1, t + 0.008)) + s * 42; return ln([[x, y, 1.5], [x + 9, (y + y2) / 2, 5.4], [x + 18, y2, 1.5]], '#e4d9ff', i); }).join('');
  r += ln(F.filter((_, i) => i % 2 === 0).map(([x, y], i) => [x, y, 6 + 3 * dice(i, 4)] as P3), INK, 5) + ln(E.filter((_, i) => i % 2 === 0).map(([x, y], i) => [x, y, 13 + 6 * dice(i, 2)] as P3), INK, 7);
  // The light comes from the room and reaches only as far as the first row. Under a blanket it is dark, and at the ends one sees nothing at all.
  for (const [q, d] of [[how === 'knees' ? 250 : 170, 3], [how === 'knees' ? 400 : 330, 7]]) { const line = T.map((t) => [t * BW, hem(how, t) + s * (q + 34 * bend(t * 26, d) + 22 * wob(Math.round(t * 42), d))] as P2); r += fill(poly([...line, [BW + 20, s < 0 ? -20 : BH + 20], [-20, s < 0 ? -20 : BH + 20]]), '#0b0718', 'opacity=".42"'); }
  if (how !== 'knees') r += corner(-20, (y) => 90 + 130 * Math.exp(-Math.abs(y - (s < 0 ? 0 : BH)) / 260), -10, BH + 10, '#0c0718', 3, 12, 150) + corner(BW + 20, (y) => BW - 90 - 130 * Math.exp(-Math.abs(y - (s < 0 ? 0 : BH)) / 260), -10, BH + 10, '#0c0718', 5, 12, 150);
  // Far away from the light it ends in the dark of the bed, in lying strokes and not in a straight line.
  for (let i = 0; i < 15; i++) { const d = i * 13, y = s < 0 ? d : BH - d, k = 1 - i / 15; if (i < 5) r += fill(poly([[-20, y - 9], [BW + 20, y - 9], [BW + 20, y + 9], [-20, y + 9]]), '#0f0a1e'); else for (let x = -60 + 200 * dice(i, 3); x < BW;) { const l = (260 + 700 * dice(Math.round(x), i)) * (0.3 + k); r += ln([[x, y, 1], [x + l * 0.25, y + 3 * wob(i, 4), 15 * k + 5], [x + l * 0.7, y + 3 * wob(i, 5), 14 * k + 4], [x + l, y, 0.8]], '#0f0a1e', i + Math.round(x)); x += l + 160 * (1 - k) * (0.4 + dice(Math.round(x), i + 2)); } }
  const far = s < 0 ? -20 : BH + 20, all = [...E, [BW + 20, far] as P2, [-20, far] as P2]; return svg(BW, BH, within(all, r, false) + ln(E.filter((_, i) => i % 2 === 0).map(([x, y], i) => [x, y, 13 + 6 * dice(i, 2)] as P3), INK, 7));
}
export const quilted = (how: Side): Promise<HTMLCanvasElement> => bake(data(blanket(how)), BW, BH);

// ---------------------------------------------------------------- the tin
export const TNW = 380, TNH = 330;
/** A biscuit tin. There have not been any biscuits in it for a long time. Four layers: the back, the cards, the front, the lid. */
export function tin(): HTMLElement {
  const back = cast(280, 262, 120, 40, 3) + carve([[40, 120], [66, 96], [306, 90], [334, 114], [330, 150], [44, 156]], '#1a1030', 8, 2, { soft: false, shade: 0, pen: 0 }) + ln([[70, 104, 1], [190, 98, 5], [300, 100, 1]], '#6b56a8', 3), body: P2[] = [[40, 126], [186, 134], [334, 120], [326, 280], [186, 296], [48, 286]], front = carve(body, '#c2417c', 10, 4, { soft: false, shade: 22, deep: 54, gap: 8, cross: 0.5 }) + ln([[54, 150, 1], [58, 206, 8], [62, 268, 1]], '#ff9fc8', 5) + ln([[52, 142, 2], [186, 150, 6], [324, 137, 2]], INK, 6) + within(body, ln([[44, 262, 4], [186, 274, 9], [328, 260, 4]], '#ffc861', 7) + ln([[44, 276, 2], [186, 288, 4], [328, 274, 2]], INK, 8), false)
    // The moth on it is older than she is.
    + group(doodle('moth', '#fff3dc', 4), 128, 146, 1.18, -2);
  const lid = carve([[26, 60], [62, 26], [310, 20], [348, 52], [344, 88], [190, 104], [30, 96]], '#d9558f', 10, 8, { soft: false, shade: 16, deep: 34, gap: 7, cross: 0.4 }) + ln([[60, 40, 1], [180, 32, 8], [290, 34, 1]], '#ffc4da', 9) + ln([[30, 66, 3], [190, 74, 7], [344, 60, 3]], INK, 10);
  return h('div.en-tin', null, h('i', { html: svg(TNW, TNH, back) }), h('div.in'), h('i', { html: svg(TNW, TNH, front) }), h('i.lid', { html: svg(TNW, 120, lid) }));
}

// ---------------------------------------------------------------- breath on a window
export const FGW = 720, FGH = 600;
/** What her breath leaves on the cold glass: wiped on in broad strokes, beads at the edge, and a few drops that already run. */
export function breath(): string {
  const c = '#dbe3ff'; let r = ''; const rows: [number, number, number, number][] = [[250, 470, 96, 62], [170, 580, 158, 92], [112, 622, 238, 100], [92, 640, 318, 100], [138, 604, 396, 92], [214, 520, 464, 64]];
  rows.forEach(([a, b, y, w], i) => { const m = (a + b) / 2; r += ln([[a, y + 6, w * 0.5], [a + 60, y, w * 0.95], [m, y - 5, w * 1.12], [b - 60, y + 2, w], [b, y + 8, w * 0.5]], c, i, 2) + [0, 1, 2, 3].map((q) => ln([[b - 30, y - w * 0.32 + q * w * 0.2, 12], [b + 14 + 30 * dice(q, i), y - w * 0.3 + q * w * 0.2, 7], [b + 40 + 46 * dice(q, i + 3), y - w * 0.26 + q * w * 0.2, 0.8]], c, q + i) + ln([[a + 30, y - w * 0.32 + q * w * 0.2, 12], [a - 12 - 26 * dice(q, i + 5), y - w * 0.3 + q * w * 0.2, 7], [a - 34 - 40 * dice(q, i + 7), y - w * 0.28 + q * w * 0.2, 0.8]], c, q + i + 9)).join(''); });
  for (let i = 0; i < 64; i++) { const a = dice(i, 2) * 6.283, k = 1.04 + 0.22 * dice(i, 4), x = 362 + Math.cos(a) * 296 * k, y = 284 + Math.sin(a) * 226 * k; r += ln([[x, y - 2, 3 + 5 * dice(i, 6)], [x + 1, y + 2, 4 + 6 * dice(i, 6)]], c, i); }
  let run = ''; for (const [x, y, l] of [[208, 470, 84], [318, 494, 60], [498, 480, 104], [566, 420, 66]]) run += ln([[x, y - 60, 2], [x + 3, y + l * 0.4, 6], [x + 1, y + l, 8]], '#f3f6ff', x) + ln([[x + 1, y + l - 6, 10], [x + 1, y + l + 6, 13]], '#f3f6ff', x + 1) + ln([[x + 7, y - 40, 1], [x + 9, y + l * 0.5, 3], [x + 7, y + l, 2]], '#8fa2d8', x + 2);
  return svg(FGW, FGH, `<g opacity=".86">${r}</g>` + `<g opacity=".9">${run}</g>` + [[196, 150, 70], [160, 214, 40]].map(([x, y, l], i) => ln([[x, y, 1], [x + l * 0.4, y - 30, 8], [x + l, y - 48, 1]], '#ffffff', i)).join(''));
}
/** The breath with her words on it, in mirror writing, so that the moon can read them. A picture and not a piece of the page, because it hangs on the window, behind her. `write` shows how far she is after so many seconds. */
export async function misted(list: readonly Word[], face: string): Promise<{ canvas: HTMLCanvasElement; write: (t: number) => void }> {
  const base = await bake(data(breath()), FGW, FGH), c = document.createElement('canvas'); c.width = FGW; c.height = FGH; const x = c.getContext('2d')!; x.font = `58px ${face}`; const rows: { s: string; x: number; end: number }[][] = [[]]; let at = 0;
  for (const { s, space } of list) { const l = x.measureText(s).width; if (space) { if (at) at += l; continue; } if (at + l > 440 && at) { rows.push([]); at = 0; } rows.at(-1)!.push({ s, x: at, end: at + l }); at += l; }
  const write = (t: number): void => {
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, FGW, FGH); x.drawImage(base, 0, 0); x.font = `58px ${face}`; x.fillStyle = '#1a1033'; x.textBaseline = 'middle'; let i = 0;
    rows.forEach((r, j) => { const w = r.at(-1)?.end ?? 0; x.setTransform(-1, 0, 0, 1, FGW / 2, FGH / 2 - 8 + (j - (rows.length - 1) / 2) * 62); for (const q of r) { const k = Math.min(1, Math.max(0, (t - i++ * 0.17) / 0.3)); x.globalAlpha = k; if (k > 0) x.fillText(q.s, q.x - w / 2, 10 * (1 - k)); } });
  }; write(-1); return { canvas: c, write };
}
