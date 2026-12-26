import { curve, type P2, type P3 } from '../../art/brush.ts';

/**
 * The pen of the evening. Same idea as art/brush.ts (a line that swells, tapers and trembles), but it writes SVG paths:
 * a thing on the desk can be as big as the stage, stays sharp on every phone, and can still move.
 * Everything here returns markup. Colours lie a little beside their lines on purpose, like a cheap print.
 * The light comes from the upper left. A line is thin and sometimes breaks where it meets the light, and it is heavy on the far side; there lies a second, darker tone with a brushed edge.
 * Without these two rules a drawing looks like a set of shapes, so they are built into `lined` and `sheet` and nobody has to think of them.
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
// ---------------------------------------------------------------- light and shade
/** Where shadows fall. */
const DOWN: P2 = [0.5, 0.866];
const rgb = (c: string): number[] => { const x = c.length === 4 ? c.replace(/[^#]/g, '$&$&') : c; return [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)); };
/** The same colour where the light does not reach: darker, and on its way to violet. With a negative `k` where more of it arrives. */
export function tone(c: string, k = 1): string { const v = rgb(c), l = (v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11) / 255, f = l > 0.78 ? [0.85, 0.75, 0.84] : l > 0.3 ? [0.76, 0.6, 0.76] : [0.6, 0.55, 0.74]; return `#${v.map((q, i) => Math.min(255, Math.round(q * (1 - (1 - f[i]) * k))).toString(16).padStart(2, '0')).join('')}`; }
/** An outline, point by point, with how much it looks away from the light there (-1 to 1). */
type Edge = [x: number, y: number, k: number];
function walk(p: readonly (readonly number[])[], smooth: boolean, step = 14): Edge[] {
  const s: (readonly number[])[] = []; if (smooth) s.push(...curve(p, 6, true)); else for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let j = 0; j < n; j++) s.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]); }
  const m = s.length; let area = 0; for (let i = 0; i < m; i++) { const q = s[(i + 1) % m]; area += s[i][0] * q[1] - q[0] * s[i][1]; } const z = Math.sign(area) || 1;
  return s.map((q, i) => { const u = s[(i + m - 1) % m], v = s[(i + 1) % m], dx = v[0] - u[0], dy = v[1] - u[1], l = Math.hypot(dx, dy) || 1; return [q[0], q[1], (z * (dy * DOWN[0] - dx * DOWN[1])) / l]; });
}
/** How thick the shape is at this point, measured towards the light: a shadow must not come out on the other side. At a sharp tip the way to the light leaves the shape at once, then it is 0. */
function thick(e: readonly Edge[], i: number): number {
  const [x, y] = e[i], m = e.length; let t = 1e4, n = 0; for (let j = 0; j < m; j++) { const a = e[j], b = e[(j + 1) % m]; if (j === i || (j + 1) % m === i) continue; const ex = b[0] - a[0], ey = b[1] - a[1], q = DOWN[1] * ex - DOWN[0] * ey; if (Math.abs(q) < 1e-6) continue; const u = ((a[1] - y) * ex - (a[0] - x) * ey) / -q, v = (DOWN[0] * (a[1] - y) - DOWN[1] * (a[0] - x)) / q; if (u > 0.5 && v >= 0 && v < 1) { n++; t = Math.min(t, u); } } return n % 2 ? t : 0;
}
/** The far side of a shape, `d` deep, with an edge like from a brush that runs dry. */
function far(e: readonly Edge[], d: number, seed: number): string {
  const m = e.length, on = e.map((q) => q[2] > 0.14); if (!on.includes(true)) return ''; let i0 = on.indexOf(false); if (i0 < 0) i0 = 0; let out = '', run: number[] = [];
  const end = (): void => {
    if (run.length > 2) {
      const n = run.length, max = run.map((i) => thick(e, i)), deep = run.map((i, j) => Math.min(max[j] * 0.45, d * Math.min(1, (e[i][2] - 0.1) / 0.3) * (0.86 + 0.3 * drift(j * 0.22, seed)))), back = run.map((i, j) => [e[i][0] - DOWN[0] * deep[j], e[i][1] - DOWN[1] * deep[j]]);
      // Same direction as the strokes of `pen`, or the hairs would cut holes into the shadow.
      const ring0 = [...run.map((i) => [e[i][0], e[i][1]]), ...[...back].reverse()]; let turn = 0; ring0.forEach((q, i) => { const v = ring0[(i + 1) % ring0.length]; turn += q[0] * v[1] - v[0] * q[1]; }); out += poly(turn > 0 ? ring0.reverse() : ring0);
      // Hairs of the brush that reach further into the light.
      if (d > 5) { let gap = 9, w = Math.min(8, 1.6 + d * 0.2), way = 0; for (let j = 1; j < n - 1; j++) { way += Math.hypot(e[run[j]][0] - e[run[j - 1]][0], e[run[j]][1] - e[run[j - 1]][1]); if (way < gap || deep[j] < 3) continue; way = 0; gap = w * (0.9 + 2.2 * rnd(j, seed + 2)); const l = Math.min(max[j] * 0.8 - deep[j], deep[j] * (0.35 + 0.95 * rnd(j, seed + 4))), [x, y] = back[j], r = deep[j] * 0.6; if (l > 2) out += pen([[x + DOWN[0] * r, y + DOWN[1] * r, w * 1.3], [x, y, w], [x - DOWN[0] * l * 0.55 + wob(j, seed), y - DOWN[1] * l * 0.55, w * 0.5], [x - DOWN[0] * l, y - DOWN[1] * l, 0.4]], seed + j, 0.4, 1); } }
    } run = [];
  };
  for (let j = 0; j <= m; j++) { const i = (i0 + j) % m; if (on[i] && j < m) run.push(i); else end(); } return out;
}
const heavy = (k: number): number => 0.78 + (k > 0 ? 0.52 * k : 0.4 * k);
export interface Lined { smooth?: boolean; ink?: string; /** How far the colour lies beside the line. */ off?: number; /** Depth of the dark side. 0 for none. */ shade?: number; tone?: string }
/** A patch with a line around it, drawn with a brush: the line swells on the dark side and starts and ends in the light. */
export function lined(p: readonly P2[], c: string, w = 6, seed = 1, o: Lined = {}): string {
  const s = o.smooth ?? true, off = o.off ?? w * 0.3, e = walk(p, s, Math.max(10, w * 2)), m = e.length; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of e) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const size = Math.min(x1 - x0, y1 - y0);
  const d = o.shade ?? (size < 16 ? 0 : Math.min(26, size * 0.17)), at = `transform="translate(${n1(off * wob(1, seed))} ${n1(off * wob(2, seed))})"`; let out = c === 'none' ? '' : path(poly(s ? curve(p, 7, true) : p), c, at) + (d ? path(far(e, d, seed), o.tone ?? tone(c), at) : '');
  if (s || p.length > 14) { let a = 0; for (let i = 0; i < m; i++) if (e[i][2] < e[a][2]) a = i; const q: P3[] = []; for (let i = 0; i <= m + 1; i++) { const [x, y, k] = e[(a + i) % m]; q.push([x, y, w * heavy(k) * (1 + 0.16 * drift(i * 0.3, seed)) * Math.min(1, 0.25 + i * 0.25, 0.25 + (m + 1 - i) * 0.25)]); } return out + ln(q, o.ink ?? INK, seed, 0.6, 1); }
  // Straight sides are single strokes that run a little past the corner.
  let k0 = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.max(1, Math.round(l / Math.max(10, w * 2))), k = n > 1 ? e[k0 + 1][2] : (e[k0][2] + e[(k0 + 1) % m][2]) / 2, t = w * heavy(k), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, v = Math.min(w * 0.45, l * 0.08) * (0.3 + rnd(i, seed)); k0 += n;
    out += ln([[a[0] - ux * v, a[1] - uy * v, t * 0.5], [a[0] + ux * l * 0.12, a[1] + uy * l * 0.12, t * 0.96], [a[0] + ux * l * 0.5 - uy * wob(i, seed + 3) * Math.min(2, l * 0.02), a[1] + uy * l * 0.5 + ux * wob(i, seed + 3) * Math.min(2, l * 0.02), t * (1.02 + 0.12 * wob(i, seed))], [a[0] + ux * l * 0.88, a[1] + uy * l * 0.88, t], [b[0] + ux * v, b[1] + uy * v, t * 0.42]], o.ink ?? INK, seed + i, 0.6, 3); }
  return out;
}
/** Only the dark side of a shape that is painted by somebody else. */
export const shade = (p: readonly P2[], d: number, c: string, seed = 1, smooth = true, more = ''): string => path(far(walk(p, smooth), d, seed), c, more);
/** A wide, dry stroke that splits into hairs at its end: the spot blacks. */
export function dry(p: readonly P3[], c = INK, seed = 1, n = 9): string {
  const s = curve(p, 8), m = s.length; let d = ''; for (let j = 0; j < n; j++) { const u = (j + 0.5) / n - 0.5, a = Math.floor(m * 0.16 * rnd(j, seed)), b = m - Math.floor(m * 0.42 * rnd(j, seed + 1)), q: P3[] = []; for (let i = a; i < b; i++) { const x = s[Math.max(0, i - 1)], y = s[Math.min(m - 1, i + 1)], dx = y[0] - x[0], dy = y[1] - x[1], l = Math.hypot(dx, dy) || 1, t = Math.min(1, (i - a + 1) / 3, (b - i) / 7); q.push([s[i][0] - (dy / l) * u * s[i][2], s[i][1] + (dx / l) * u * s[i][2], (s[i][2] / n) * 1.45 * t]); } if (q.length > 1) d += pen(q, seed + j, 0.7, 1); } return path(d, c);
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
export interface Sheet { fill?: string; /** What shows where it is torn. */ core?: string; ink?: number; /** Which sides are torn: any of t r b l. */ torn?: string; /** Colour of the ruled lines. */ rule?: string; /** How often it has been folded. */ folds?: number; grid?: string; shadow?: number; amp?: number; /** Three versions of the outline, for a line that boils. The stylesheet shows one at a time, so only for SVG in the page, never for backgrounds. */ boil?: boolean }
const corners = (w: number, h: number, seed: number): P2[] => { const m = 13, k = (i: number): number => wob(i, seed) * 6; return [[m + k(1), m + k(2)], [w - m + k(3), m + k(4)], [w - m + k(5), h - m + k(6)], [m + k(7), h - m + k(8)]]; };
const around = (w: number, h: number, seed: number, o: Sheet): number[][] => { const c = corners(w, h, seed); return 'trbl'.split('').flatMap((x, i) => side(c[i], c[(i + 1) % 4], (o.torn ?? 'b').includes(x), seed * 5 + i * 11, o.amp ?? 10)); };
/** The shape of a sheet, for a shadow that lies exactly on it. */
export const outline = (w: number, h: number, seed: number, o: Sheet): string => poly(around(w, h, seed, o));
/** A piece of paper: torn on some sides, cut with blunt scissors on the others. It has been in a pocket, so it has creases, and its lower edge does not lie flat. */
export function sheet(w: number, h: number, seed = 1, o: Sheet = {}): string {
  const T = o.torn ?? 'b', amp = o.amp ?? 10, c = corners(w, h, seed), all = around(w, h, seed, o), flat = poly(all), fill = o.fill ?? CREAM;
  // The coloured skin of the paper ends a little before the tear.
  const inner = 'trbl'.split('').flatMap((x, i) => side(c[i], c[(i + 1) % 4], T.includes(x), seed * 5 + i * 11, amp).map((p, j) => { if (!T.includes(x)) return p; const d = 5 + 7 * Math.abs(drift(j * 0.5, seed + i * 3 + 60)), v = [[0, 1], [-1, 0], [0, -1], [1, 0]][i]; return [p[0] + v[0] * d, p[1] + v[1] * d]; })), skin = poly(inner);
  let r = ''; if (o.rule || o.grid) { for (let y = 74; y < h - 26; y += 52) r += ln([[20, y + wob(y, seed), 1.6], [w / 2, y + wob(y, seed + 1) * 2, 2.4], [w - 20, y + wob(y, seed + 2), 1.4]], o.rule ?? o.grid, 3, 0.3, 3); if (o.grid) for (let x = 60; x < w - 26; x += 52) r += ln([[x + wob(x, seed), 20, 1.6], [x + wob(x, seed + 1) * 2, h / 2, 2.2], [x, h - 20, 1.4]], o.grid, 3, 0.3, 3); }
  // Creases: on one side of each the paper turns away from the light.
  let fold = ''; if (o.folds !== 0 && w * h > 26000) for (let i = 0; i < (o.folds ?? 2); i++) { const up = i % 2, a = 0.16 + 0.68 * rnd(i, seed + 21), b = a + 0.24 * wob(i, seed + 23), t = 13 + 22 * rnd(i, seed + 25), p: number[][] = up ? [[w * a, 13], [w * (a + b) / 2 + 6 * wob(i, seed), h / 2], [w * b, h - 15]] : [[14, h * a], [w * 0.5, h * (a + b) / 2 + 5 * wob(i, seed)], [w - 14, h * b]]; fold += poly([...p, ...[...p].reverse().map(([x, y], j) => up ? [x + (j === 1 ? t : 2), y] : [x, y + (j === 1 ? t : 2)])]); }
  const s = o.shadow ?? 1, ink = o.ink ?? 5.5, e = walk(all, false, 999), m = e.length, dark = tone(fill, 0.8);
  const edge = (b: number): string => { const q: P3[] = []; for (let i = 0; i <= m; i++) { const [x, y, k] = e[i % m]; q.push([x + b * wob(i, seed + b), y + b * wob(i, seed + b + 5), ink * heavy(k) * (0.82 + 0.4 * rnd(i >> 1, seed + b * 9))]); } return ln(q, INK, seed + b, 0.7, 1); };
  return (s ? path(flat, INK, `opacity=".5" transform="translate(${7 * s} ${11 * s})"`) : '') + path(flat, o.core ?? '#fffefa') + path(skin, fill) + path(fold, dark, 'opacity=".38"') + path(far(walk(inner, false, 22), Math.min(15, h * 0.09) * (0.5 + s / 2), seed), dark, 'opacity=".75"') + r + (o.boil ? [0, 1, 2].map((b) => g(edge(b), '', `b${b}`)).join('') : edge(0));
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
