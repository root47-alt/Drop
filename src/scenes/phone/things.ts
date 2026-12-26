import type { P2, P3 } from '../../art/brush.ts';
import { BLUSH, CREAM, INK, LILAC, LIP, MINT, NIGHT, PINK, VIOLET, WARM, blobPts, dot, g, hatch, heartPts, lined, ln, path, pen, poly, ring, rnd, sh, sticker, wob } from './draw.ts';

/** The things on the desk: the phone with everything she did to it, the lock, the jar, the little drawings on the papers. All of it is drawn with the pen in draw.ts. */

// ---------------------------------------------------------------- the phone
/** A slab that somebody drew without a ruler: no two corners alike. */
export function slab(x: number, y: number, w: number, h: number, r: number, seed = 1, amp = 4): P2[] {
  const p: P2[] = [], R = [0, 1, 2, 3].map((i) => r * (0.8 + 0.4 * rnd(i, seed))); let k = 0;
  const along = (x0: number, y0: number, x1: number, y1: number): void => { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(l / 150)), nx = -(y1 - y0) / l, ny = (x1 - x0) / l; for (let i = 1; i < n; i++) { const t = i / n, q = amp * wob(k++, seed); p.push([x0 + (x1 - x0) * t + nx * q, y0 + (y1 - y0) * t + ny * q]); } };
  const corner = (cx: number, cy: number, a: number, q: number): void => { for (let i = 0; i <= 3; i++) { const b = a + (i / 3) * 1.5708; p.push([cx + Math.cos(b) * q, cy + Math.sin(b) * q]); } };
  corner(x + R[0], y + R[0], 3.1416, R[0]); along(x + R[0], y, x + w - R[1], y); corner(x + w - R[1], y + R[1], 4.7124, R[1]); along(x + w, y + R[1], x + w, y + h - R[2]); corner(x + w - R[2], y + h - R[2], 0, R[2]); along(x + w - R[2], y + h, x + R[3], y + h); corner(x + R[3], y + h - R[3], 1.5708, R[3]); along(x, y + h - R[3], x, y + R[0]); return p;
}
export const PHONE = { w: 940, h: 1300, /** The glass inside the frame. */ x: 46, y: 60, sw: 784, sh: 940 };
const FRONT = slab(8, 12, 862, 1270, 74, 3, 5), SIDE: P2 = [62, 34];
/** Behind the screen: shadow, the chunky side, the case. */
export function phoneBack(): string {
  let deep = ''; for (let i = 8; i >= 1; i--) deep += sh(FRONT.map(([x, y]) => [x + (SIDE[0] * i) / 8, y + (SIDE[1] * i) / 8] as P2), '#3a2069');
  const far = FRONT.map(([x, y]) => [x + SIDE[0], y + SIDE[1]] as P2);
  return sh(far.map(([x, y]) => [x + 22, y + 26] as P2), INK, true, 'opacity=".5"') + lined(far, '#3a2069', 15, 4) + deep + ln([[846, 34, 5], [880, 42, 9], [908, 62, 5]], INK, 3) + ln([[918, 150, 3], [921, 420, 7], [918, 700, 4]], '#6a48b8', 5) + hatch(880, 730, 44, 150, 9, 4, INK, 6, 0.24) + side() + lined(FRONT, '#7a55c7', 13, 8) + ln([[26, 330, 3], [22, 180, 9], [30, 92, 8], [58, 44, 7], [130, 28, 4]], '#c3aef5', 6) + ln([[250, 27, 2], [330, 25, 6], [380, 27, 2]], '#c3aef5', 2);
}
function side(): string { return [330, 440].map((y, i) => lined([[890, y - 90], [934, y - 84], [938, y - 16 - i * 10], [894, y - 20 - i * 10]], LILAC, 7, 5 + i, { smooth: false })).join(''); }
/** In front of the screen: the black frame with its hole, the notch, the glass. */
export function phoneFront(): string {
  const { x, y, sw, sh: hh } = PHONE; const out = slab(28, 32, 822, 1238, 58, 5, 3), hole = slab(x, y, sw, hh + 260, 34, 9, 4); const dd = (p: readonly P2[], back = false): string => { const c = poly(closed(p)); return back ? poly(closed(p).reverse()) : c; };
  return path(dd(out) + dd(hole, true), INK, 'fill-rule="evenodd"') + ln([[36, 600, 1], [33, 300, 4], [37, 110, 3], [58, 58, 2]], '#4a3a78', 3) + ln([[842, 300, 2], [845, 560, 5], [841, 820, 2]], PINK, 2, 0.6)
    + sh([[318, 40], [330, 88], [356, 106], [440, 110], [520, 105], [546, 88], [560, 40]], INK) + ln([[402, 76, 3], [440, 79, 5], [482, 76, 3]], '#3b3060', 2) + dot(364, 78, 9, '#241b45', 3) + dot(361, 75, 3, '#7a6bb8', 1);
}
const closed = (p: readonly P2[]): number[][] => { const m = p.length, o: number[][] = []; for (let i = 0; i < m; i++) { const [a, b, c, d] = [p[(i + m - 1) % m], p[i], p[(i + 1) % m], p[(i + 2) % m]]; for (let s = 0; s < 7; s++) { const t = s / 7, q = t * t, u = q * t; o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * q + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u))); } } return o; };
/** It fell once. The corner never recovered. */
export function crack(): string {
  const o: P2 = [806, 92]; const rays: P2[][] = [[[772, 128], [718, 140], [676, 178], [612, 186]], [[786, 150], [752, 206], [744, 262], [708, 322]], [[804, 158], [812, 226], [798, 300]], [[760, 96], [712, 88], [650, 104], [598, 92]], [[828, 128], [846, 170]], [[740, 116], [700, 122]]];
  const w = (c: string, dx: number, k: number): string => rays.map((r, i) => ln([o, ...r].map((p, j) => [p[0] + dx + wob(j, i) * 2, p[1] + dx, Math.max(0.6, (4.6 - j * 1.05) * k)] as P3), c, i, 0.9, 1)).join('');
  const shard = (p: P2[], a: number): string => sh(p, '#fff', false, `opacity="${a}"`);
  return shard([o, [772, 128], [718, 140], [712, 88]], 0.2) + shard([o, [786, 150], [752, 206], [772, 128]], 0.34) + shard([[772, 128], [718, 140], [700, 180], [752, 206]], 0.1) + w(INK, 3, 0.9) + w('#fff', 0, 1) + ln([[772, 128, 2], [786, 150, 2.6], [804, 158, 1.4]], '#fff', 1, 0.6, 1) + ln([[718, 140, 1.5], [734, 174, 2.4], [752, 206, 1.4]], '#fff', 2, 0.6, 1) + ln([[712, 88, 1.4], [710, 116, 2.4], [718, 140, 1.4]], '#fff', 3, 0.6, 1);
}

// ---------------------------------------------------------------- what she did to it
const UP: P2[] = [[-54, -5], [-27, -26], [-11, -29], [0, -18], [11, -29], [28, -26], [56, -7], [27, -9], [0, -5], [-27, -8]], LOW: P2[] = [[-48, 4], [-24, 3], [0, 7], [27, 2], [51, 3], [32, 25], [3, 34], [-27, 26]];
/** The same lips that she leaves on the bulbs, with their creases. About 110 wide, around 0, 0. */
export function kiss(c = LIP, seed = 1): string {
  let d = poly(closed(UP)) + poly(closed(LOW)); for (let i = 0; i < 9; i++) { const x = -34 + i * 8.6 + wob(i, seed) * 1.5, k = 1 - Math.abs(x) / 62; if (Math.abs(x) > 5) d += pen([[x, -8 - 15 * k, 0.6], [x - 1, -13, 2.1], [x + 1, -9, 0.6]], seed + i, 0.6, 4); d += pen([[x - 1, 9, 0.6], [x, 9 + 8 * k, 2.4], [x + 2, 11 + 18 * k, 0.6]], seed + i + 20, 0.6, 4); } return path(d, c, 'fill-rule="evenodd" opacity=".94"');
}
export const heart = (c = PINK, seed = 1, w = 6): string => lined(heartPts, c, w, seed) + ln([[-27, -9, 2], [-25, -19, 6], [-17, -25, 2]], '#fff', 2);
export const heartSticker = (c = PINK, seed = 1): string => sticker(heartPts, c, ln([[-27, -9, 2], [-25, -19, 6], [-17, -25, 2]], '#fff', 2), seed);
export const STAR: P2[] = Array.from({ length: 10 }, (_, i) => { const a = -1.5708 + i * 0.62832, r = i % 2 ? 19 : 44; return [Math.cos(a) * r + wob(i, 3) * 3, Math.sin(a) * r + wob(i, 5) * 3] as P2; });
export const starSticker = (c = WARM, seed = 1): string => { const s = STAR.map((p) => [p[0], p[1]] as P2); return path(poly(s.map(([x, y]) => [x * 1.34, y * 1.34])), INK, 'opacity=".35" transform="translate(4 6)"') + path(poly(s.map(([x, y]) => [x * 1.34, y * 1.34])), '#fffaf2') + lined(s, c, 5, seed, { smooth: false }) + dot(-8, -2, 3.4) + dot(9, -2, 3.4) + ln([[-6, 8, 1.6], [1, 12, 3], [8, 8, 1.6]]); };
/** One of her feathery feelers in lipstick. Grows upwards from 0, 0. */
export function feeler(flip = 1, c = LIP, seed = 1): string {
  const m = (t: number): P2 => [flip * (6 + 46 * t * t + 10 * Math.sin(t * 3)), -118 * t]; let s = pen(Array.from({ length: 8 }, (_, i) => { const [x, y] = m(i / 7); return [x, y, 7 - i * 0.7] as P3; }), seed, 0.8);
  for (let i = 1; i < 9; i++) { const t = i / 9, [x, y] = m(t), l = 25 * Math.sin(t * 2.7) + 4; s += pen([[x, y, 4.6], [x - flip * l, y - l * 0.62, 1.2]], seed + i, 0.8, 4) + pen([[x, y, 4.6], [x + flip * l * 0.9, y - l * 0.5, 1.2]], seed + i + 20, 0.8, 4); } return path(s, c);
}
const GLYPH: Record<string, P2[][]> = { M: [[[0, 60], [4, 0], [22, 34], [40, 0], [46, 60]]], I: [[[22, 0], [20, 60]]], N: [[[0, 60], [2, 0], [36, 60], [38, 0]]], E: [[[34, 2], [2, 0], [0, 60], [36, 58]], [[2, 29], [28, 30]]], O: [[[24, 0], [8, 6], [0, 28], [6, 52], [22, 60], [38, 50], [44, 28], [36, 7], [20, 0]]], 'Í': [[[20, 8], [18, 60]], [[18, -4], [34, -22]]] };
/** Scratched with a key, several times over each line. */
export function scratched(word: string, down = false, c = '#f1e8ff'): string {
  let x = 0, y = 0, s = ''; [...word].forEach((ch, k) => { for (const st of GLYPH[ch] ?? []) for (let r = 0; r < 3; r++) s += pen(st.map((p, i) => [x + p[0] + wob(i + r * 5, k) * 3.4, y + p[1] + wob(i + r * 7, k + 3) * 3.4, (r ? 4.2 : 9) * (0.6 + 0.6 * rnd(i, k + r))] as P3), k + r, 1.1, 1); if (down) y += 82; else x += (Math.max(...(GLYPH[ch] ?? [[[20, 0]]]).flat().map((p) => p[0]))) + 16; }); return path(s, INK, 'opacity=".6" transform="translate(2 3)"') + path(s, c);
}
/** Where a sticker used to be. */
export const glue = (seed = 1): string => { let s = ''; for (let i = 0; i < 7; i++) s += pen([[-34 + i * 11 + wob(i, seed) * 5, -22 + rnd(i, seed) * 18, 1], [-30 + i * 10, rnd(i, seed + 1) * 12, 3.4], [-36 + i * 11, 20 + rnd(i, seed + 2) * 14, 0.8]], seed + i, 1, 4); return path(s, '#cdbdf0', 'opacity=".55"'); };
export const plaster = (): string => g(lined([[-86, -26], [86, -30], [98, 0], [88, 28], [-84, 30], [-98, 2]], '#ffd3bd', 6, 4) + sh([[-32, -26], [32, -28], [32, 28], [-32, 29]], '#ffe9dc', false) + ln([[-33, -27, 2], [-32, 0, 3], [-33, 28, 2]], '#c98f77', 1) + ln([[33, -28, 2], [32, 0, 3], [33, 27, 2]], '#c98f77', 2) + [-70, -54, 54, 70].map((x, i) => dot(x, -8 + (i % 2) * 15, 3, '#c98f77', i)).join('') + g(heart(PINK, 2, 7), 'scale(.44)'), 'rotate(-38)');
export const eyeSticker = (seed = 1): string => sticker([[-46, 4], [-22, -22], [4, -30], [30, -20], [48, 2], [26, 20], [2, 26], [-24, 20]], '#fff', dot(2, -2, 19, PINK, seed) + ln(ring(2, -2, 19, 19, 5, seed, 6.6)) + dot(2, -2, 9) + dot(-5, -9, 5, '#fff', 2) + ln([[-50, 6, 3], [-24, -23, 9], [4, -32, 11], [32, -21, 9], [52, 2, 3]], INK, seed) + ln([[-30, -28, 5], [-40, -42, 1]]) + ln([[-8, -36, 5], [-12, -52, 1]]), seed, 3);
/** The little moth on the string: her idea of a small present. Hangs from 0, 0. */
export function charm(level: number): string {
  const moth = lined([[-14, 118], [-58, 92], [-72, 122], [-52, 150], [-18, 146]], MINT, 6, 2) + lined([[14, 118], [58, 90], [73, 120], [52, 150], [18, 146]], MINT, 6, 5) + dot(-50, 122, 9, PINK, 2) + dot(51, 121, 9, PINK, 4) + lined([[-20, 126], [0, 112], [20, 126], [24, 168], [0, 182], [-24, 168]], NIGHT, 6, 6) + lined([[0, 62], [28, 70], [36, 96], [24, 118], [0, 124], [-25, 118], [-36, 95], [-28, 70]], MINT, 6, 7) + ln([[-30, 82, 3], [-10, 90, 8], [4, 74, 9], [12, 92, 7], [31, 84, 3]], '#c6cfa6', 3) + dot(-13, 100, 6.5, PINK, 1) + dot(13, 100, 6.5, PINK, 3) + dot(-13, 100, 3) + dot(13, 100, 3) + ln([[-5, 112, 1.6], [0, 115, 3], [6, 111, 1.6]], LIP, 1) + ln([[-14, 66, 4], [-24, 44, 4], [-38, 38, 2]], INK, 3) + ln([[14, 66, 4], [24, 44, 4], [38, 37, 2]], INK, 5);
  const bulb = lined([[-13, 74], [13, 74], [15, 92], [30, 112], [26, 140], [0, 152], [-26, 140], [-30, 112], [-15, 92]], WARM, 6, 4) + lined([[-13, 58], [13, 58], [14, 78], [-14, 78]], '#3a2f56', 5, 3, { smooth: false }) + ln([[-8, 96, 2], [-6, 116, 3], [0, 106, 2.4], [6, 116, 3], [8, 96, 2]], '#d8701e', 2, 0.4, 1) + ln([[-19, 112, 1.6], [-18, 128, 4.6], [-10, 138, 1.4]], '#fff');
  const cord = ln([[0, 0, 4], [5, 20, 5], [-4, 42, 5], [0, 62, 4]], INK, 2) + ln([[1, 0, 1.4], [6, 20, 2], [-3, 42, 2], [1, 60, 1.4]], PINK, 2); const bead = lined(blobPts(0, 34, 12, 3) as P2[], level > 1 ? PINK : LILAC, 5, 2, { smooth: false });
  return cord + bead + (level > 1 ? moth : bulb) + (level > 3 ? g(heart(LIP, 4, 7), 'translate(40 184) rotate(16) scale(.5)') + ln([[14, 170, 3], [30, 176, 3], [38, 184, 2]], INK) : '');
}

const zed = (seed: number): string => ln([[0, 2, 5], [22, -2, 10], [42, -5, 9], [24, 18, 7], [4, 40, 8], [28, 38, 10], [52, 34, 4]], INK, seed, 0.6, 1);

// ---------------------------------------------------------------- the drawings on the three papers, each in a box of about 220 x 200 around 0, 0
/** A phone with feelers and a very full heart. */
export const drawWrite = (): string => g(feeler(-1, PINK, 2), 'translate(-24 -52) scale(.62) rotate(-14)') + g(feeler(1, PINK, 4), 'translate(14 -56) scale(.62) rotate(10)') + g(lined([[-52, -64], [48, -72], [58, 88], [-40, 98]], '#7a55c7', 9, 3, { smooth: false }) + lined([[-38, -46], [37, -52], [45, 66], [-28, 74]], '#ffe3ee', 6, 5, { smooth: false }) + g(heart(PINK, 3, 8), 'translate(4 8) scale(.78) rotate(-8)'), 'rotate(-5)') + ln([[74, -28, 3], [98, -40, 8], [116, -58, 3]], PINK, 3) + ln([[80, 8, 3], [104, 10, 8], [126, 6, 3]], PINK, 4) + g(zed(3), 'translate(-112 -62) scale(.6) rotate(-12)') + g(zed(5), 'translate(-104 -2) scale(.42) rotate(-6)');
/** The bus with the big 9 that goes past Noa's. */
export const drawVisit = (): string => ln([[-128, 62, 3], [-20, 68, 8], [128, 60, 3]], INK, 2) + lined([[-104, -44], [-84, -64], [80, -68], [106, -50], [112, 44], [-108, 48]], WARM, 9, 4) + lined([[-90, -40], [-52, -42], [-50, -4], [-92, -2]], '#d9f0ff', 6, 2, { smooth: false }) + lined([[-40, -43], [-2, -44], [0, -6], [-38, -4]], '#d9f0ff', 6, 3, { smooth: false }) + lined([[56, -46], [92, -44], [96, 20], [58, 22]], '#d9f0ff', 6, 6, { smooth: false }) + lined(blobPts(-62, 52, 19, 3) as P2[], '#2b2440', 8, 3, { smooth: false }) + lined(blobPts(62, 50, 19, 5) as P2[], '#2b2440', 8, 5, { smooth: false }) + dot(-62, 52, 6, CREAM) + dot(62, 50, 6, CREAM) + ln([[30, -44, 6], [12, -40, 8], [10, -22, 8], [26, -18, 7], [32, -34, 7], [30, -8, 8], [18, 8, 5]], LIP, 3) + ln([[-96, 18, 4], [0, 22, 6], [100, 16, 4]], INK, 5) + ln([[-134, -20, 1], [-122, -21, 5], [-114, -20, 2]], INK) + ln([[-142, 6, 1], [-126, 5, 5], [-116, 6, 2]], INK) + g(drawHead(), 'translate(-72 -34) rotate(-12) scale(.52)');
/** Somebody waves from the bus. */
const drawHead = (): string => lined([[-40, 62], [-34, 10], [-52, -26], [-34, -30], [-20, 2], [-16, -48], [2, -50], [4, -4], [16, -46], [32, -42], [22, 2], [44, -22], [56, -10], [30, 30], [22, 62]], '#f2c6a0', 11, 4);
/** A bulb with a very good idea. */
export const drawFix = (): string => [[-88, -6, -62, -2], [-74, -58, -52, -42], [-18, -88, -14, -64], [46, -80, 34, -58], [86, -34, 62, -26], [92, 22, 66, 16]].map(([a, b, c, d], i) => ln([[a, b, 3], [(a + c) / 2, (b + d) / 2, 9], [c, d, 4]], i % 2 ? PINK : WARM, i)).join('') + g(lined([[-20, 34], [-22, 14], [-46, -14], [-40, -46], [0, -62], [40, -46], [46, -14], [22, 14], [21, 34]], WARM, 9, 5) + sh([[-20, -10], [-18, -34], [6, -44], [26, -28], [22, -4], [8, 14], [-8, 14]], '#fff3c4') + ln([[-14, -20, 3], [-10, 8, 5], [-2, -10, 4], [5, 8, 5], [12, -20, 3]], '#d8701e', 2, 0.4, 1) + ln([[-33, -18, 2], [-30, -36, 6], [-18, -46, 2]], '#fff') + lined([[-24, 32], [24, 30], [22, 74], [-20, 76]], '#5a4b7e', 8, 4, { smooth: false }) + ln([[-26, 44, 5], [0, 48, 7], [26, 42, 5]]) + ln([[-24, 58, 5], [0, 62, 7], [25, 56, 5]]), 'rotate(9)');
/** For Insomnia: a moon with a sleeping cap. */
export const drawSleep = (): string => lined([[20, -86], [-44, -62], [-74, -4], [-50, 60], [18, 86], [66, 64], [18, 50], [-8, 8], [4, -44]], '#fff0b8', 9, 4) + ln([[-44, 4, 3], [-32, 11, 7], [-20, 4, 3]]) + ln([[-26, 34, 3], [-16, 38, 5], [-8, 33, 2]], LIP) + lined([[-58, -40], [-20, -92], [44, -98], [84, -60], [34, -66], [12, -74]], PINK, 8, 6) + dot(86, -56, 12, CREAM, 3) + ln(ring(86, -56, 12, 12, 5, 3, 6.6)) + g(zed(3), 'translate(56 -20) scale(.7)') + g(zed(5), 'translate(92 24) scale(.46)');

/** Somebody put a cup on the bus paper. */
export const coffee = (): string => path(pen(ring(742, 232, 74, 72, 13, 3, 6.9, 0.4), 4, 1.6), '#c98f3a', 'opacity=".3"') + path(pen(ring(746, 230, 64, 63, 4, 5, 5.2, 1.4), 6, 1.2), '#c98f3a', 'opacity=".26"') + dot(650, 262, 7, '#dcae62', 2) + dot(664, 246, 4, '#dcae62', 3);
/** Holes of a ring binder down the left side. Two are torn open. */
export const holes = (): string => [62, 128, 196].map((y, i) => dot(24, y, 9, '#1a1033', i) + ln(ring(24, y, 10, 10, 3, i + 2, 6.4), INK, i) + (i === 1 ? ln([[14, y - 4, 2], [2, y - 9, 5], [-6, y - 6, 3]], '#1a1033', 2) : '')).join('');
