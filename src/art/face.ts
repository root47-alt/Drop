import type { Eyes, MouthShape } from '../content/types.ts';
import { INK, curve, mixPts, shape, stroke, type P2, type P3 } from './brush.ts';
const ink = stroke;

/**
 * Lumi's face, drawn as ink on canvas in the units of the master drawing (1152 x 896).
 * Each expression is the same number of hand-placed points, so any two of them can melt into each other.
 * Her eyes are ink. Her mouth is the only line on her face that is lipstick: a clue in plain sight.
 */
export const LIP = '#d9155a';
const SKIN_SHADE = '#cbbfd9', WHITE = '#fffdf9', IRIS = '#ff5cad', IRIS_DARK = '#d61f7c', INSIDE = '#4a0a2a';

/** Points are for the eye on the left of the picture, measured from its centre. x grows toward the nose. */
export interface EyeShape { up: P3[]; lo: P2[]; brow: P3[]; /** x, y, radius of the iris */ iris: [number, number, number]; /** white sparkle 0..1 */ hi: number; /** smile line under the eye */ bag: number }
const E = (up: P3[], lo: P2[], brow: P3[], iris: [number, number, number], hi: number, bag = 0): EyeShape => ({ up, lo, brow, iris, hi, bag });

export const EYES: Record<Exclude<Eyes, 'away'> | 'laugh' | 'half' | 'fluster', EyeShape> = {
  calm: E([[-55, -13, 2], [-42, -21, 7], [-23, -28, 11], [1, -29, 12], [21, -22, 10], [35, -9, 7], [45, 7, 1]], [[-46, -12], [-41, 8], [-24, 23], [4, 27], [28, 19], [42, 5]], [[-44, -46, 1], [-20, -55, 4], [8, -54, 4], [30, -44, 1]], [-1, -1, 25], 0.8),
  happy: E([[-55, -10, 2], [-42, -22, 7], [-23, -31, 11], [1, -33, 12], [21, -26, 10], [35, -12, 7], [45, 4, 1]], [[-46, -10], [-40, 7], [-24, 17], [4, 19], [28, 14], [42, 2]], [[-46, -52, 1], [-22, -63, 4], [8, -62, 4], [32, -50, 1]], [-1, -4, 27], 1, 1),
  wide: E([[-52, -15, 2], [-43, -31, 7], [-24, -44, 10], [0, -47, 11], [22, -40, 9], [36, -23, 6], [44, -2, 1]], [[-46, -13], [-41, 11], [-24, 28], [2, 32], [27, 25], [41, 5]], [[-42, -66, 1], [-20, -76, 4], [8, -76, 4], [30, -66, 1]], [-1, -6, 19], 0.55),
  sly: E([[-60, -27, 3], [-43, -26, 9], [-25, -22, 13], [-6, -15, 14], [12, -5, 12], [28, 5, 8], [48, 15, 1]], [[-47, -20], [-43, 3], [-27, 21], [-1, 27], [22, 24], [38, 16]], [[-46, -44, 1], [-22, -42, 5], [8, -30, 5], [36, -14, 1]], [2, 0, 26], 0, 0.6),
  half: E([[-57, -8, 3], [-43, -11, 9], [-25, -13, 13], [-1, -12, 14], [20, -8, 12], [34, -1, 8], [46, 9, 1]], [[-46, -6], [-41, 9], [-24, 22], [4, 25], [28, 19], [42, 8]], [[-44, -38, 1], [-20, -43, 4], [8, -40, 4], [30, -32, 1]], [0, 2, 25], 0.3, 0.7),
  sad: E([[-53, 3, 2], [-42, -8, 6], [-24, -20, 10], [-1, -28, 11], [20, -28, 9], [35, -19, 6], [44, -5, 1]], [[-46, 1], [-37, 15], [-20, 24], [4, 26], [28, 18], [41, -2]], [[-48, -34, 1], [-24, -44, 4], [6, -56, 4], [30, -66, 1]], [0, 1, 24], 0.9),
  closed: E([[-54, 0, 2], [-42, 11, 6], [-24, 19, 9], [0, 22, 10], [20, 19, 8], [34, 11, 5], [44, 1, 1]], [[-46, 8], [-40, 13], [-24, 20], [2, 23], [22, 20], [36, 11]], [[-44, -36, 1], [-20, -44, 4], [8, -43, 4], [30, -34, 1]], [0, 4, 24], 0),
  laugh: E([[-52, 12, 2], [-42, -1, 7], [-24, -13, 11], [0, -17, 12], [20, -12, 10], [34, 0, 7], [45, 13, 1]], [[-44, 4], [-39, -1], [-24, -11], [0, -15], [20, -10], [36, 3]], [[-46, -50, 1], [-22, -61, 4], [8, -60, 4], [32, -48, 1]], [0, 0, 22], 0, 1),
  cross: E([[-58, -28, 3], [-43, -27, 9], [-25, -20, 14], [-5, -10, 15], [14, 1, 13], [30, 10, 9], [47, 16, 1]], [[-47, -21], [-43, 0], [-28, 17], [-2, 22], [20, 20], [38, 15]], [[-50, -48, 2], [-24, -42, 7], [8, -26, 7], [38, -6, 2]], [3, 2, 21], 0),
  fluster: E([[-53, -8, 2], [-43, -24, 7], [-24, -36, 11], [0, -39, 11], [21, -32, 9], [35, -16, 6], [44, 1, 1]], [[-46, -8], [-38, 12], [-22, 25], [4, 28], [28, 20], [42, 2]], [[-48, -46, 1], [-24, -56, 4], [6, -66, 4], [30, -72, 1]], [-1, -3, 17], 1),
};
export type EyeName = keyof typeof EYES;
export const mixEye = (a: EyeShape, b: EyeShape, t: number): EyeShape => t <= 0 ? a : t >= 1 ? b : ({
  up: mixPts(a.up, b.up, t), lo: mixPts(a.lo, b.lo, t), brow: mixPts(a.brow, b.brow, t), iris: a.iris.map((v, i) => v + (b.iris[i] - v) * t) as EyeShape['iris'], hi: a.hi + (b.hi - a.hi) * t, bag: a.bag + (b.bag - a.bag) * t,
});

export interface FaceLook {
  eyes: EyeShape;
  /** 0 open, 1 shut. */
  blink: number;
  /** Where she looks, -1..1. */
  gx: number; gy: number;
  /** Iris size factor: 1.25 when something has caught her eye. */
  pupil: number;
  /** 0..1, ink hatching on the cheeks. */
  blush: number;
  /** 0..1, tears along the lower lid. */
  wet: number;
  /** Only the eyes shine, for the dark. 0..1 */
  glow: number;
  /** Changes a few times a second so that the lines breathe. */
  seed: number;
}
/** Centres of the eyes in the master drawing. The head is tilted a little, so the two are not twins. */
export const EYE_AT = [{ x: 492, y: 385, s: 1, r: 0.0 }, { x: 629, y: 379, s: 0.94, r: -0.03 }] as const;

function eye(c: CanvasRenderingContext2D, k: 0 | 1, f: FaceLook): void {
  const at = EYE_AT[k], e = f.eyes, dir = k ? -1 : 1; const b = Math.min(1, f.blink);
  c.save(); c.translate(at.x, at.y); c.rotate(at.r); c.scale(at.s * dir, at.s);
  // Blinking pulls the upper lid down onto the lower one.
  const lo = curve(e.lo, 6); const low = (x: number): number => { let y = lo[0][1]; for (let i = 1; i < lo.length; i++) if (lo[i][0] >= x) { const a = lo[i - 1], d = lo[i]; y = a[1] + (d[1] - a[1]) * ((x - a[0]) / (d[0] - a[0] || 1)); return y; } return lo[lo.length - 1][1]; };
  const up = b <= 0 ? e.up : e.up.map(([x, y, w], i) => { const mid = i > 0 && i < e.up.length - 1; return [x, y + (Math.max(y, low(x) - (mid ? 0 : 3)) - y) * b, w * (1 - 0.15 * b)] as P3; });
  const U = curve(up, 8); const open = [...U.map((p) => [p[0], p[1]] as P2), ...[...lo].reverse().map((p) => [p[0], p[1]] as P2)];
  const area = U.reduce((s, p) => s + Math.max(0, low(p[0]) - p[1]), 0) / U.length;
  if (area > 2.2) {
    c.save(); c.beginPath(); open.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = f.glow > 0.5 ? '#1a0a1f' : WHITE; c.fill(); c.clip();
    // dark wine-red corner, as in the master drawing
    shape(c, [[-52, -26], [-38, -26], [-40, -4], [-34, 12], [-46, 10]], '#6b1238', false);
    const r = e.iris[2] * f.pupil, x = e.iris[0] + f.gx * dir * 15, y = e.iris[1] + f.gy * 10;
    c.save(); c.translate(x, y); c.rotate(-0.12); c.scale(0.98, 1.08);
    c.beginPath(); c.arc(0, 0, r + 2.2, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(0, 0, r - 1.6, 0, 7); c.fillStyle = IRIS; c.fill();
    c.save(); c.clip(); c.beginPath(); c.arc(-r * 0.18, -r * 0.62, r * 1.12, 0, 7); c.arc(0, 0, r * 3, 0, 7, true); c.globalAlpha = 0.55; c.fillStyle = IRIS_DARK; c.fill('evenodd'); c.restore();
    // rings: one loose spiral, drawn like a thumbprint
    const sp: P3[] = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = 0.7 + t * 9.6; const q = r * (0.12 + 0.62 * t); sp.push([Math.cos(a) * q, Math.sin(a) * q * 0.98, 1.1 + 1.7 * Math.sin(Math.min(1, t * 1.1) * 3.1)]); }
    stroke(c, sp, INK, 0.3, f.seed); c.beginPath(); c.arc(0, 0, r * 0.15, 0, 7); c.fillStyle = INK; c.fill();
    c.restore();
    // shadow of the lashes on the eye
    const sh = U.map((p) => [p[0], p[1] + 9] as P2); c.globalAlpha = 0.5; c.beginPath(); U.forEach((p, i) => (i ? c.lineTo(p[0], p[1] - 4) : c.moveTo(p[0], p[1] - 4))); [...sh].reverse().forEach((p) => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = SKIN_SHADE; c.globalCompositeOperation = 'multiply'; c.fill(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    if (e.hi > 0.02) { const h = e.hi; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x * 1 - r * 0.38 * dir, y - r * 0.42, r * 0.3 * h, r * 0.38 * h, 0.5 * dir, 0, 7); c.fill(); c.beginPath(); c.arc(x + r * 0.42 * dir, y + r * 0.46, r * 0.14 * h, 0, 7); c.fill(); }
    if (f.wet > 0) { c.globalAlpha = f.wet; const wl = lo.map((p) => [p[0], p[1] - 5 - 2 * Math.sin(p[0] * 0.3 + f.seed)] as P2); c.beginPath(); lo.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); [...wl].reverse().forEach((p) => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = '#d9f1ff'; c.fill(); c.globalAlpha = 1; }
    c.restore();
    // lower lid: only the outer part is inked, with three small lashes
    const l = lo.slice(3, Math.round(lo.length * 0.86)); stroke(c, l.map((p, i) => [p[0], p[1], 0.7 + 1.6 * Math.sin((i / l.length) * 3.14)] as P3), '#2b0b24', 0.3, f.seed + 3);
    for (const [i, d] of [[6, 6], [9, 5], [12, 4]]) { const p = lo[i]; if (p) stroke(c, [[p[0], p[1], 2.4], [p[0] - 3, p[1] + d, 0.4]], '#2b0b24', 0.2, f.seed); }
  }
  // upper lashes: one fat brush stroke, a wing at the outer end and two flicks
  stroke(c, up, INK, 0.5, f.seed + k); const o = up[1], q = up[2];
  const shut = area > 2.2 ? 0 : up[3][1] > up[1][1] ? 1 : 0, fy = 1 - 1.9 * shut;
  shape(c, [[o[0] + 6, o[1] - 3 * fy], [up[0][0] - 7, up[0][1] - 7 * fy], [o[0] + 2, o[1] + 4 * fy]], INK, false); shape(c, [[q[0] + 6, q[1] - 4 * fy], [q[0] - 9, q[1] - 15 * fy], [q[0] - 7, q[1] - 1 * fy]], INK, false);
  // fold above the lid
  if (b < 0.6) stroke(c, up.slice(2, 6).map(([x, y], i) => [x + 2, y - 11 - (i === 1 || i === 2 ? 2 : 0), [0.5, 1.5, 1.4, 0.4][i]] as P3), '#5a1c33', 0.3, f.seed);
  if (e.bag > 0.05) { c.globalAlpha = e.bag; stroke(c, [[-26, low(-26) + 9, 0.4], [-4, low(-4) + 9, 1.6], [16, low(16) + 8, 0.4]], '#5a1c33', 0.3, f.seed); c.globalAlpha = 1; }
  stroke(c, e.brow.map(([x, y, w]) => [x, y + b * 3, w] as P3), INK, 0.4, f.seed + 9);
  c.restore();
}

export function drawEyes(c: CanvasRenderingContext2D, f: FaceLook): void {
  if (f.blush > 0.02) { c.save(); c.globalAlpha = Math.min(1, f.blush); for (const [x, y] of [[474, 428], [636, 420]]) { c.fillStyle = 'rgba(255,92,150,.28)'; c.beginPath(); c.ellipse(x, y, 27, 11, -0.05, 0, 7); c.fill(); for (let i = 0; i < 5; i++) { const a = x - 19 + i * 9; stroke(c, [[a + 5, y - 8, 0.6], [a, y + 1, 2.2], [a - 4, y + 9, 0.6]], '#ff3d7f', 0.3, i + f.seed); } } c.restore(); }
  eye(c, 0, f); eye(c, 1, f);
  // the mole
  c.beginPath(); c.ellipse(619, 422, 1.9, 2.1, 0, 0, 7); c.fillStyle = INK; c.fill();
  stroke(c, [[562, 427, 0.6], [564.5, 432, 1.6], [562, 435, 0.5]], INK, 0.2, 1);
}

/** Player-drawn mouths and painted ones share this format: strokes of (x, y, width) in face units around (566, 456). */
export type Strokes = readonly (readonly P3[])[];
const FANG = (x: number, y: number, h = 10, w = 9): P2[] => [[x - w / 2, y - 1], [x + 0.5, y + h], [x + w / 2, y - 3]];

function fang(c: CanvasRenderingContext2D, x: number, y: number, h = 10, seed = 1): void { shape(c, FANG(x, y, h), WHITE, false); stroke(c, [[x - 4.5, y - 1, 2.2], [x + 0.5, y + h, 1.6], [x + 4.5, y - 3, 2.2]], LIP, 0.3, seed); }
/** Open mouths: outline, dark inside, teeth, tongue. `up` and `low` run left to right. */
function open(c: CanvasRenderingContext2D, up: P2[], low: P2[], teeth: number, tongue: number, seed: number, fangs: P2[] = []): void {
  const U = curve(up, 8) as unknown as P2[], L = curve(low, 8) as unknown as P2[]; const poly = [...U, ...[...L].reverse()];
  c.save(); c.beginPath(); poly.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = INSIDE; c.fill(); c.clip();
  if (tongue) { const b = L[L.length >> 1]; c.beginPath(); c.ellipse(b[0] + 1, b[1] + 3, 17 * tongue, 12 * tongue, 0, 0, 7); c.fillStyle = '#ff6f9f'; c.fill(); }
  if (teeth) { c.beginPath(); U.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); [...U].reverse().forEach((p) => c.lineTo(p[0], p[1] + teeth)); c.closePath(); c.fillStyle = WHITE; c.fill(); }
  for (const [x, y] of fangs) shape(c, FANG(x, y, 11, 10), WHITE, false);
  c.restore(); const w = (n: number, i: number, a: number, m: number) => a + m * Math.sin((i / (n - 1)) * Math.PI);
  stroke(c, up.map((p, i) => [p[0], p[1], w(up.length, i, 2, 2)] as P3), LIP, 0.4, seed); stroke(c, low.map((p, i) => [p[0], p[1], w(low.length, i, 2, 2.6)] as P3), LIP, 0.4, seed + 1);
}

export interface MouthLook { shape: MouthShape; /** 0..1: opens and closes while she talks. */ talk: number; /** Drawn by the player: replaces every closed shape. */ drawn?: Strokes | null; /** 0..1, wiped off to the side. */ smear?: number; alpha?: number; seed: number; color?: string }
/** Squash used when the shape changes, around the middle of the mouth. */
export function drawMouth(c: CanvasRenderingContext2D, m: MouthLook, sx = 1, sy = 1): void {
  if (m.shape === 'none' || m.alpha === 0) return; const s = m.seed; c.save(); c.globalAlpha = m.alpha ?? 1; c.translate(566, 456); c.scale(sx, sy); c.translate(-566, -456);
  if (m.smear) { c.globalAlpha *= 1 - 0.35 * m.smear; for (let i = 0; i < 6; i++) ink(c, [[548 + i * 4, 452 + i * 1.6, 5], [585 + i * 9, 449 - i * 2.4, 7], [606 + 30 * m.smear + i * 5, 440 - i * 3.4, 1]], i % 2 ? 'rgba(217,21,90,.38)' : 'rgba(255,92,150,.3)', 0.9, s + i); }
  const t = m.talk; const stroke = (k: CanvasRenderingContext2D, p: readonly P3[], col = LIP, r = 0.35, z = 1): void => ink(k, p.map(([x, y, w]) => [x, y, w * 1.35] as P3), col, r, z);
  if (m.drawn?.length) { c.translate(0, t * 2); c.scale(1, 1); for (const [i, k] of m.drawn.entries()) stroke(c, k.map(([x, y, w]) => [x, y + (y > 456 ? t * 6 : -t * 2), w] as P3), m.color ?? LIP, 0.4, s + i); c.restore(); return; }
  switch (m.shape) {
    case 'smile': if (t > 0.35) open(c, [[545, 449], [566, 454], [589, 447]], [[545, 449], [566, 461 + 9 * t], [589, 447]], 3, 0.7, s, [[581, 450]]); else { stroke(c, [[533, 445, 3.6], [541, 453, 3.4], [554, 458, 1]], LIP, 0.4, s); stroke(c, [[560, 460, 1.2], [576, 459, 3], [592, 452, 3.6], [604, 440, 1.4]], LIP, 0.4, s + 1); fang(c, 590, 454, 9, s); } break;
    case 'smirk': stroke(c, [[541, 457, 1.4], [558, 460, 3], [578, 456, 4], [596, 446, 3.6], [606, 435, 1.2]], LIP, 0.4, s); stroke(c, [[602, 432, 1], [607, 436, 2], [609, 442, 0.8]], LIP, 0.3, s); fang(c, 588, 452, 10 + t * 3, s); break;
    case 'grin': open(c, [[529, 443], [546, 449], [566, 451], [588, 447], [606, 438]], [[529, 443], [543, 462], [566, 471 + 5 * t], [592, 461], [606, 438]], 12, t > 0.2 ? 0.8 : 0, s, [[546, 459], [589, 456]]); for (const [x, y] of [[556, 450], [566, 451], [577, 449.5]]) stroke(c, [[x, y + 1, 0.5], [x + 0.4, y + 10, 1.1]], '#c9a9bd', 0.2, s); break;
    case 'laugh': open(c, [[532, 442], [549, 445], [566, 446], [586, 443], [603, 437]], [[532, 442], [540, 466], [567, 482 + 5 * t], [594, 464], [603, 437]], 5, 1, s, [[546, 449], [591, 446]]); break;
    case 'open': { const r = 9 + 4 * t, h = 9 + 5 * t; const a = (k: number): P2 => [566 + Math.cos(k) * r, 458 + Math.sin(k) * h]; open(c, [a(3.14), a(3.9), a(4.71), a(5.5), a(6.28)], [a(3.14), a(2.36), a(1.57), a(0.78), a(0)], 0, 0.5, s); break; }
    case 'pout': if (t > 0.4) open(c, [[553, 458], [566, 452], [579, 457]], [[553, 458], [566, 460 + 4 * t], [579, 457]], 0, 0.3, s); else stroke(c, [[551, 463, 1.6], [558, 456, 3.6], [567, 454, 4], [576, 456, 3.6], [583, 462, 1.6]], LIP, 0.4, s); stroke(c, [[560, 470, 0.6], [567, 471, 1.8], [574, 469.5, 0.6]], LIP, 0.3, s); break;
    case 'flat': if (t > 0.4) open(c, [[552, 456], [566, 455], [580, 455]], [[552, 456], [566, 458 + 5 * t], [580, 455]], 0, 0, s); else stroke(c, [[548, 457, 1.4], [560, 456.5, 3.4], [574, 456, 3.4], [586, 455, 1.4]], LIP, 0.4, s); break;
    case 'wobble': stroke(c, [[543, 457, 1.4], [550, 452, 3], [557, 459, 3.2], [565, 451, 3.4], [573, 459, 3.2], [581, 451, 3], [589, 456, 1.4]], LIP, 0.4, s); if (t > 0.4) open(c, [[558, 457], [566, 455], [574, 457]], [[558, 457], [566, 461 + 3 * t], [574, 457]], 0, 0, s); break;
  }
  c.restore();
}
/** Bounds in face units that the face texture covers. */
export const FACE_BOX = { x: 416, y: 296, w: 296, h: 200 };
