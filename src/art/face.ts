import type { Eyes, MouthShape } from '../content/types.ts';
import { INK, curve, shape, stroke, type P2, type P3 } from './brush.ts';
import { CORNER_INK, EYE_INK, MOUTH_INK, RING_INK, type InkEye } from './faceink.ts';

/**
 * Lumi's face in the units of the master drawing (1152 x 896). Lids, lashes, rings and mouths are the real ink of her
 * paintings, traced into shapes (faceink.ts), so that a hand-made line can still blink, look around and talk.
 * Her eyes are ink. Her mouth is the only line on her face that is lipstick: a clue in plain sight.
 */
export const LIP = '#a30d3e';
const WINE = '#5e0d24', WHITE = '#ffffff', COOL = '#d5cdec', IRIS = '#ff5cb0', IRIS_LOW = '#ff83c6', INSIDE = '#26040f', TONGUE = '#f2587f', HATCH = '#ef3f6b';

export type EyeName = Exclude<Eyes, 'away'> | 'laugh' | 'half' | 'fluster';
/** What is not in the paintings' ink: brows (over her hair) and how the eye behaves. Brow points belong to her right eye, measured from its middle; x grows toward the nose. */
interface Mood { ink: string; brow: P3[]; /** iris size */ iris?: number; /** white sparkle 0..1 */ hi?: number }
export const MOODS: Record<EyeName, Mood> = {
  calm: { ink: 'calm', brow: [[-28, -50, 0.5], [-8, -53, 3.2], [14, -49, 2.6], [36, -40, 0.4]] },
  happy: { ink: 'wide', brow: [[-38, -62, 0.6], [-16, -75, 3], [9, -75, 2.4], [32, -64, 0.4]], hi: 1, iris: 1.1 },
  wide: { ink: 'wide', brow: [[-34, -66, 0.6], [-14, -74, 3], [10, -73, 2.4], [32, -63, 0.4]], iris: 0.86 },
  sly: { ink: 'sly', brow: [[-38, -50, 0.6], [-14, -52, 3.6], [12, -43, 3], [36, -29, 0.4]] },
  half: { ink: 'half', brow: [[-36, -45, 0.6], [-14, -52, 3], [10, -51, 2.4], [32, -44, 0.4]] },
  sad: { ink: 'sad', brow: [[-40, -40, 0.6], [-18, -51, 3], [8, -62, 3], [28, -70, 0.4]], hi: 1 },
  closed: { ink: 'closed', brow: [[-34, -44, 0.6], [-14, -51, 3], [10, -49, 2.4], [32, -39, 0.4]] },
  laugh: { ink: 'laugh', brow: [[-36, -56, 0.6], [-14, -65, 3], [10, -63, 2.4], [32, -51, 0.4]] },
  cross: { ink: 'cross', brow: [[-42, -50, 0.8], [-18, -46, 4.2], [12, -34, 4], [36, -18, 0.6]] },
  fluster: { ink: 'fluster', brow: [[-42, -50, 0.6], [-20, -61, 3], [8, -70, 3], [30, -76, 0.4]], iris: 0.8 },
};

export interface FaceLook {
  eyes: EyeName;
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
/** Middles of the eyes in the master drawing. The head is tilted a little, so the two are not twins. */
export const EYE_AT = [{ x: 492, y: 385 }, { x: 631, y: 379 }] as const;

type Fill = (x: number, y: number) => P2;
/** One shape out of the ink book, bent by `at`, with a slow tremble so that the line stays alive. */
function ink(c: CanvasRenderingContext2D, list: readonly number[][], color: string, seed: number, at?: Fill): void {
  c.fillStyle = color; c.beginPath();
  for (const s of list) { for (let i = 0; i < s.length; i += 2) { let x = s[i] / 10, y = s[i + 1] / 10; const dx = 0.32 * Math.sin(y * 0.23 + seed * 2.4), dy = 0.32 * Math.sin(x * 0.19 + seed * 1.7); if (at) [x, y] = at(x, y); if (i) c.lineTo(x + dx, y + dy); else c.moveTo(x + dx, y + dy); } c.closePath(); }
  c.fill('evenodd');
}

/** The same with a little more weight, for thin lines that must hold at a distance. */
function bold(c: CanvasRenderingContext2D, list: readonly number[][], color: string, seed: number, w = 0.7, at?: Fill): void { ink(c, list, color, seed, at); c.strokeStyle = color; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); }

/** Upper and lower edge of the open eye for every whole x. */
interface Lids { x0: number; x1: number; up: number[]; lo: number[] }
const lidsOf = new Map<InkEye, Lids>();
function lids(e: InkEye): Lids {
  const old = lidsOf.get(e); if (old) return old; const o = e.open!, n = o.length / 2, xs = o.filter((_, i) => i % 2 === 0).map((v) => v / 10); const x0 = Math.ceil(Math.min(...xs)), x1 = Math.floor(Math.max(...xs)), up: number[] = [], lo: number[] = [];
  for (let x = x0; x <= x1; x++) { let a = 1e9, b = -1e9; for (let i = 0; i < n; i++) { const j = (i + 1) % n, ax = o[i * 2] / 10, ay = o[i * 2 + 1] / 10, bx = o[j * 2] / 10, by = o[j * 2 + 1] / 10; if ((ax <= x && bx >= x) || (bx <= x && ax >= x)) { const y = ax === bx ? ay : ay + ((by - ay) * (x - ax)) / (bx - ax); a = Math.min(a, y); b = Math.max(b, y); } } up.push(a); lo.push(b); }
  const r = { x0, x1, up, lo }; lidsOf.set(e, r); return r;
}
const edge = (l: Lids, side: number[], x: number): number => { const t = Math.max(0, Math.min(side.length - 1, x - l.x0)), i = Math.floor(t); return side[i] + ((side[Math.min(side.length - 1, i + 1)]) - side[i]) * (t - i); };

function iris(c: CanvasRenderingContext2D, k: 0 | 1, x: number, y: number, rx: number, ry: number, turn: number, f: FaceLook): void {
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(rx, ry);
  // A hand never closes a circle evenly: the outline is thick on one side and thin on the other.
  const ring = (r: number, w: number): void => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, q = r * (1 + 0.016 * Math.sin(a * 2 + 1 + f.seed) + 0.012 * Math.sin(a * 3 + 2)) + w * Math.cos(a - 2.2); if (i) c.lineTo(Math.cos(a) * q, Math.sin(a) * q); else c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
  ring(1.03, 0.025); c.fillStyle = INK; c.fill(); ring(0.885, -0.015); c.fillStyle = IRIS; c.fill(); c.clip();
  c.beginPath(); c.arc(-0.1, -0.5, 1.12, 0, 7); c.arc(0, 0, 3, 0, 7, true); c.fillStyle = IRIS_LOW; c.fill('evenodd');
  c.fillStyle = INK; c.beginPath(); for (const s of RING_INK[k]) { for (let i = 0; i < s.length; i += 2) { const u = s[i] / 1000, v = s[i + 1] / 1000; if (i) c.lineTo(u, v); else c.moveTo(u, v); } c.closePath(); } c.fill('evenodd');
  c.restore();
}

function eye(c: CanvasRenderingContext2D, k: 0 | 1, f: FaceLook): void {
  const mood = MOODS[f.eyes], e = (EYE_INK[mood.ink] ?? EYE_INK.calm)[k], b = f.eyes === 'closed' && !EYE_INK.closed ? 1 : Math.min(1, Math.max(0, f.blink)), seed = f.seed; let at: Fill | undefined; // until closed eyes are painted they are a blink that stays shut
  if (e.open && e.iris) {
    const L = lids(e); const wide = L.x1 - L.x0, near = k ? L.x0 + wide * 0.13 : L.x1 - wide * 0.13; at = b > 0.004 ? (x, y) => { if (k ? x < near : x > near) return [x, y + (edge(L, L.lo, near) - edge(L, L.up, near)) * b * (1 - 0.35 * b * Math.min(1, Math.abs(x - near) / 14))]; const u = edge(L, L.up, x), l = edge(L, L.lo, x); return [x, y <= u ? y + (l - u) * b : y < l ? l - (l - y) * (1 - b) : y]; } : undefined;
    if (b < 0.94) {
      const o = e.open; c.save(); c.beginPath(); for (let i = 0; i < o.length; i += 2) { const x = o[i] / 10, y = o[i + 1] / 10, under = y - edge(L, L.up, x) < edge(L, L.lo, x) - y ? 1.6 : 0, p: P2 = at ? at(x, y) : [x, y]; if (i) c.lineTo(p[0], p[1] - under); else c.moveTo(p[0], p[1] - under); } c.closePath(); c.fillStyle = f.glow > 0.5 ? '#1a0a1f' : WHITE; c.fill(); c.clip();
      const [ix, iy, rx, ry, turn = 0] = e.iris, z = f.pupil * (mood.iris ?? 1), gx = f.gx * 11, gy = f.gy * 7;
      if (k === 1 && mood.ink === 'calm' && f.glow < 0.5) ink(c, CORNER_INK, '#6b0a1c', seed);
      iris(c, k, ix + gx, iy + gy, rx * z, ry * z, (turn * Math.PI) / 180, f);
      // the flat shadow the lid throws on the eye
      c.beginPath(); for (let x = L.x0; x <= L.x1; x += 3) { const u = edge(L, L.up, x), l = edge(L, L.lo, x), y = u + (l - u) * b; if (x === L.x0) c.moveTo(x, y - 3); else c.lineTo(x, y - 3); } for (let x = L.x1; x >= L.x0; x -= 3) { const u = edge(L, L.up, x), l = edge(L, L.lo, x), t = (x - L.x0) / (L.x1 - L.x0); c.lineTo(x, u + (l - u) * b + 8.5 * Math.sin(Math.PI * (k ? 0.96 - 0.9 * t : 0.06 + 0.9 * t) ** 0.8 * 1) + Math.sin(x * 0.4) * 0.6); } c.closePath(); c.globalCompositeOperation = 'multiply'; c.fillStyle = COOL; c.fill(); c.globalCompositeOperation = 'source-over';
      const hi = mood.hi ?? 0; if (hi) { c.fillStyle = '#fff'; shape(c, [[ix + gx - 13, iy + gy - 9], [ix + gx - 8, iy + gy - 15], [ix + gx - 2, iy + gy - 12], [ix + gx - 5, iy + gy - 4], [ix + gx - 11, iy + gy - 3]], '#fff'); shape(c, [[ix + gx + 8, iy + gy + 9], [ix + gx + 12, iy + gy + 6], [ix + gx + 13, iy + gy + 10], [ix + gx + 9.5, iy + gy + 13]], '#fff'); }
      if (f.wet > 0.02) { c.globalAlpha = f.wet * (1 - 0.65 * f.glow); c.beginPath(); for (let x = L.x0; x <= L.x1; x += 2) { const y = edge(L, L.lo, x); if (x === L.x0) c.moveTo(x, y + 2); else c.lineTo(x, y + 2); } for (let x = L.x1; x >= L.x0; x -= 2) c.lineTo(x, edge(L, L.lo, x) - 5.5 - 1.8 * Math.sin(x * 0.34 + seed)); c.closePath(); c.fillStyle = '#d3efff'; c.fill(); c.globalAlpha = 1; }
      c.restore();
    }
  }
  if (b < 0.7) { c.globalAlpha = 1 - b; const down: Fill | undefined = b > 0.004 ? (x, y) => [x, y + 7 * b] : undefined; ink(c, e.fold[0], WINE, seed, down); ink(c, e.fold[1], INK, seed, down); c.globalAlpha = 1; }
  ink(c, e.low[0], WINE, seed); ink(c, e.low[1], INK, seed); ink(c, e.lash[0], WINE, seed, at); ink(c, e.lash[1], INK, seed, at);
  const m = EYE_AT[k], d = k ? -1 : 1, br = mood.brow.map(([x, y, w], i) => [m.x + x * d * (k ? 0.95 : 1), m.y + y * (k ? 0.97 : 1) + b * 3 + (k && i === 1 ? 1.5 : 0), w] as P3);
  stroke(c, br, INK, 0.5, seed + 9); stroke(c, [[br[1][0] - 9 * d, br[1][1] + 6.4, 0.3], [br[1][0] + 5 * d, br[1][1] + 4.4, 1.1], [br[2][0] + 2 * d, br[2][1] + 4.6, 0.3]], INK, 0.3, seed + 4);
}

/** Fine parallel pen lines under the eyes: always a few, long and dense when she blushes, and a scribble across them when she is caught. */
function cheeks(c: CanvasRenderingContext2D, f: FaceLook): void {
  const b = Math.min(1, f.blush), day = 1 - Math.min(1, f.glow * 1.6); if (day < 0.03) return; c.save();
  for (const [x, y, r] of [[470, 421, 0.02], [623, 412, -0.03]] as const) {
    if (b > 0.05) { c.globalAlpha = 0.3 * b * day; shape(c, [[x - 6, y + 3], [x + 8, y - 5], [x + 25, y - 6], [x + 38, y - 3], [x + 35, y + 6], [x + 19, y + 13], [x + 1, y + 12]], '#ff7fa6'); }
    for (let i = 0; i < 9; i++) { const mid = i >= 1 && i <= 6; c.globalAlpha = (mid ? 0.72 + 0.28 * b : b) * day; if (c.globalAlpha < 0.05) continue; const q = x + i * 4.1 + Math.sin(i * 2.7 + x) * 0.9, h = (10 + 3.4 * Math.sin(i * 1.9 + x)) * (0.8 + 0.42 * b), y0 = y - 4 + i * 4 * r + Math.sin(i * 3.1) * 1.4; stroke(c, [[q + 3.4, y0, 0.25], [q + 0.8, y0 + h * 0.5, 1.05], [q - 3.4, y0 + h, 0.2]], HATCH, 0.2, i + f.seed); }
    if (b > 0.75) { c.globalAlpha = Math.min(1, (b - 0.75) * 3.4) * day; const z: P3[] = []; for (let i = 0; i <= 11; i++) z.push([x + 1 + i * 3.1, y + (i % 2 ? 8 : -1) + Math.sin(i * 2.3 + f.seed) * 1.8, i === 0 || i === 11 ? 0.4 : 1.5]); stroke(c, z, '#ff2f6e', 0.3, f.seed); }
  }
  c.restore();
}

export function drawEyes(c: CanvasRenderingContext2D, f: FaceLook): void {
  cheeks(c, f); eye(c, 0, f); eye(c, 1, f); ink(c, MOUTH_INK.nose, INK, 1);
  c.beginPath(); c.ellipse(618.4, 419.6, 1.2, 1.5, 0.3, 0, 7); c.fillStyle = INK; c.fill(); // the mole
}

/** Player-drawn mouths and painted ones share this format: strokes of (x, y, width) in face units around (566, 456). */
export type Strokes = readonly (readonly P3[])[];

/** A painted open mouth, set down with its middle at (x, y): `w` times as wide, `h` times as high, turned by `r`, trembling by `k`. The lip keeps its weight however small the mouth gets. With a negative `h` it stands on its head: wide at the top, no teeth. */
function gape(c: CanvasRenderingContext2D, M: { lip: number[][]; black: number[][]; teeth: number[][]; tongue: number[][] }, x: number, y: number, w: number, h: number, seed: number, col: string, r = 0, k = 0): void {
  const my = M === MOUTH_INK.laugh ? 459 : 456, cs = Math.cos(r), sn = Math.sin(r), at: Fill = (px, py) => { const u = (px - 567) * w, v = (py - my) * h + k * Math.sin(px * 0.42); return [x + u * cs - v * sn, y + u * sn + v * cs]; };
  bold(c, M.lip, col, seed, 0.5 + 1.1 * (1 - Math.min(1, (w + Math.abs(h)) / 2)), at); ink(c, M.black, INSIDE, seed, at); if (h < 0) return; ink(c, M.tongue, TONGUE, seed, at); ink(c, M.teeth, WHITE, seed, at);
}

export interface MouthLook { shape: MouthShape; /** 0..1: opens and closes while she talks. */ talk: number; /** Drawn by the player: replaces every closed shape. */ drawn?: Strokes | null; /** 0..1, wiped off to the side. */ smear?: number; alpha?: number; seed: number; color?: string }
/** `sx` and `sy` squash the mouth around its middle while it changes. */
export function drawMouth(c: CanvasRenderingContext2D, m: MouthLook, sx = 1, sy = 1): void {
  if (m.shape === 'none' || m.alpha === 0) return; const s = m.seed, col = m.color ?? LIP; c.save(); c.globalAlpha = m.alpha ?? 1; c.translate(566, 456); c.scale(sx, sy); c.translate(-566, -456);
  if (m.smear) { const a = c.globalAlpha; c.globalAlpha = a * (1 - 0.35 * m.smear); for (let i = 0; i < 7; i++) stroke(c, [[548 + i * 4, 453 + i * 1.7, 2 + (i % 3)], [585 + i * 9, 450 - i * 2.4, 4 + (i % 2) * 2], [606 + 30 * m.smear + i * 5, 440 - i * 3.4, 0.6]], i % 2 ? 'rgba(184,15,69,.42)' : 'rgba(255,92,150,.3)', 0.9, s + i); }
  // Talking is drawn in poses, not in between them: shut, half open, open.
  const t = m.talk, pose = t < 0.22 ? 0 : t < 0.58 ? 1 : 2; const line = (p: readonly P3[], z = 0): void => stroke(c, p, col, 0.35, s + z);
  if (m.drawn?.length) { c.translate(0, pose); for (const [i, k] of m.drawn.entries()) stroke(c, k.map(([x, y, w]) => [x, y + (y > 456 ? pose * 2.6 : -pose), w * 1.15] as P3), col, 0.4, s + i); c.restore(); return; }
  const L = MOUTH_INK.laugh, G = MOUTH_INK.gape;
  switch (m.shape) {
    case 'smile': if (pose) gape(c, L, 568, pose === 1 ? 455 : 457.6, 0.5 + pose * 0.04, pose === 1 ? 0.44 : 0.74, s, col, -0.07); else bold(c, MOUTH_INK.smile, col, s); break;
    case 'smirk': if (pose) gape(c, L, 577, pose === 1 ? 454.6 : 456.4, 0.44 + pose * 0.03, pose === 1 ? 0.38 : 0.64, s, col, -0.24); else bold(c, MOUTH_INK.smirk, col, s); break;
    // from ear to ear, as thin as she can
    case 'grin': gape(c, L, 567, 455 + pose * 1.6, 1.04, 0.44 + pose * 0.13, s, col, -0.05); break;
    // her painted laugh; it opens downward from the line of the upper lip
    case 'laugh': { const f = 0.86 + pose * 0.1, at: Fill = (x, y) => [x, y < 447 ? y : 447 + (y - 447) * f]; bold(c, L.lip, col, s, 0.5, at); ink(c, L.black, INSIDE, s, at); ink(c, L.tongue, TONGUE, s, at); ink(c, L.teeth, WHITE, s); } break;
    case 'open': gape(c, G, 566.6, 459 + pose * 1.6, 0.46 - pose * 0.02, -0.96 - pose * 0.2, s, col, 0.1); break;
    case 'pout': if (pose) gape(c, G, 566.6, 461 + pose, 0.44, 0.26 + pose * 0.14, s, col); else { bold(c, MOUTH_INK.pout, col, s, 0.9); line([[561, 468.6, 0.3], [566.6, 469.8, 1.2], [572, 468.4, 0.3]], 3); } break;
    case 'flat': if (pose) gape(c, G, 568, 456.6 + pose, 0.52, 0.18 + pose * 0.16, s, col, -0.08); else line([[549, 459, 0.5], [558.6, 457.4, 2.5], [571, 457.4, 1.3], [583, 455.4, 2.4], [589, 453.6, 0.4]]); break;
    case 'wobble': if (pose) gape(c, G, 566.6, 457 + pose, 0.84, 0.3 + pose * 0.14, s, col, 0, 1.5); else line([[544, 458.6, 0.5], [550.4, 454.4, 2.2], [557.4, 459.8, 1.4], [564.4, 454.4, 2.3], [571.6, 459.8, 1.4], [578.6, 454.4, 2.3], [588, 457.4, 0.5]]); break;
  }
  c.restore();
}
/** Bounds in face units that the face texture covers. */
export const FACE_BOX = { x: 400, y: 288, w: 320, h: 208 };
