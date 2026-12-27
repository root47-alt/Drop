import { curve } from '../../art/brush.ts';
import { INK, bend, clip, dice, fill, ink, poly, wob, type P2, type P3 } from '../../ui/scrap.ts';
import { dry, lined, shade, tone } from '../phone/draw.ts';

/**
 * How the endings shade. A flat patch with a line around it looks like a sticker; the things on the playing cards look engraved. The difference is made here:
 * the light comes from the upper left, the far side of everything carries a second tone, and from its edge pen strokes run in, close together, following the form, and stop before the light.
 */
export { dry, lined, shade, tone };
type Edge = { x: number; y: number; /** Direction out of the shape. */ nx: number; ny: number; /** How much it looks away from the light, -1 to 1. */ k: number };
/** Where shadows fall. The same light as in the evening. */
const DOWN: P2 = [0.5, 0.866];
/** The outline at even steps. */
function rim(p: readonly P2[], soft: boolean, step: number, down: P2): Edge[] {
  const s = soft ? curve(p, 8, true) : p.map((q) => [...q]), m = s.length; let turn = 0; for (let i = 0; i < m; i++) { const q = s[(i + 1) % m]; turn += s[i][0] * q[1] - q[0] * s[i][1]; } const z = Math.sign(turn) || 1, out: Edge[] = []; let left = step * 0.5;
  for (let i = 0; i < m; i++) { const a = s[i], b = s[(i + 1) % m], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-6) continue; const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, nx = z * uy, ny = -z * ux; let t = left; for (; t < l; t += step) out.push({ x: a[0] + ux * t, y: a[1] + uy * t, nx, ny, k: nx * down[0] + ny * down[1] }); left = t - l; }
  return out;
}
/** How far it is from (x, y) in the direction (dx, dy) to the other side. */
function across(p: readonly (readonly number[])[], x: number, y: number, dx: number, dy: number): number {
  let t = 1e4; for (let i = 0, m = p.length; i < m; i++) { const a = p[i], b = p[(i + 1) % m], ex = b[0] - a[0], ey = b[1] - a[1], q = dy * ex - dx * ey; if (Math.abs(q) < 1e-6) continue; const u = ((a[1] - y) * ex - (a[0] - x) * ey) / q, v = (dx * (a[1] - y) - dy * (a[0] - x)) / -q; if (u > 3 && v >= 0 && v <= 1) t = Math.min(t, u); } return t;
}
export interface Engrave { soft?: boolean; /** Distance of the strokes. */ gap?: number; /** How far the shade reaches into the light. */ deep?: number; width?: number; c?: string; seed?: number; /** From which slant on there is shade: -1 all around, 0.9 only straight below. */ from?: number; /** 0 to 1: how much of the dark side is crossed by a second layer. */ cross?: number; /** Where the shadow falls, when it is not the usual light. */ down?: P2 }
/** Pen strokes that run along the dark side of a shape: long and close at the edge, further in they break into dashes, and in the deepest part others cross them. */
export function engrave(p: readonly P2[], o: Engrave = {}): string {
  const s = o.seed ?? 1, soft = o.soft ?? true, gap = o.gap ?? 9, w = o.width ?? 3, from = o.from ?? 0.12, down = o.down ?? DOWN, whole = soft ? curve(p, 5, true) : p, step = 6, e = rim(p, soft, step, down), m = e.length; if (m < 4) return ''; let d = '';
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of whole) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const deep = o.deep ?? Math.min(70, Math.min(x1 - x0, y1 - y0) * 0.3), n = Math.max(1, Math.round(deep / gap)), thick = e.map((q) => (q.k > from ? across(whole, q.x, q.y, -down[0], -down[1]) : 0));
  let start = e.findIndex((q) => q.k <= from); if (start < 0) start = 0;
  for (let j = 0; j < n; j++) {
    // Every row is the edge itself, moved towards the light. It gets shorter, thinner and more broken on the way.
    const u = j / n, off = gap * (j + 0.75) * (1 + 0.05 * j), need = from + (0.86 - from) * u ** 1.1; let run: P3[] = [], left = Math.round((10 + 50 * dice(j, s)) * (1.25 - u)), rest = 0; const t = w * (1.12 - 0.62 * u);
    const end = (): void => { const l = run.length; if (l > 3) d += ink(run.map(([x, y], i) => [x, y, t * (0.25 + 0.95 * Math.sin(Math.PI * Math.min(1, (i + 0.4) / l)) ** 0.7)] as P3).filter((_, i) => i % 3 === 0 || i === l - 1), s + j * 31 + d.length % 97, 0.35, 2); run = []; };
    for (let i = 0; i <= m; i++) { const q = e[(start + i) % m], ok = i < m && q.k > need + 0.05 * bend(i * 0.12, s + j) && thick[(start + i) % m] > off * 1.35; if (rest > 0) { rest--; continue; } if (!ok || left <= 0) { end(); if (left <= 0) { rest = 1 + Math.floor((1 + 7 * u) * (0.4 + dice(i, s + j))); left = Math.round((6 + 46 * dice(i + 3, s + j)) * (1.25 - u)); } if (!ok) continue; } if (rest > 0) continue; run.push([q.x - down[0] * off + bend(i * 0.3, s + j) * 0.8, q.y - down[1] * off + bend(i * 0.3, s + j + 9) * 0.8, 1]); left--; }
  }
  if (o.cross) { const every = Math.max(1, Math.round((gap * 1.15) / step)); for (let i = 0; i < m; i += every) { const q = e[i], k = (q.k - (1 - o.cross)) / o.cross; if (k <= 0.05) continue; const l = Math.min(deep * (0.3 + 0.5 * k) * (0.75 + 0.4 * dice(i, s + 7)), thick[i] * 0.5), a = Math.atan2(-q.ny, -q.nx) + 0.16; d += ink([[q.x, q.y, w * 0.9], [q.x + Math.cos(a) * l * 0.5 - Math.sin(a) * l * 0.05, q.y + Math.sin(a) * l * 0.5 + Math.cos(a) * l * 0.05, w * 0.8], [q.x + Math.cos(a) * l, q.y + Math.sin(a) * l, 0.5]], s + i, 0.3, 2); } }
  return d ? fill(d, o.c ?? INK) : '';
}
export interface Carved extends Engrave { /** Depth of the second tone. */ shade?: number; tone?: string; /** 0 leaves the pen strokes out. */ pen?: number }
/** A whole object: colour, second tone, pen strokes, and a line that is heavy on the dark side. */
export function carve(p: readonly P2[], c: string, w = 6, seed = 1, o: Carved = {}): string {
  const soft = o.soft ?? true, body = lined(p, c, w, seed, { smooth: soft, ...(o.shade !== undefined ? { shade: o.shade } : {}), ...(o.tone ? { tone: o.tone } : {}) }); return o.pen === 0 ? body : body + within(p, engrave(p, { seed, width: Math.min(4.2, 1.4 + w * 0.2), ...o, soft }), soft);
}
/** Strokes along a path, side by side, like wood or cloth: `n` of them between line a and line b. */
export function grain(a: readonly P2[], b: readonly P2[], n: number, c = INK, width = 3, seed = 1, o: { from?: number; to?: number; gaps?: number } = {}): string {
  const A = curve(a, 6), B = curve(b, 6), m = Math.min(A.length, B.length); let d = ''; for (let j = 0; j < n; j++) { const t = (j + 0.5 + 0.35 * wob(j, seed)) / n; let i = Math.floor((o.from ?? 0) * m + dice(j, seed) * m * 0.12); const end = (o.to ?? 1) * m; while (i < end - 2) { const l = Math.max(3, Math.floor(m * (0.16 + 0.5 * dice(i + j * 7, seed + 2)))), q: P3[] = []; for (let k = 0; k <= l && i + k < end; k++) { const u = Math.min(m - 1, i + k), z = Math.sin((Math.PI * k) / l); q.push([A[u][0] + (B[u][0] - A[u][0]) * t + wob(j, seed + 4), A[u][1] + (B[u][1] - A[u][1]) * t + bend(u * 0.4 + j, seed) * 1.6, width * (0.12 + 0.95 * z)]); } if (q.length > 2) d += ink(q, seed + j, 0.5, 1); i += l + 1 + Math.floor(dice(i + j, seed + 3) * m * (o.gaps ?? 0.12)); } } return d ? fill(d, c) : '';
}
/** A solid black with a frayed edge on the side of the light: cast shadows, deep corners. */
export function black(p: readonly P2[], fray = 40, seed = 1, o: { soft?: boolean; c?: string; down?: P2; gap?: number } = {}): string {
  const soft = o.soft ?? true, down = o.down ?? DOWN, c = o.c ?? INK, g = o.gap ?? 9; let d = ''; rim(p, soft, g, [-down[0], -down[1]]).forEach((q, i) => { if (q.k < 0.1 || dice(i, seed + 6) < 0.12) return; const l = fray * (0.3 + 0.9 * dice(i, seed)) * Math.min(1, q.k * 1.5) * (0.7 + 0.5 * bend(i * 0.2, seed)), a = Math.atan2(q.ny, q.nx) + 0.3 * wob(i, seed + 2), t = g * (0.6 + 0.6 * dice(i, seed + 3)); if (l > 3) d += ink([[q.x - q.nx * 5, q.y - q.ny * 5, t], [q.x + Math.cos(a) * l * 0.4, q.y + Math.sin(a) * l * 0.4, t * 0.55], [q.x + Math.cos(a) * l, q.y + Math.sin(a) * l, 0.4]], seed + i, 0.4, 2); }); return fill(poly(soft ? curve(p, 6, true) : p), c) + (d ? fill(d, c) : '');
}
/** The shadow that a thing throws on a table: lying strokes, dense under it and thin at the end. */
export function cast(x: number, y: number, w: number, h: number, seed = 1, c = INK, slant = -0.18): string {
  const n = Math.max(4, Math.round(h / 6)); let d = ''; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, z = Math.sin(Math.PI * (0.12 + 0.8 * t)), l = w * (0.5 + 0.5 * z) * (0.86 + 0.24 * dice(i, seed)), a = x + w * 0.5 * (1 - z) * dice(i, seed + 1) * 0.6, yy = y + t * h; d += ink([[a, yy, 1], [a + l * 0.3, yy + l * 0.3 * slant * 0.2, 6.5 * z + 1.5], [a + l * 0.66, yy + l * 0.66 * slant * 0.2 + wob(i, seed) * 2, 4 * z + 1], [a + l, yy + l * slant * 0.2, 0.4]], seed + i, 0.8, 4); } return fill(d, c);
}
/** A dark corner made of lying strokes: they start at x and end near `edge(y)`, close together, so that they are solid where they begin and come apart where the light starts. */
export function corner(x: number, edge: (y: number) => number, y0: number, y1: number, c = INK, seed = 1, gap = 11, reach = 150): string {
  let d = ''; for (let y = y0, i = 0; y < y1; y += gap, i++) { const far = edge(y), side = Math.sign(far - x) || 1, e = far + side * reach * (dice(i, seed) - 0.35) * (0.6 + 0.6 * dice(i >> 2, seed + 1)), m = x + (e - x) * 0.55; d += ink([[x, y + 2 * wob(i, seed + 2), gap * 1.5], [m, y + 3 * wob(i, seed + 3), gap * 1.35], [x + (e - x) * 0.82, y + 4 * wob(i, seed + 3), gap * 0.7], [e, y + 4 * wob(i, seed + 4), 0.6]], seed + i, 0.8, 5); } return fill(d, c);
}
/** Only what is inside of `p`. */
export const within = (p: readonly P2[], inner: string, soft = true): string => clip(poly(soft ? curve(p, 7, true) : p), inner);
