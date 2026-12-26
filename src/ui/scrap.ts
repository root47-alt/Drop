import { curve, type P2, type P3 } from '../art/brush.ts';

/**
 * Cut, torn and scribbled things for the end of a week, as SVG text: sharp at every size, and the same drawing can go into a picture that is saved.
 * Nothing in here is a box. Every side of a sheet is a stroke of its own that bows and shoots past the corner, torn sides are ragged, shade is hatched.
 */
export type { P2, P3 };
const h1 = (n: number): number => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Repeatable chance: 0..1, and the same as -1..1. */
export const dice = (i: number, s: number): number => h1(i * 1.7 + s * 13.13);
export const wob = (i: number, s: number): number => dice(i, s) * 2 - 1;
/** A slow bend: a new one for every whole step of x. */
export const bend = (x: number, s: number): number => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return wob(i, s) * (1 - u) + wob(i + 1, s) * u; };
const n1 = (v: number): string => String(Math.round(v * 10) / 10);
export const INK = '#07050b', CREAM = '#fff6e4', NIGHT = '#1a1033', VIOLET = '#4b2a86', PINK = '#ff3d8b', LIP = '#d9155a', BLUSH = '#ffb3cf', MINT = '#dfe5c8', WARM = '#ffc861', LILAC = '#b7a9d6';

// ---------------------------------------------------------------- lines and areas
export const poly = (p: readonly (readonly number[])[], shut = true): string => p.map((q, i) => `${i ? 'L' : 'M'}${n1(q[0])} ${n1(q[1])}`).join('') + (shut ? 'Z' : '');
export const blob = (p: readonly P2[], n = 6): string => poly(curve(p, n, true));
/** One pull of a brush through (x, y, width). The two edges wobble on their own. */
export function ink(p: readonly P3[], seed = 1, rough = 0.5, n = 7): string {
  const s = curve(p, n), m = s.length; if (m < 2) return ''; const L: number[][] = [], R: number[][] = [];
  for (let i = 0; i < m; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(m - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const w = Math.max(0.3, s[i][2]) / 2, j = rough * Math.min(2, 0.3 + w * 0.2), u = w + bend(i / 2.4, seed) * j, v = w + bend(i / 2.4, seed + 40) * j;
    if (!i && w > 0.8) L.push([s[0][0] - dx * w * 0.8, s[0][1] - dy * w * 0.8]); L.push([s[i][0] - dy * u, s[i][1] + dx * u]); R.push([s[i][0] + dy * v, s[i][1] - dx * v]); if (i === m - 1 && w > 0.8) L.push([s[i][0] + dx * w * 0.8, s[i][1] + dy * w * 0.8]);
  }
  return poly([...L, ...R.reverse()]);
}
export const fill = (d: string, c: string, more = ''): string => `<path d="${d}" fill="${c}"${more ? ' ' + more : ''}/>`;
export const line = (p: readonly P3[], c = INK, seed = 1, rough = 0.5): string => fill(ink(p, seed, rough), c);
export const area = (p: readonly P2[], c: string, soft = true, more = ''): string => fill(soft ? blob(p) : poly(p), c, more);
/** The line around a shape. Soft ones are drawn in one go, angular ones side by side. */
export function outline(p: readonly P2[], w = 6, c = INK, seed = 1, soft = true): string {
  if (soft) return line([...p, p[0], p[1]].map(([x, y], i) => [x, y, w * (0.6 + 0.65 * dice(i, seed))] as P3), c, seed);
  return p.map((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, o = Math.min(9, l * 0.05) * (0.3 + dice(i, seed)), k = wob(i, seed + 3) * Math.min(6, l * 0.016); return line([[a[0] - x * o, a[1] - y * o, w * 0.35], [a[0] + x * l * 0.3 - y * k, a[1] + y * l * 0.3 + x * k, w], [a[0] + x * l * 0.7 - y * k * 0.6, a[1] + y * l * 0.7 + x * k * 0.6, w * 1.15], [b[0] + x * o, b[1] + y * o, w * 0.3]], c, seed + i); }).join('');
}
export const form = (p: readonly P2[], c: string, w = 6, seed = 1, soft = true): string => area(p, c, soft) + outline(p, w, INK, seed, soft);
export const round = (x: number, y: number, r: number, q = 1, n = 9, seed = 1, k = 0.03): P2[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832, s = r * (1 + k * wob(i, seed)); return [x + Math.cos(a) * s, y + Math.sin(a) * s * q] as P2; });
export const spot = (x: number, y: number, r: number, c: string, seed = 1, q = 1): string => area(round(x, y, r, q, 9, seed, 0.08), c);
export const group = (inner: string, x = 0, y = 0, k = 1, r = 0, more = ''): string => `<g transform="translate(${n1(x)} ${n1(y)})${r ? ` rotate(${n1(r)})` : ''}${k !== 1 ? ` scale(${Math.round(k * 1000) / 1000})` : ''}"${more ? ' ' + more : ''}>${inner}</g>`;
let ids = 0;
/** Shows `inner` only inside the shape `d`. */
export const clip = (d: string, inner: string): string => { const id = `en${(++ids).toString(36)}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
/** Parallel strokes that get tired towards the end: shade. */
export function hatch(x: number, y: number, w: number, h: number, c = INK, o: { gap?: number; lean?: number; width?: number; seed?: number } = {}): string {
  const s = o.seed ?? 1, l = o.lean ?? 0.5; let r = ''; for (let i = 0, q = 0; q < w; i++, q += (o.gap ?? 14) * (0.75 + 0.5 * dice(i, s))) { const a = y + dice(i, s + 2) * h * 0.16, b = y + h * (0.7 + 0.3 * dice(i, s + 4)); r += line([[x + q + l * (y + h - a), a, 0.7], [x + q + l * (y + h - (a + b) / 2), (a + b) / 2, o.width ?? 3.2], [x + q + l * (y + h - b), b, 0.5]], c, s + i); } return r;
}
/** Back and forth without lifting the pencil. */
export function scribble(w: number, h: number, c = LILAC, o: { turns?: number; width?: number; seed?: number } = {}): string {
  const s = o.seed ?? 1, n = o.turns ?? Math.max(4, Math.round(w / 26)), p: P3[] = []; for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2); p.push([w * (0.04 + 0.86 * t) + (i % 2 ? w * 0.09 : 0) + wob(i, s) * 5, h * (i % 2 ? 0.06 + 0.16 * dice(i, s) : 0.8 + 0.15 * dice(i, s + 3)), (o.width ?? 4) * (0.6 + 0.6 * dice(i, s + 5))]); } return line(p, c, s, 0.6);
}

// ---------------------------------------------------------------- wrapping
export const svg = (w: number, h: number, inner: string, more = ''): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n1(w)} ${n1(h)}" width="${n1(w)}" height="${n1(h)}"${more ? ' ' + more : ''}>${inner}</svg>`;
export const data = (s: string): string => `data:image/svg+xml,${encodeURIComponent(s)}`;
/** The same as a background that is stretched with the element. */
export const back = (w: number, h: number, inner: string): string => `url("${data(svg(w, h, inner, 'preserveAspectRatio="none"'))}")`;

// ---------------------------------------------------------------- paper
export interface Sheet { seed?: number; fill?: string; /** Sides that were torn instead of cut: any of t r b l. */ torn?: string; /** Distance of ruled lines. */ ruled?: number; /** Thickness of the outline. */ line?: number; /** How far the hard shadow falls; 0 leaves it out. */ drop?: number; ink?: string; /** Fibres and flecks. */ flecks?: number; /** How crooked it is cut. */ bow?: number }
/** A piece of paper that has been through something. It fills a box of w x h. */
export function sheet(w: number, h: number, o: Sheet = {}): string {
  const s = o.seed ?? 1, m = 15, c = o.ink ?? INK, lw = o.line ?? 5, drop = o.drop ?? 10, torn = o.torn ?? '', bow = o.bow ?? 1, tone = o.fill ?? CREAM; const C = [[m, m], [w - m, m], [w - m, h - m], [m, h - m]].map(([x, y], i) => [x + wob(i * 2 + 1, s) * 5 * bow, y + wob(i * 2 + 2, s) * 5 * bow]);
  // `deep` pulls the side inwards: the upper layer of a torn sheet ends earlier than the fibres under it.
  const side = (i: number, deep = 0): P2[] => { const a = C[i], b = C[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), rip = torn.includes('trbl'[i]), n = Math.max(3, Math.round(l / (rip ? 12 : 40))), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; return Array.from({ length: n + 1 }, (_, j) => { const t = j / n, edge = Math.min(1, Math.min(t, 1 - t) * 9), k = s + i * 7 + deep * 3; const d = bend((t * l) / 230, s + i * 7) * 4 * bow + (rip ? (bend((t * l) / 70, k + 40) * 8 + bend((t * l) / 19, k + 50) * 5 + wob(j, k + 60) * 2.4) * edge - 4 - deep * (9 + 5 * dice(j, k)) * edge : 0); return [a[0] + (b[0] - a[0]) * t + nx * d, a[1] + (b[1] - a[1]) * t + ny * d] as P2; }); };
  const S = [0, 1, 2, 3].map((i) => side(i)), d = poly(S.flat()), top = torn ? poly([0, 1, 2, 3].flatMap((i) => (torn.includes('trbl'[i]) ? side(i, 1) : S[i]))) : d; let r = '';
  if (drop) r += fill(d, c, `transform="translate(${n1(drop * 0.75)} ${n1(drop)})" opacity=".8"`) + hatch(w * 0.4, h - m - 2, w * 0.45, drop + 10, c, { gap: 19, width: 3.4, seed: s, lean: 0.9 });
  r += fill(d, torn ? '#fffdf8' : tone) + (torn ? fill(top, tone) : ''); const marks: string[] = [];
  for (let i = 0; i < (o.flecks ?? Math.round((w * h) / 26000)); i++) { const x = m + dice(i, s + 70) * (w - 2 * m), y = m + dice(i, s + 71) * (h - 2 * m), l = 4 + dice(i, s + 72) * 16, a = dice(i, s + 73) * 3; marks.push(line([[x, y, 0.8], [x + Math.cos(a) * l * 0.5 + 1, y + Math.sin(a) * l * 0.5, 1.8], [x + Math.cos(a) * l, y + Math.sin(a) * l, 0.6]], i % 3 ? '#e9d8bd' : '#cdb8cf', s + i)); }
  if (o.ruled) for (let y = m + o.ruled * 1.35, i = 0; y < h - m - 12; y += o.ruled, i++) marks.push(line([[m + 10, y + wob(i, s) * 2, 1.4], [w / 2, y + wob(i, s + 1) * 3, 2.3], [w - m - 10, y + wob(i, s + 2) * 2, 1.2]], '#c3b6de', s + i, 0.3)); if (marks.length) r += clip(top, marks.join(''));
  S.forEach((p, i) => {
    if (torn.includes('trbl'[i])) { r += line(p.filter((_, j) => j % 2 === 0 || j === p.length - 1).map(([x, y], j) => [x, y, lw * (0.35 + 0.4 * dice(j, s + i))] as P3), c, s + i, 0.3); return; }
    const a = p[0], b = p[p.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, ws = lw * (i === 1 || i === 2 ? 1.35 : 0.9), q: P3[] = p.map((z, j) => [z[0], z[1], ws * (0.7 + 0.4 * Math.sin((Math.PI * j) / (p.length - 1)) + 0.2 * wob(j, s + i + 20))]); const o0 = 3 + 7 * dice(i, s + 9), o1 = 3 + 7 * dice(i, s + 8); r += line([[a[0] - x * o0, a[1] - y * o0, 1.2], ...q, [b[0] + x * o1, b[1] + y * o1, 1]], c, s + i);
  }); return r;
}
export const sheetBack = (w: number, h: number, o: Sheet = {}): string => back(w, h, sheet(w, h, o));

/** One huge pull of a house painter's brush from left to right. The bristles leave the wall one after the other. */
export function swipe(w: number, h: number, seed = 1, c = '#0c0719', long = 260): string {
  const x1 = w - long, k = Math.round(h / 34), R: P2[] = []; for (let i = 0; i <= k; i++) { const y = (i / k) * h, l = long * (0.18 + 0.8 * dice(i, seed)) * (0.55 + 0.45 * Math.sin((Math.PI * (i + 0.5)) / (k + 1))), q = h / k; R.push([x1 + l * 0.5, y + q * 0.06], [x1 + l, y + q * 0.3], [x1 + l * 0.86, y + q * 0.5], [x1 + l * 0.3 * dice(i, seed + 2), y + q * 0.72]); }
  let gaps = ''; for (let i = 0; i < k; i++) { const y = dice(i, seed + 5) * h, l = long * (0.5 + 1.4 * dice(i, seed + 6)), x = x1 - l * 0.8 + long * 0.2 * dice(i, seed + 7), t = 2 + 5 * dice(i, seed + 8); gaps += poly([[x, y], [x + l * 0.5, y - t], [x + l, y - t * 0.4], [x + l * 0.6, y + t]]); }
  const T: P2[] = [], B: P2[] = []; for (let i = 0; i <= 30; i++) { const x = (i / 30) * x1; T.push([x, bend(i / 3, seed) * 9 + 10]); B.push([x, h - 10 + bend(i / 3, seed + 3) * 9]); } return fill(poly([...T, ...R, ...B.reverse()]) + gaps, c, 'fill-rule="evenodd"');
}

// ---------------------------------------------------------------- things that hold paper
export function tape(w: number, h: number, seed = 1, c = '#ffd27a'): string {
  const L: P2[] = [], R: P2[] = []; for (let i = 0; i <= 6; i++) { const y = 4 + ((h - 8) * i) / 6; L.push([3 + (i % 2 ? 0 : 8) + wob(i, seed), y]); R.push([w - 3 - (i % 2 ? 8 : 0) + wob(i, seed + 2), y]); }
  return area([[8, 3], ...R, ...L.reverse()], c, false, 'opacity=".94"') + line([[w * 0.12, h * 0.26, 1], [w * 0.45, h * 0.2, 4], [w * 0.8, h * 0.27, 1]], '#fff3d0', seed) + line([[7, 4, 1.4], [w / 2, 3 + wob(3, seed) * 2, 2.8], [w - 7, 4, 1.4]], INK, seed) + line([[7, h - 4, 1.8], [w / 2, h - 3 + wob(4, seed) * 2, 3.6], [w - 7, h - 4, 1.6]], INK, seed + 3) + line(L.map(([x, y]) => [x, y, 1.6] as P3), INK, seed) + line(R.map(([x, y]) => [x, y, 1.6] as P3), INK, seed);
}
/** A drawing pin with its small shadow, 64 x 64. */
export const pin = (c = PINK, seed = 1): string => spot(37, 40, 17, INK, seed + 2) + form(round(29, 28, 18, 1, 9, seed, 0.06), c, 5, seed) + area([[18, 24], [26, 15], [34, 16], [24, 24]], '#fff') + spot(33, 33, 6, INK, 3);
/** A wooden clothes peg, 60 x 120. */
export const peg = (seed = 1): string => { const k = wob(1, seed) * 2; return form([[16, 6], [29, 5], [30, 60], [30, 112], [21 + k, 114], [14, 62]], '#f0c48a', 4, seed, false) + form([[31, 5], [45, 7], [47, 62], [40 + k, 113], [31, 112], [31, 60]], '#c98f52', 4, seed + 1, false) + line([[9, 47, 3], [30, 43, 7], [51, 48, 3]], '#8b8299', seed) + line([[9, 53, 1], [30, 50, 2.4], [51, 54, 1]], INK, seed); };
/** The frame of a rubber stamp that was not pressed down evenly. */
export function stampFrame(w: number, h: number, c = LIP, seed = 1): string {
  const box = (m: number, lw: number, s: number): string => outline([[m, m + 3], [w - m - 2, m], [w - m, h - m - 3], [m + 3, h - m]], lw, c, s, false); let gaps = ''; for (let i = 0; i < 26; i++) gaps += spot(dice(i, seed + 3) * w, dice(i, seed + 4) * h, 1.5 + dice(i, seed + 5) * 4, '#fff6e4', i, 0.6);
  return box(9, 9, seed) + box(22, 3.5, seed + 9) + gaps;
}

// ---------------------------------------------------------------- small drawings, each about 100 x 100
export type Doodle = 'moth' | 'moon' | 'star' | 'arrow' | 'toast' | 'cards' | 'album' | 'bulb' | 'camera' | 'heart' | 'cross';
export function doodle(k: Doodle, c = CREAM, seed = 1): string {
  const L = (p: P3[], s = 0, q = INK): string => line(p, q, seed + s); switch (k) {
    case 'moth': return [-1, 1].map((d) => form(([[50, 46], [66, 20], [92, 12], [97, 34], [80, 50], [92, 66], [80, 86], [62, 78], [52, 60]] as P2[]).map(([x, y]) => [d > 0 ? x : 100 - x, y] as P2), c, 5, seed + d + 2) + spot(d > 0 ? 80 : 20, 30, 6, INK, 2) + L([[d > 0 ? 53 : 47, 34, 4], [d > 0 ? 60 : 40, 14, 3], [d > 0 ? 72 : 28, 5, 1.5]], d + 4)).join('') + form([[50, 32], [57, 44], [55, 74], [50, 88], [45, 74], [43, 44]], INK, 3, seed);
    case 'moon': return form(round(50, 50, 38, 1, 11, seed), c, 6, seed) + area([[58, 16], [80, 34], [84, 58], [66, 80], [74, 56], [70, 34]], '#e8d9a8') + spot(38, 40, 7, '#e8d9a8', 2) + spot(50, 66, 5, '#e8d9a8', 3) + spot(56, 36, 3.5, '#e8d9a8', 5);
    case 'star': return form([[50, 6], [60, 38], [94, 42], [66, 60], [76, 92], [50, 72], [24, 92], [34, 60], [6, 42], [40, 38]], c, 5, seed, false);
    case 'arrow': return L([[8, 78, 3], [34, 40, 7], [84, 34, 6]], 0, c) + L([[60, 14, 3], [88, 34, 8], [66, 62, 2]], 1, c);
    case 'toast': return form([[20, 40], [14, 22], [32, 10], [50, 14], [68, 9], [87, 20], [81, 40], [82, 88], [50, 91], [19, 87]], '#c97f35', 6, seed) + area([[27, 38], [23, 25], [36, 18], [50, 21], [66, 17], [78, 26], [73, 41], [74, 80], [50, 83], [27, 80]], '#ffdf9f') + area([[38, 42], [60, 38], [66, 54], [56, 66], [40, 62]], '#fff2b8') + L([[36, 34, 1], [44, 31, 3], [50, 34, 1]], 2, '#c97f35');
    case 'cards': return form([[12, 26], [48, 14], [70, 78], [32, 92]], c, 5, seed, false) + form([[44, 14], [88, 22], [78, 90], [36, 82]], c, 5, seed + 4, false) + spot(62, 50, 13, INK, 3) + spot(67, 46, 11, c, 4);
    case 'album': return form([[8, 22], [48, 28], [50, 88], [10, 80]], c, 5, seed, false) + form([[50, 28], [92, 18], [92, 78], [50, 88]], c, 5, seed + 3, false) + hatch(18, 38, 22, 28, INK, { gap: 9 }) + form([[59, 38], [83, 32], [84, 58], [60, 64]], PINK, 4, seed + 5, false);
    case 'bulb': return form([[50, 6], [76, 16], [84, 40], [68, 62], [62, 74], [38, 74], [32, 62], [16, 40], [24, 16]], c, 6, seed) + form([[38, 74], [62, 74], [60, 92], [50, 97], [40, 92]], '#8b8299', 4, seed + 2) + L([[40, 70, 2], [38, 46, 3], [50, 54, 3], [62, 46, 3], [60, 70, 2]], 5) + area([[28, 34], [34, 20], [42, 18], [34, 34]], '#fff');
    case 'camera': return form([[8, 34], [28, 32], [34, 20], [64, 18], [70, 32], [92, 34], [92, 84], [8, 86]], c, 6, seed, false) + form(round(50, 58, 19, 1, 9, seed), VIOLET, 5, seed + 3) + spot(43, 51, 5, '#fff') + spot(80, 46, 4, PINK);
    case 'heart': return form([[50, 88], [14, 54], [10, 28], [28, 12], [50, 30], [72, 11], [91, 28], [86, 54]], c, 6, seed);
    case 'cross': return L([[14, 14, 5], [50, 52, 13], [88, 86, 4]], 0, c) + L([[86, 12, 4], [52, 48, 12], [13, 88, 5]], 3, c);
  }
}
