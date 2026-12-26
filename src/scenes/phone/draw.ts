import { curve, type P2, type P3 } from '../../art/brush.ts';

/**
 * The pen of the evening. Same idea as art/brush.ts (a line that swells, tapers and trembles), but it writes SVG paths:
 * a thing on the desk can be as big as the stage, stays sharp on every phone, and can still move.
 * Everything here returns markup. Colours lie a little beside their lines on purpose, like a cheap print.
 */
export const INK = '#07050b', PINK = '#ff3d8b', LIP = '#e01e63', BLUSH = '#ffb3cf', MINT = '#dfe5c8', CREAM = '#fff6e4', WARM = '#ffc861', VIOLET = '#4b2a86', NIGHT = '#1a1033', LILAC = '#8a6bd6';

// ---------------------------------------------------------------- dice that always fall the same way
export const rnd = (i: number, s = 0): number => { const x = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
export const wob = (i: number, s = 0): number => rnd(i, s) * 2 - 1;
/** Slow noise: neighbours resemble each other. */
export const drift = (x: number, s = 0): number => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return wob(i, s) * (1 - k) + wob(i + 1, s) * k; };

// ---------------------------------------------------------------- pen
const n1 = (v: number): string => String(Math.round(v * 10) / 10);
export const poly = (p: readonly (readonly number[])[]): string => p.map((q, i) => `${i ? 'L' : 'M'}${n1(q[0])} ${n1(q[1])}`).join('') + 'Z';
/** The outline of one stroke through points of (x, y, width). */
export function pen(p: readonly P3[], seed = 1, rough = 0.5, n = 8): string {
  const s = n > 1 ? curve(p, n) : p.map((q) => [...q]), m = s.length; if (m < 2) return ''; const L: number[][] = [], R: number[][] = [];
  for (let i = 0; i < m; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(m - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const w = Math.max(0.3, s[i][2]) / 2, j = rough * Math.min(1.6, w * 0.5);
    const u = w + drift(i * 0.5, seed) * j, v = w + drift(i * 0.5 + 40, seed) * j; L.push([s[i][0] - dy * u, s[i][1] + dx * u]); R.push([s[i][0] + dy * v, s[i][1] - dx * v]);
    if (i === 0) L.unshift([s[0][0] - dx * w, s[0][1] - dy * w]); if (i === m - 1) L.push([s[i][0] + dx * w, s[i][1] + dy * w]);
  }
  return poly([...L, ...R.reverse()]);
}
export const path = (d: string, fill: string, more = ''): string => `<path d="${d}" fill="${fill}"${more ? ' ' + more : ''}/>`;
/** A line. */
export const ln = (p: readonly P3[], c = INK, seed = 1, rough = 0.5, n = 8): string => path(pen(p, seed, rough, n), c);
/** A patch of flat colour. */
export const sh = (p: readonly P2[], c: string, smooth = true, more = ''): string => path(poly(smooth ? curve(p, 7, true) : p), c, more);
/** A patch with an uneven line around it: the line closes past its own beginning, as a hand does. */
export function lined(p: readonly P2[], c: string, w = 6, seed = 1, o: { smooth?: boolean; ink?: string; off?: number } = {}): string {
  const s = o.smooth ?? true, off = o.off ?? w * 0.35, q = [...p, p[0], p[1]].map((v, i) => [v[0], v[1], w * (0.72 + 0.5 * rnd(i, seed))] as P3); q[0] = [q[0][0], q[0][1], w * 0.4]; const e = q.length - 1; q[e] = [(q[e][0] + q[e - 1][0]) / 2, (q[e][1] + q[e - 1][1]) / 2, w * 0.2];
  return (c === 'none' ? '' : sh(p, c, s, `transform="translate(${n1(off * wob(1, seed))} ${n1(off * wob(2, seed))})"`)) + ln(q, o.ink ?? INK, seed, 0.6, s ? 7 : 1);
}
export const g = (inner: string, at = '', cls = ''): string => `<g${at ? ` transform="${at}"` : ''}${cls ? ` class="${cls}"` : ''}>${inner}</g>`;
export const svg = (w: number, h: number, inner: string, cls = ''): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n1(w)} ${n1(h)}"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${inner}</svg>`;
export const uri = (w: number, h: number, inner: string): string => `url("data:image/svg+xml,${encodeURIComponent(svg(w, h, inner).replace('<svg', '<svg preserveAspectRatio="none"'))}")`;
/** Parallel strokes for shadows. */
export function hatch(x: number, y: number, w: number, h: number, n: number, seed = 1, c = INK, thick = 4, lean = 0.6): string {
  let d = ''; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x0 = x + u * w + wob(i, seed) * 3, l = h * (0.6 + 0.4 * rnd(i, seed + 3)); d += pen([[x0 + lean * l * 0.5, y + (h - l) * rnd(i, seed + 5), thick * 0.3], [x0, y + h * 0.5, thick], [x0 - lean * l * 0.5, y + l, thick * 0.2]], seed + i, 0.5, 4); } return path(d, c);
}
/** The line around a scribbled ring: once and a half around. */
export const ring = (x: number, y: number, rx: number, ry: number, w: number, seed = 1, turn = 7.4, a0 = -2): P3[] => Array.from({ length: 19 }, (_, i) => { const a = a0 + (i / 18) * turn, k = 1 + 0.05 * drift(i * 0.6, seed) + 0.03 * (i / 18); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k, w * (0.35 + 0.75 * Math.sin((i / 18) * 3.1))]; });

// ---------------------------------------------------------------- paper and tape
function side(a: P2, b: P2, torn: boolean, s: number, amp: number): number[][] {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(l / (torn ? 15 : 76))), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; const o: number[][] = [];
  for (let i = 0; i < n; i++) { const k = i / n, q = torn ? amp * (drift(i * 0.32, s) * 0.95 + wob(i, s + 7) * 0.32) : amp * 0.3 * wob(i, s); const m = i ? q : q * 0.4; o.push([a[0] + ux * l * k + uy * m, a[1] + uy * l * k - ux * m]); } return o;
}
export interface Sheet { fill?: string; /** What shows where it is torn. */ core?: string; ink?: number; /** Which sides are torn: any of t r b l. */ torn?: string; /** Colour of the ruled lines. */ rule?: string; grid?: string; shadow?: number; amp?: number; /** Three versions of the outline, for a line that boils. The stylesheet shows one at a time, so only for SVG in the page, never for backgrounds. */ boil?: boolean }
const corners = (w: number, h: number, seed: number): P2[] => { const m = 13, k = (i: number): number => wob(i, seed) * 6; return [[m + k(1), m + k(2)], [w - m + k(3), m + k(4)], [w - m + k(5), h - m + k(6)], [m + k(7), h - m + k(8)]]; };
const around = (w: number, h: number, seed: number, o: Sheet): number[][] => { const c = corners(w, h, seed); return 'trbl'.split('').flatMap((x, i) => side(c[i], c[(i + 1) % 4], (o.torn ?? 'b').includes(x), seed * 5 + i * 11, o.amp ?? 10)); };
/** The shape of a sheet, for a shadow that lies exactly on it. */
export const outline = (w: number, h: number, seed: number, o: Sheet): string => poly(around(w, h, seed, o));
/** A piece of paper: torn on some sides, cut with blunt scissors on the others. */
export function sheet(w: number, h: number, seed = 1, o: Sheet = {}): string {
  const T = o.torn ?? 'b', amp = o.amp ?? 10, c = corners(w, h, seed), all = around(w, h, seed, o), flat = poly(all);
  // The coloured skin of the paper ends a little before the tear.
  const skin = poly('trbl'.split('').flatMap((x, i) => side(c[i], c[(i + 1) % 4], T.includes(x), seed * 5 + i * 11, amp).map((p, j) => { if (!T.includes(x)) return p; const d = 5 + 7 * Math.abs(drift(j * 0.5, seed + i * 3 + 60)), v = [[0, 1], [-1, 0], [0, -1], [1, 0]][i]; return [p[0] + v[0] * d, p[1] + v[1] * d]; })));
  let r = ''; if (o.rule || o.grid) { for (let y = 74; y < h - 26; y += 52) r += ln([[20, y + wob(y, seed), 1.6], [w / 2, y + wob(y, seed + 1) * 2, 2.4], [w - 20, y + wob(y, seed + 2), 1.4]], o.rule ?? o.grid, 3, 0.3, 3); if (o.grid) for (let x = 60; x < w - 26; x += 52) r += ln([[x + wob(x, seed), 20, 1.6], [x + wob(x, seed + 1) * 2, h / 2, 2.2], [x, h - 20, 1.4]], o.grid, 3, 0.3, 3); }
  const s = o.shadow ?? 1, ink = o.ink ?? 5.5; const edge = (b: number): string => { const q = [...all, all[0], all[1]].map((p, i) => [p[0] + b * wob(i, seed + b), p[1] + b * wob(i, seed + b + 5), ink * (0.62 + 0.62 * rnd(i >> 1, seed + b * 9))] as P3); return ln(q, INK, seed + b, 0.7, 1); };
  return (s ? path(flat, INK, `opacity=".5" transform="translate(${7 * s} ${11 * s})"`) : '') + path(flat, o.core ?? '#fffefa') + path(skin, o.fill ?? CREAM) + r + (o.boil ? [0, 1, 2].map((b) => g(edge(b), '', `b${b}`)).join('') : edge(0));
}
/** A strip of washi tape with zigzag ends. */
export function tape(w: number, h: number, seed = 1, c = '#ffe08a', print = ''): string {
  const a: number[][] = [], b: number[][] = [], n = Math.max(3, Math.round(h / 11)); for (let i = 0; i <= n; i++) { const y = 4 + (i / n) * (h - 8); a.push([(i % 2 ? 4 : 13) + wob(i, seed) * 2, y]); b.push([w - (i % 2 ? 13 : 4) + wob(i, seed + 2) * 2, y]); }
  const d = poly([...a, ...b.reverse()]); let deco = ''; if (print === 'dots') for (let i = 0; i < w / 34; i++) deco += path(poly(blobPts(26 + i * 34, h * (i % 2 ? 0.34 : 0.68), 5.5, i)), '#fff', 'opacity=".7"'); if (print === 'bars') for (let i = 0; i < w / 30; i++) deco += ln([[22 + i * 30, 6, 5], [8 + i * 30, h - 6, 6]], '#fff', i, 0.3, 1).replace('/>', ' opacity=".45"/>');
  return path(d, INK, 'opacity=".28" transform="translate(3 6)"') + path(d, c, 'opacity=".93"') + deco + ln([[14, 7, 1], [w / 2, 5, 2.6], [w - 14, 7, 1]], INK, seed, 0.6, 5) + ln([[12, h - 6, 1.4], [w / 2, h - 5, 3], [w - 16, h - 7, 1]], INK, seed + 1, 0.6, 5);
}
/** An uneven circle. */
export function blobPts(x: number, y: number, r: number, seed = 1, n = 11, amp = 0.09): P2[] { return curve(Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832 + seed; const k = r * (1 + amp * wob(i, seed)); return [x + Math.cos(a) * k, y + Math.sin(a) * k] as P2; }), 5, true) as unknown as P2[]; }
export const dot = (x: number, y: number, r: number, c = INK, seed = 1): string => path(poly(blobPts(x, y, r, seed)), c);
/** Cut out with a white rim, like a sticker: the drawing `d` is its outline. */
export function sticker(pts: readonly P2[], c: string, inner = '', seed = 1, w = 5): string {
  const s = curve(pts, 7, true); let cx = 0, cy = 0; for (const p of s) { cx += p[0] / s.length; cy += p[1] / s.length; } const fat = s.map((p, i) => { const l = Math.hypot(p[0] - cx, p[1] - cy) || 1, k = 1 + (9 + 1.6 * drift(i * 0.2, seed)) / l; return [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]; });
  return path(poly(fat), INK, 'opacity=".35" transform="translate(4 6)"') + path(poly(fat), '#fffaf2') + lined(pts, c, w, seed) + inner;
}
/** The heart everybody uses, around 0, 0, about 80 wide. */
export const heartPts: P2[] = [[0, 44], [-34, 12], [-40, -14], [-24, -34], [0, -18], [22, -35], [41, -15], [35, 10]];
/** The same markup on a canvas. Knows only what this pen writes: paths, with a shift and an opacity. */
export function paint(k: CanvasRenderingContext2D, markup: string, x: number, y: number, turn = 0, scale = 1): void {
  k.save(); k.translate(x, y); k.rotate(turn); k.scale(scale, scale); for (const [, d, fill, more] of markup.matchAll(/<path d="([^"]+)" fill="([^"]+)"([^>]*)\/>/g)) { const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(more); k.save(); k.globalAlpha = Number(/opacity="([\d.]+)"/.exec(more)?.[1] ?? 1); if (m) k.translate(+m[1], +m[2]); k.fillStyle = fill; k.fill(new Path2D(d), more.includes('evenodd') ? 'evenodd' : 'nonzero'); k.restore(); } k.restore();
}
