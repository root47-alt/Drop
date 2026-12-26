import type { P2, P3 } from '../../art/brush.ts';
import { BLUSH, CREAM, INK, LILAC, LIP, MINT, NIGHT, PINK, VIOLET, WARM, blobPts, dot, dry, g, hatch, heartPts, lined, ln, path, pen, poly, ring, rnd, sh, sticker, wob } from './draw.ts';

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
const FRONT = slab(8, 12, 862, 1270, 74, 3, 5), SIDE: P2 = [62, 34], CASE = '#6b49b4', EDGE = '#3a2069';
/** Behind the screen: shadow, the chunky side, the case. The side turns away from the window, so most of it is ink. */
export function phoneBack(): string {
  let deep = ''; for (let i = 8; i >= 1; i--) deep += sh(FRONT.map(([x, y]) => [x + (SIDE[0] * i) / 8, y + (SIDE[1] * i) / 8] as P2), EDGE);
  const away = FRONT.map(([x, y]) => [x + SIDE[0], y + SIDE[1]] as P2);
  return sh(away.map(([x, y]) => [x + 22, y + 26] as P2), INK, true, 'opacity=".5"') + lined(away, EDGE, 13, 4, { shade: 0 }) + deep
    + ln([[846, 30, 5], [884, 42, 11], [914, 74, 6]], INK, 3) + dry([[930, 96, 14], [926, 250, 34], [924, 520, 26], [922, 760, 44], [914, 980, 60]], INK, 7, 9) + hatch(884, 700, 44, 190, 11, 4, INK, 8, 0.24) + hatch(886, 90, 40, 130, 8, 6, INK, 6, 0.3)
    + ln([[880, 130, 2], [886, 300, 6], [884, 520, 3]], '#6a48b8', 5) + ln([[886, 560, 1], [888, 660, 5], [886, 720, 1]], '#6a48b8', 6) + ln([[934, 110, 1], [937, 210, 4], [936, 330, 1]], PINK, 9, 1) + ln([[936, 470, 1], [935, 590, 5], [933, 690, 1]], PINK, 4, 1)
    + side() + lined(FRONT, CASE, 12, 8, { shade: 13, tone: '#452b80' }) + ln([[26, 330, 2], [21, 190, 9], [29, 92, 9], [58, 44, 8], [140, 27, 3]], '#c3aef5', 6) + ln([[24, 380, 2], [23, 420, 6], [24, 470, 1]], '#c3aef5', 3) + ln([[250, 27, 2], [330, 25, 6], [380, 27, 2]], '#c3aef5', 2) + ln([[856, 230, 1], [858, 420, 5], [856, 560, 1]], '#9a7ad8', 4)
    + [[14, 640, 26, 668], [18, 700, 30, 716], [16, 512, 24, 530], [700, 24, 742, 30]].map(([a, b, c, d], i) => ln([[a, b, 1], [(a + c) / 2 + 2, (b + d) / 2, 3.4], [c, d, 1]], '#d9cbff', i, 0.9, 3)).join('');
}
/** Two keys in the side: louder and quieter. She has bitten into one of them. */
function side(): string { return [[228, 104], [350, 84]].map(([y, l], i) => sh(slab(896, y + 7, 34, l, 13, 5 + i, 1), INK) + lined(slab(892, y, 32, l, 13, 5 + i, 1.4), '#7a5cc4', 6, 5 + i, { shade: 9, tone: '#3a2069' }) + ln([[899, y + l * 0.66, 1], [898, y + l * 0.4, 5], [902, y + 14, 2]], '#cbb8f7', 3 + i)).join(''); }
/** In front of the screen: the black frame with its hole, the notch, the glass with the window in it. */
export function phoneFront(): string {
  const { x, y, sw, sh: hh } = PHONE; const out = slab(28, 32, 822, 1238, 58, 5, 3), hole = slab(x, y, sw, hh + 260, 34, 9, 4); const dd = (p: readonly P2[], back = false): string => { const c = poly(closed(p)); return back ? poly(closed(p).reverse()) : c; };
  const gleam = (p: number[][], a: number): string => path(poly(p), '#fff', `opacity="${a}"`);
  return gleam([[590, 60], [716, 60], [300, 1290], [168, 1290]], 0.075) + gleam([[742, 60], [768, 60], [356, 1290], [326, 1290]], 0.06)
    + path(dd(out) + dd(hole, true), INK, 'fill-rule="evenodd"') + ln([[36, 600, 1], [33, 300, 4], [37, 110, 3], [58, 58, 2]], '#4a3a78', 3) + ln([[842, 300, 1], [845, 470, 5], [842, 640, 1]], PINK, 2, 0.8) + ln([[842, 690, 1], [844, 780, 4], [841, 880, 1]], PINK, 5, 0.8)
    + sh([[292, 40], [302, 84], [326, 102], [390, 107], [452, 103], [476, 86], [486, 40]], INK) + ln([[376, 74, 2], [408, 77, 5], [440, 74, 2]], '#3b3060', 2) + dot(338, 76, 9, '#241b45', 3) + dot(335, 73, 3, '#7a6bb8', 1);
}
const closed = (p: readonly P2[]): number[][] => { const m = p.length, o: number[][] = []; for (let i = 0; i < m; i++) { const [a, b, c, d] = [p[(i + m - 1) % m], p[i], p[(i + 1) % m], p[(i + 2) % m]]; for (let s = 0; s < 7; s++) { const t = s / 7, q = t * t, u = q * t; o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * q + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u))); } } return o; };
/** It fell once. The corner never recovered. It stays in its corner, because the clock and two faces live next to it. */
export function crack(): string {
  const o: P2 = [818, 84]; const rays: P2[][] = [[[792, 106], [758, 112], [728, 134]], [[798, 128], [776, 168], [770, 214], [744, 262]], [[814, 138], [820, 196], [808, 262], [816, 318]], [[790, 84], [752, 76], [722, 82]], [[834, 118], [846, 150]]];
  const w = (c: string, dx: number, k: number): string => rays.map((r, i) => ln([o, ...r].map((p, j) => [p[0] + dx + wob(j, i) * 2, p[1] + dx, Math.max(0.6, (5 - j * 1.2) * k)] as P3), c, i, 0.9, 1)).join('');
  const shard = (p: P2[], c: string, a: number): string => sh(p, c, false, `opacity="${a}"`);
  return shard([o, [792, 106], [758, 112], [752, 76]], '#fff', 0.26) + shard([o, [798, 128], [776, 168], [792, 106]], '#fff', 0.42) + shard([o, [814, 138], [820, 196], [770, 214], [776, 168], [798, 128]], INK, 0.5) + shard([[792, 106], [758, 112], [750, 146], [776, 168]], '#fff', 0.14) + w(INK, 3, 1.1) + w('#fff', 0, 1) + ln([[792, 106, 2], [798, 128, 2.8], [814, 138, 1.6]], '#fff', 1, 0.6, 1) + ln([[758, 112, 1.5], [762, 142, 2.6], [776, 168, 1.6]], '#fff', 2, 0.6, 1) + ln([[752, 76, 1.4], [752, 96, 2.4], [758, 112, 1.4]], '#fff', 3, 0.6, 1) + ln([[776, 168, 1.4], [800, 176, 2.6], [820, 196, 1.4]], '#fff', 5, 0.6, 1);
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
const GLYPH: Record<string, P2[][]> = { M: [[[0, 60], [4, 0], [22, 34], [40, 0], [46, 60]]], I: [[[22, 0], [20, 60]]], N: [[[0, 60], [2, 0], [36, 60], [38, 0]]], E: [[[34, 2], [2, 0], [0, 60], [36, 58]], [[2, 29], [28, 30]]], O: [[[24, 0], [8, 6], [0, 28], [6, 52], [22, 60], [38, 50], [44, 28], [36, 7], [20, 0]]], 'Í': [[[20, 8], [18, 60]], [[18, -4], [34, -22]]], U: [[[2, 0], [0, 36], [10, 58], [26, 58], [36, 38], [38, 2]]], H: [[[2, 0], [0, 60]], [[36, 2], [38, 60]], [[0, 32], [36, 28]]], A: [[[0, 60], [20, 0], [38, 60]], [[7, 40], [32, 37]]] };
/** Scratched with a key, several times over each line. Signs without strokes of their own (Chinese, Japanese) are written with her pen, just as often. Only for pictures that are part of the page: others do not know the font. */
export function scratched(word: string, down = false, c = '#f1e8ff'): string {
  if ([...word].some((ch) => !GLYPH[ch])) { const l = [...word], k = Math.min(1, 4 / l.length), row = (a: string, dx: number, dy: number, i: number): string => l.map((ch, n) => `<text ${a} transform="translate(${((down ? 23 : 23 + n * 76 * k) + dx + wob(n + i, 4) * 2.4).toFixed(1)} ${((down ? 58 + n * 82 * k : 58) + dy + wob(n + i * 3, 7) * 2.4).toFixed(1)}) rotate(${(wob(n, i + 2) * 3).toFixed(1)}) scale(${k.toFixed(2)})">${ch}</text>`).join(''), pen = (w: number, col: string): string => `fill="${col}" stroke="${col}" stroke-width="${w}"`; return `<g style="font-family:var(--hand)" font-size="78" text-anchor="middle" stroke-linejoin="round"><g opacity=".6">${row(pen(3, INK), 2, 3, 0)}</g>${row(pen(3.4, c), 0, 0, 0) + row(pen(0.6, c), 0, 0, 1) + row(pen(0.6, c), 0, 0, 2)}</g>`; }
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
const lean = (p: readonly P2[]): P2[] => p.map(([x, y]) => [x + y * 0.06, y - x * 0.07]);
/** A phone with feelers and a very full heart. You see its side, because it leans towards you. */
export const drawWrite = (): string => g(feeler(-1, PINK, 2), 'translate(-26 -56) scale(.66) rotate(-16)') + g(feeler(1, PINK, 4), 'translate(20 -62) scale(.66) rotate(12)')
  + g(sh([[-44, 104], [66, 92], [84, 102], [70, 112], [-30, 116]], INK, true, 'opacity=".3"') + lined(lean(slab(-34, -76, 106, 172, 14, 3, 1.5)), '#3a2069', 9, 7, { shade: 10, tone: INK }) + ln([[62, -34, 2], [69, 10, 6], [71, 44, 2]], '#8a6bd6', 2) + lined(lean(slab(-50, -76, 104, 170, 14, 3, 1.5)), '#6b49b4', 9, 3, { shade: 9 }) + ln([[-46, -48, 2], [-40, 20, 5], [-37, 60, 2]], '#c3aef5', 4) + lined([[-36, -48], [38, -54], [46, 66], [-26, 74]], '#ffd9e6', 6, 5, { smooth: false, shade: 9 }) + sh([[-32, -44], [2, -47], [-22, 24], [-28, 24]], '#fff', false, 'opacity=".75"') + dot(10, 82, 5, INK, 2) + g(heart(PINK, 3, 8), 'translate(7 6) scale(.8) rotate(-8)') + ln([[-10, -36, 2], [4, -39, 5], [18, -40, 2]], '#d98aa9', 3), 'rotate(-5)')
  + ln([[84, -34, 3], [104, -48, 9], [122, -64, 2]], PINK, 3) + ln([[92, 2, 3], [114, 2, 9], [134, -4, 2]], PINK, 4) + ln([[88, 40, 3], [104, 48, 8], [120, 58, 2]], PINK, 6) + g(zed(3), 'translate(-116 -66) scale(.6) rotate(-12)') + g(zed(5), 'translate(-106 -4) scale(.42) rotate(-6)');
/** The last bus with the big 9 that goes past Noa's. Somebody inside waves. */
export const drawVisit = (): string => {
  const glass = (x0: number, y0: number, x1: number, y1: number, s: number, lean = 0): string => lined([[x0 + lean, y0], [x1 + lean, y0 - 1], [x1, y1], [x0, y1 + 1]], '#cfe6f2', 6, s, { smooth: false, shade: 5, tone: '#8fa6c4' }) + sh([[x0 + lean + 6, y0 + 5], [x0 + (x1 - x0) * 0.42 + lean, y0 + 5], [x0 + (x1 - x0) * 0.2, y1 - 5], [x0 + 4, y1 - 5]], '#fff', false, 'opacity=".7"');
  const wheel = (x: number, s: number): string => dot(x, 48, 27, INK, s) + dot(x - 1, 51, 20, INK, s + 1) + ln(ring(x, 50, 15, 15, 4, s, 5.2, 2.4), '#6d5f92', s) + dot(x, 50, 7.5, CREAM, s) + dot(x + 2, 52, 3, INK, s);
  return dry([[-120, 72, 10], [0, 76, 16], [136, 70, 8]], INK, 3, 6) + sh([[104, 6], [176, -10], [182, 58], [106, 26]], '#fff1b8', false, 'opacity=".8"') + lined([[-108, 46], [-112, 6], [-104, -44], [-90, -62], [-60, -70], [70, -74], [92, -68], [106, -42], [114, 4], [114, 40], [104, 48], [0, 52], [-96, 52]], WARM, 9, 4, { shade: 17, tone: '#c9793a' })
    + ln([[-92, -58, 2], [0, -64, 6], [80, -62, 2]], '#ffe7ad', 3) + glass(-94, -44, -58, -8, 2, 4) + glass(-46, -46, -14, -8, 3, 2) + glass(56, -48, 86, 4, 6, -2) + sh([[92, -44], [100, -40], [106, -8], [92, -8]], '#cfe6f2', false) + ln([[91, -46, 4], [92, -20, 5], [93, -5, 4]], INK, 2)
    + ln([[-104, 12, 3], [0, 17, 6], [52, 14, 4]], INK, 5) + ln([[-100, 22, 2], [-20, 27, 5], [40, 24, 2]], '#fff1c9', 6) + lined(blobPts(106, 16, 8, 3) as P2[], '#fff6d6', 5, 3, { smooth: false }) + ln([[72, -26, 3], [76, -22, 5], [77, -16, 2]], INK, 4) + ln([[54, 42, 4], [84, 41, 6], [112, 38, 4]], INK, 8)
    + ln([[32, -48, 6], [14, -45, 9], [10, -26, 9], [26, -19, 8], [34, -36, 8], [33, -10, 9], [22, 8, 5]], LIP, 3) + wheel(-60, 3) + wheel(62, 5) + ln([[-140, -26, 1], [-126, -27, 6], [-116, -25, 2]], INK) + ln([[-150, 2, 1], [-132, 1, 6], [-120, 3, 2]], INK, 2) + ln([[-138, 30, 1], [-126, 29, 5], [-118, 31, 2]], INK, 3) + g(drawHead(), 'translate(-74 -34) rotate(-12) scale(.52)');
};
/** A hand out of the window of the bus, with a striped sleeve. */
const drawHead = (): string => lined([[-40, 44], [-34, 10], [-52, -26], [-34, -30], [-20, 2], [-16, -48], [2, -50], [4, -4], [16, -46], [32, -42], [22, 2], [44, -22], [56, -10], [30, 30], [22, 46]], '#f2c6a0', 10, 4, { shade: 12, tone: '#b97f86' }) + lined([[-48, 40], [28, 38], [34, 74], [-46, 78]], '#e8537f', 10, 6, { smooth: false }) + ln([[-44, 54, 5], [-8, 58, 8], [28, 52, 5]], CREAM, 2);
/** A bulb with a very good idea. */
export const drawFix = (): string => [[-88, -6, -62, -2], [-74, -58, -52, -42], [-18, -92, -14, -66], [46, -84, 34, -60], [88, -36, 62, -26], [94, 22, 66, 16]].map(([a, b, c, d], i) => ln([[a, b, 2], [(a + c) / 2, (b + d) / 2, 10], [c, d, 3]], i % 2 ? PINK : '#f0a53c', i)).join('')
  + g(lined([[-20, 34], [-22, 14], [-46, -14], [-40, -46], [0, -62], [40, -46], [46, -14], [22, 14], [21, 34]], WARM, 9, 5, { shade: 20, tone: '#d98436' }) + sh([[-20, -10], [-18, -34], [6, -44], [26, -28], [22, -4], [8, 14], [-8, 14]], '#fff0b4') + ln([[-10, 32, 3], [-14, -14, 4], [-9, -22, 4], [-3, -10, 4], [1, -24, 4], [6, -10, 4], [13, -20, 4], [10, 32, 3]], '#c8621c', 2, 0.4, 3) + ln([[-35, -14, 2], [-32, -36, 8], [-18, -49, 2]], '#fff') + dot(-30, -4, 3.4, '#fff', 2)
    + lined([[-24, 32], [25, 30], [23, 72], [12, 82], [-10, 83], [-20, 74]], '#6a5a8f', 8, 4, { smooth: false, shade: 12 }) + ln([[-26, 44, 4], [0, 48, 8], [26, 42, 5]]) + ln([[-24, 58, 4], [0, 62, 8], [25, 56, 5]]) + ln([[-18, 72, 3], [0, 75, 7], [21, 70, 4]]) + ln([[-17, 38, 1.5], [-6, 41, 3.4], [2, 41, 1.5]], '#c9bbe8', 3) + ln([[-16, 52, 1.5], [-6, 55, 3.4], [2, 55, 1.5]], '#c9bbe8', 4), 'rotate(9)');
/** For Insomnia: a moon with a sleeping cap. */
export const drawSleep = (): string => lined([[20, -86], [-44, -62], [-74, -4], [-50, 60], [18, 86], [66, 64], [18, 50], [-8, 8], [4, -44]], '#fff0b8', 9, 4) + ln([[-44, 4, 3], [-32, 11, 7], [-20, 4, 3]]) + ln([[-26, 34, 3], [-16, 38, 5], [-8, 33, 2]], LIP) + lined([[-58, -40], [-20, -92], [44, -98], [84, -60], [34, -66], [12, -74]], PINK, 8, 6) + dot(86, -56, 12, CREAM, 3) + ln(ring(86, -56, 12, 12, 5, 3, 6.6)) + g(zed(3), 'translate(56 -20) scale(.7)') + g(zed(5), 'translate(92 24) scale(.46)');

/** One of your three pockets, sewn on by hand. With something in it only its rim is in front. 90 x 100. */
export const pocket = (i: number, full: boolean): string => { const y = full ? 66 : 40; return lined([[9, y], [46, y + 3], [82, y - 1], [80, 78], [68, 92], [45, 98], [21, 92], [10, 78]], '#5a3a9c', 6, i + 3, { smooth: false, shade: full ? 7 : 12, tone: '#2c1856' }) + ln([[15, y + 11, 2], [46, y + 14, 4], [76, y + 10, 2]], '#8f74d1', i) + (full ? '' : [0, 1, 2, 3, 4, 5, 6].map((j) => { const a = 3.3 - j * 0.55; return ln([[45 + Math.cos(a) * 27, 66 + Math.sin(a) * 23, 1.4], [45 + Math.cos(a - 0.26) * 27, 66 + Math.sin(a - 0.26) * 23, 3.4]], '#c3aef5', j + i, 0.5, 2); }).join('')); };
/** Somebody put a cup on the bus paper. */
export const coffee = (): string => path(pen(ring(766, 240, 74, 72, 13, 3, 6.9, 0.4), 4, 1.6), '#c98f3a', 'opacity=".3"') + path(pen(ring(770, 238, 64, 63, 4, 5, 5.2, 1.4), 6, 1.2), '#c98f3a', 'opacity=".26"') + dot(674, 266, 7, '#dcae62', 2) + dot(688, 250, 4, '#dcae62', 3);
/** Holes of a ring binder down the left side. Two are torn open. */
export const holes = (): string => [62, 128, 196].map((y, i) => dot(24, y, 9, '#1a1033', i) + ln(ring(24, y, 10, 10, 3, i + 2, 6.4), INK, i) + (i === 1 ? ln([[14, y - 4, 2], [2, y - 9, 5], [-6, y - 6, 3]], '#1a1033', 2) : '')).join('');
