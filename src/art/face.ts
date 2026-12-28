import type { Eyes, MouthShape } from '../content/types.ts';
import { INK, curve, shape, stroke, type P2, type P3 } from './brush.ts';
import { withHerMood } from './drawnmouth.ts';
import { CORNER_INK, EYE_INK, MOUTH_INK, RING_INK, type InkEye } from './faceink.ts';
import { LIP_PX, LIP_SHEET } from './lipsheet.ts';

/**
 * Lumi's face in the units of the master drawing (1152 x 896). Lids, lashes, rings and mouths are the real ink of her
 * paintings, traced into shapes (faceink.ts), so that a hand-made line can still blink, look around and talk.
 * Her eyes are ink. Her mouth is the only thing on her face that is painted on, with a brush and black lipstick: a clue in plain sight.
 */
export const LIP = '#08040a';
const WINE = '#5e0d24', WHITE = '#ffffff', COOL = '#d5cdec', IRIS = '#ff5cb0', IRIS_LOW = '#ff83c6', HATCH = '#fb4a7e';

export type EyeName = Exclude<Eyes, 'away'> | 'laugh' | 'half' | 'fluster' | 'soft';
/** What is not in the paintings' ink: brows (over her hair) and how the eye behaves. Brow points belong to her right eye, measured from its middle; x grows toward the nose. */
interface Mood { ink: string; brow: P3[]; /** iris size */ iris?: number; /** white sparkle 0..1 */ hi?: number }
export const MOODS: Record<EyeName, Mood> = {
  calm: { ink: 'calm', brow: [[-28, -50, 0.5], [-8, -53, 3.2], [14, -49, 2.6], [36, -40, 0.4]] },
  happy: { ink: 'wide', brow: [[-38, -62, 0.6], [-16, -75, 3], [9, -75, 2.4], [32, -64, 0.4]], hi: 1, iris: 1.1 },
  wide: { ink: 'wide', brow: [[-34, -66, 0.6], [-14, -74, 3], [10, -73, 2.4], [32, -63, 0.4]], iris: 0.86 },
  sly: { ink: 'sly', brow: [[-38, -50, 0.6], [-14, -52, 3.6], [12, -43, 3], [36, -29, 0.4]] },
  half: { ink: 'half', brow: [[-36, -45, 0.6], [-14, -52, 3], [10, -51, 2.4], [32, -44, 0.4]] },
  /** Calm, when no painted mouth smiles below it: with the lids of `calm` she would look angry in the most tender scenes. */
  soft: { ink: 'half', brow: [[-37, -43, 0.6], [-15, -52, 3], [9, -54, 2.4], [31, -49, 0.4]] },
  sad: { ink: 'sad', brow: [[-40, -40, 0.6], [-18, -51, 3], [8, -62, 3], [28, -70, 0.4]], hi: 1 },
  closed: { ink: 'closed', brow: [[-34, -44, 0.6], [-14, -51, 3], [10, -49, 2.4], [32, -39, 0.4]] },
  laugh: { ink: 'laugh', brow: [[-36, -56, 0.6], [-14, -65, 3], [10, -63, 2.4], [32, -51, 0.4]] },
  cross: { ink: 'cross', brow: [[-42, -50, 0.8], [-18, -46, 4.2], [12, -34, 4], [36, -18, 0.6]] },
  fluster: { ink: 'cross', brow: [[-42, -50, 0.6], [-20, -61, 3], [8, -70, 3], [30, -76, 0.4]], iris: 0.86 },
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
  seed: number; /** 0 to 1: with both eyes closed, one of them looks anyway. */ peek?: number;
  /** 0 to 1: she is dizzy with light, the rings in her eyes have become a spiral. */ swirl?: number; /** How far that spiral has turned, in radians. */ spin?: number }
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

export function iris(c: CanvasRenderingContext2D, k: 0 | 1, x: number, y: number, rx: number, ry: number, turn: number, seed: number): void {
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(rx, ry);
  // A hand never closes a circle evenly: the outline is thick on one side and thin on the other.
  const ring = (r: number, w: number): void => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, q = r * (1 + 0.016 * Math.sin(a * 2 + 1 + seed) + 0.012 * Math.sin(a * 3 + 2)) + w * Math.cos(a - 2.2); if (i) c.lineTo(Math.cos(a) * q, Math.sin(a) * q); else c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
  ring(1.03, 0.025); c.fillStyle = INK; c.fill(); ring(0.885, -0.015); c.fillStyle = IRIS; c.fill(); c.clip();
  c.beginPath(); c.arc(-0.1, -0.5, 1.12, 0, 7); c.arc(0, 0, 3, 0, 7, true); c.fillStyle = IRIS_LOW; c.fill('evenodd');
  c.fillStyle = INK; c.beginPath(); for (const s of RING_INK[k]) { for (let i = 0; i < s.length; i += 2) { const u = s[i] / 1000, v = s[i + 1] / 1000; if (i) c.lineTo(u, v); else c.moveTo(u, v); } c.closePath(); } c.fill('evenodd');
  c.restore();
}

/** Drunk on light: one loose brush line runs from the middle of the eye to its rim, and it turns. The two eyes never turn together. */
const SWIRL = { turns: 2.6, core: 0.07, rim: 0.93, steps: 64, width: 0.15 };
function swirl(c: CanvasRenderingContext2D, k: 0 | 1, x: number, y: number, rx: number, ry: number, amount: number, spin: number): void {
  const turned = k ? spin : -spin * 0.82 + 1.3, side = k ? 1 : -1;
  const line: P3[] = [];
  for (let i = 0; i <= SWIRL.steps; i++) {
    const along = i / SWIRL.steps, angle = turned + side * along * SWIRL.turns * Math.PI * 2, radius = SWIRL.core + (SWIRL.rim - SWIRL.core) * along;
    const uneven = 0.75 + 0.45 * Math.sin(along * 21 + k * 2);
    line.push([x + Math.cos(angle) * radius * rx, y + Math.sin(angle) * radius * ry, SWIRL.width * rx * uneven * (0.5 + 0.7 * along)]);
  }
  c.save();
  c.globalAlpha = amount;
  c.beginPath(); c.ellipse(x, y, rx * 0.94, ry * 0.94, 0, 0, Math.PI * 2);
  c.fillStyle = IRIS_LOW; c.fill();
  stroke(c, line, INK, 0, 3);
  c.beginPath(); c.ellipse(x, y, rx * 0.95, ry * 0.95, 0, 0, Math.PI * 2);
  c.lineWidth = rx * 0.13; c.strokeStyle = INK; c.stroke();
  c.restore();
}

function outline(c: CanvasRenderingContext2D, points: readonly P2[]): void {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
}

const openings = new Map<readonly number[], P2[]>();
/**
 * The edge of the open eye. Toward the nose no line closes it, there its white runs out in a point under the lashes:
 * on a dark face one would see a cut edge.
 */
function openingOf(open: readonly number[], l: Lids, k: 0 | 1): readonly P2[] {
  const known = openings.get(open);
  if (known) return known;
  const corner = k ? l.x0 : l.x1, reach = (l.x1 - l.x0) * 0.24;
  const points: P2[] = [];
  for (let i = 0; i < open.length; i += 2) {
    const next = (i + 2) % open.length;
    const [x0, y0, x1, y1] = [open[i] / 10, open[i + 1] / 10, open[next] / 10, open[next + 1] / 10];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 1.5));
    for (let n = 0; n < steps; n++) {
      const x = x0 + ((x1 - x0) * n) / steps, y = y0 + ((y1 - y0) * n) / steps;
      const near = Math.min(1, Math.max(0, 1 - Math.abs(x - corner) / reach)), upper = edge(l, l.up, x);
      points.push([x, y > upper ? upper + (y - upper) * Math.sqrt(1 - near ** 2) : y]);
    }
  }
  openings.set(open, points);
  return points;
}

/** When she looks aside, the edge of the eye cuts her iris. A pen would close it there, so the outline goes on along the edge. */
function closeIris(c: CanvasRenderingContext2D, opening: readonly P2[], x: number, y: number, rx: number, ry: number): void {
  c.save();
  c.beginPath();
  c.ellipse(x, y, rx * 1.05, ry * 1.05, 0, 0, Math.PI * 2);
  c.clip();
  outline(c, opening);
  c.strokeStyle = INK;
  c.lineWidth = 4.6; // half of it lies outside of the eye
  c.lineJoin = 'round';
  c.stroke();
  c.restore();
}

/** How far the lid has to come down above this place until the eye is shut: most in the middle, little at the corners. */
function wayOfTheLid(e: InkEye): (x: number) => number {
  if (!e.open) return () => 7;
  const { x0, x1, up, lo } = lids(e);
  const most = Math.max(...lo.map((y, i) => y - up[i]));
  return (x) => most * (1 - 0.85 * Math.min(1, Math.abs((2 * x - x0 - x1) / (x1 - x0))) ** 2);
}

/** The fold above the eye comes down together with the lid, and it is gone before the eye is shut. */
function crease(c: CanvasRenderingContext2D, e: InkEye, shut: number, seed: number): void {
  if (shut > 0.95) return;
  const way = wayOfTheLid(e);
  const down: Fill = (x, y) => [x, y + way(x) * shut];
  c.globalAlpha = Math.min(1, (0.95 - shut) * 2);
  ink(c, e.fold[0], WINE, seed, shut > 0.004 ? down : undefined);
  ink(c, e.fold[1], INK, seed, shut > 0.004 ? down : undefined);
  c.globalAlpha = 1;
}

function eye(c: CanvasRenderingContext2D, k: 0 | 1, f: FaceLook): void {
  const mood = MOODS[f.eyes], e = (EYE_INK[mood.ink] ?? EYE_INK.calm)[k], b = Math.min(1, Math.max(0, f.blink)), seed = f.seed; let at: Fill | undefined;
  if (e.open && e.iris) {
    const L = lids(e); const wide = L.x1 - L.x0, near = k ? L.x0 + wide * 0.13 : L.x1 - wide * 0.13; at = b > 0.004 ? (x, y) => { if (k ? x < near : x > near) return [x, y + (edge(L, L.lo, near) - edge(L, L.up, near)) * b * (1 - 0.35 * b * Math.min(1, Math.abs(x - near) / 14))]; const u = edge(L, L.up, x), l = edge(L, L.lo, x); return [x, y <= u ? y + (l - u) * b : y < l ? l - (l - y) * (1 - b) : y]; } : undefined;
    if (b < 0.94) {
      const opening = openingOf(e.open, L, k).map(([x, y]): P2 => {
        const under = y - edge(L, L.up, x) < edge(L, L.lo, x) - y ? 1.6 : 0;
        if (!at) return [x, y - under];
        const [movedX, movedY] = at(x, y);
        return [movedX, Math.min(movedY, Math.max(y, edge(L, L.lo, x))) - under]; // never below the lower lid: on a dark face one would see it
      });
      c.save(); outline(c, opening); c.fillStyle = f.glow > 0.5 ? '#1a0a1f' : WHITE; c.fill(); c.clip();
      const [ix, iy, rx, ry, turn = 0] = e.iris, z = f.pupil * (mood.iris ?? 1), towardNose = k ? f.gx < 0 : f.gx > 0, gx = f.gx * (towardNose ? 8 : 11), gy = f.gy * 7;
      if (k === 1 && mood.ink === 'calm' && f.glow < 0.5) ink(c, CORNER_INK, '#6b0a1c', seed);
      iris(c, k, ix + gx, iy + gy, rx * z, ry * z, (turn * Math.PI) / 180, seed);
      if (f.swirl) swirl(c, k, ix + gx, iy + gy, rx * z, ry * z, f.swirl, f.spin ?? 0);
      closeIris(c, opening, ix + gx, iy + gy, rx * z, ry * z);
      // the flat shadow the lid throws on the eye
      c.beginPath(); for (let x = L.x0; x <= L.x1; x += 3) { const u = edge(L, L.up, x), l = edge(L, L.lo, x), y = u + (l - u) * b; if (x === L.x0) c.moveTo(x, y - 3); else c.lineTo(x, y - 3); } for (let x = L.x1; x >= L.x0; x -= 3) { const u = edge(L, L.up, x), l = edge(L, L.lo, x), t = (x - L.x0) / (L.x1 - L.x0); c.lineTo(x, u + (l - u) * b + 8.5 * Math.sin(Math.PI * (k ? 0.96 - 0.9 * t : 0.06 + 0.9 * t) ** 0.8 * 1) + Math.sin(x * 0.4) * 0.6); } c.closePath(); c.globalCompositeOperation = 'multiply'; c.fillStyle = COOL; c.fill(); c.globalCompositeOperation = 'source-over';
      const hi = mood.hi ?? 0; if (hi) { c.fillStyle = '#fff'; shape(c, [[ix + gx - 13, iy + gy - 9], [ix + gx - 8, iy + gy - 15], [ix + gx - 2, iy + gy - 12], [ix + gx - 5, iy + gy - 4], [ix + gx - 11, iy + gy - 3]], '#fff'); shape(c, [[ix + gx + 8, iy + gy + 9], [ix + gx + 12, iy + gy + 6], [ix + gx + 13, iy + gy + 10], [ix + gx + 9.5, iy + gy + 13]], '#fff'); }
      if (f.wet > 0.02) { c.globalAlpha = f.wet * (1 - 0.65 * f.glow); c.beginPath(); for (let x = L.x0; x <= L.x1; x += 2) { const y = edge(L, L.lo, x); if (x === L.x0) c.moveTo(x, y + 2); else c.lineTo(x, y + 2); } for (let x = L.x1; x >= L.x0; x -= 2) c.lineTo(x, edge(L, L.lo, x) - 5.5 - 1.8 * Math.sin(x * 0.34 + seed)); c.closePath(); c.fillStyle = '#d3efff'; c.fill(); c.globalAlpha = 1; }
      c.restore();
    }
  }
  crease(c, e, b, seed);
  ink(c, e.low[0], WINE, seed); ink(c, e.low[1], INK, seed); ink(c, e.lash[0], WINE, seed, at); ink(c, e.lash[1], INK, seed, at);
  const m = EYE_AT[k], d = k ? -1 : 1, br = mood.brow.map(([x, y, w], i) => [m.x + x * d * (k ? 0.95 : 1), m.y + y * (k ? 0.97 : 1) + b * 3 + (k && i === 1 ? 1.5 : 0), w] as P3);
  stroke(c, br, INK, 0.5, seed + 9); stroke(c, [[br[1][0] - 9 * d, br[1][1] + 6.4, 0.3], [br[1][0] + 5 * d, br[1][1] + 4.4, 1.1], [br[2][0] + 2 * d, br[2][1] + 4.6, 0.3]], INK, 0.3, seed + 4);
}

/** The scribble on her cheeks when she is caught, from a painting (art/lumi/blush.webp, 6 pixels per unit): where it starts on the picture, its size there, its corner on her face. */
export const scribble: { sheet: CanvasImageSource | null } = { sheet: null }; const SCRIBBLE = [[0, 388, 305, 466.8, 402.8], [392, 402, 291, 596, 400.5]] as const;
/** Fine parallel pen lines under the eyes: always a few, long and dense when she blushes, and a scribble across them when she is caught. */
function cheeks(c: CanvasRenderingContext2D, f: FaceLook): void {
  const b = Math.min(1, f.blush), day = 1 - Math.min(1, f.glow * 1.6); if (day < 0.03) return; c.save();
  for (const [x, y, r] of [[470, 421, 0.02], [623, 412, -0.03]] as const) {
    if (b > 0.05) { c.globalAlpha = 0.3 * b * day; shape(c, [[x - 6, y + 3], [x + 8, y - 5], [x + 25, y - 6], [x + 38, y - 3], [x + 35, y + 6], [x + 19, y + 13], [x + 1, y + 12]], '#ff7fa6'); }
    for (let i = 0; i < 9; i++) { const mid = i >= 1 && i <= 6; c.globalAlpha = (mid ? 0.72 + 0.28 * b : b) * day; if (c.globalAlpha < 0.05) continue; const q = x + i * 4.1 + Math.sin(i * 2.7 + x) * 0.9, h = (10 + 3.4 * Math.sin(i * 1.9 + x)) * (0.8 + 0.42 * b), y0 = y - 4 + i * 4 * r + Math.sin(i * 3.1) * 1.4; stroke(c, [[q + 3.4, y0, 0.25], [q + 0.8, y0 + h * 0.5, 1.05], [q - 3.4, y0 + h, 0.2]], HATCH, 0.2, i + f.seed); }
  }
  const im = scribble.sheet; if (im && b > 0.75) for (const [i, [sx, sw, sh, x, y]] of SCRIBBLE.entries()) { c.save(); c.globalAlpha = Math.min(1, (b - 0.75) * 4.4) * day; c.translate(x + sw / 12, y + sh / 12); c.rotate(0.045 * Math.sin(f.seed * 2.1 + i)); c.scale(1 + 0.03 * Math.sin(f.seed * 1.3 + i), 1 + 0.05 * Math.sin(f.seed * 2.7 + i)); c.drawImage(im, sx, 0, sw, sh, -sw / 12, -sh / 12, sw / 6, sh / 6); c.restore(); }
  c.restore();
}

export function drawNose(c: CanvasRenderingContext2D): void {
  ink(c, MOUTH_INK.nose, INK, 1);
}

export function drawEyes(c: CanvasRenderingContext2D, f: FaceLook): void {
  cheeks(c, f); eye(c, 0, f); eye(c, 1, f.peek && f.eyes === 'closed' ? { ...f, eyes: 'calm', blink: 1 - 0.72 * f.peek } : f); drawNose(c);
  c.beginPath(); c.ellipse(618.4, 419.6, 1.2, 1.5, 0.3, 0, 7); c.fillStyle = INK; c.fill(); // the mole
}

/** Player-drawn mouths: strokes of (x, y, width) in face units around (566, 456). */
export type Strokes = readonly (readonly P3[])[];

/** Her mouths, painted in black lipstick with a dry brush (art/lumi/lips.webp). Loaded together with the rest of her. */
export const lipstick: { sheet: CanvasImageSource | null } = { sheet: null };
export type Lip = keyof typeof LIP_SHEET; let shaky: HTMLCanvasElement | null = null;
/** One painted mouth with its middle at (x, y): `w` times as wide, `h` times as high, tipped by `turn`, trembling by `wave` units. */
export function lips(c: CanvasRenderingContext2D, name: Lip, x: number, y: number, w = 1, h = w, turn = 0, seed = 0, wave = 0, waveLength = 18.7): void {
  const img = lipstick.sheet; if (!img) return; const [sx, sy, sw, sh, ox, oy] = LIP_SHEET[name], u = 1 / LIP_PX; c.save(); c.imageSmoothingQuality = 'high'; c.translate(x, y); c.rotate(turn + (seed && 0.007 * Math.sin(seed * 2.4))); c.scale(w * (1 + 0.006 * Math.sin(seed * 1.7)), h * (1 + 0.012 * Math.sin(seed * 3.1)));
  if (!wave) c.drawImage(img, sx, sy, sw, sh, ox, oy, sw * u, sh * u);
  else { const w2 = 8, k = (shaky ??= document.createElement('canvas')), pad = Math.ceil(14 + Math.max(0, wave - 2) * LIP_PX); k.width = sw; k.height = sh + pad * 2; const q = k.getContext('2d')!; for (let i = 0; i < sw; i += w2) q.drawImage(img, sx + i, sy, Math.min(w2, sw - i), sh, i, pad + Math.round(wave * LIP_PX * Math.sin((i * 2 * Math.PI) / (waveLength * LIP_PX) + seed)), Math.min(w2, sw - i), sh); c.drawImage(k, ox, oy - pad * u, sw * u, k.height * u); }
  c.restore();
}

/** One pull of the lipstick: solid where it is pressed on, frayed at both ends, with fine gaps where it runs dry. */
export function smudge(c: CanvasRenderingContext2D, p: readonly P3[], color: string, seed = 1, skin = '#fdf9fb'): void {
  const s = curve(p, 8), n = s.length; if (n < 2) return; const nx: number[] = [], ny: number[] = []; let len = 0; const at: number[] = [0];
  for (let i = 0; i < n; i++) { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; nx.push(-(b[1] - a[1]) / l); ny.push((b[0] - a[0]) / l); if (i) at.push((len += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]))); }
  const hair = (off: number, from: number, to: number, w: number, col: string): void => { c.beginPath(); let on = false; for (let i = 0; i < n; i++) { if (at[i] < from || at[i] > to) continue; const r = (s[i][2] / 2) * off, x = s[i][0] + nx[i] * r, y = s[i][1] + ny[i] * r; if (on) c.lineTo(x, y); else c.moveTo(x, y); on = true; } if (!on) return; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
  const wild = (i: number): number => { const q = Math.sin(i * 12.9898 + (seed % 3) * 4.1 + p.length) * 43758.5453; return q - Math.floor(q); }; const big = Math.max(...p.map((q) => q[2]));
  stroke(c, p, color, 0.55, seed); for (let i = 0; i < 9; i++) { const o = (i / 8) * 2 - 1; hair(o * 1.12, wild(i) * 3 - 1.5, len + wild(i + 9) * 3 - 2.4 * Math.abs(o), Math.max(0.5, big * 0.2), color); }
  if (big > 2.6) for (let i = 0; i < 4; i++) { const a = len * (0.42 + 0.3 * wild(i + 21)); hair(0.86 - i * 0.42 + 0.2 * wild(i + 33), a, a + len * (0.12 + 0.2 * wild(i + 40)), 0.32 + 0.3 * wild(i + 50), skin); }
}

export interface MouthLook { shape: MouthShape; /** 0..1: opens and closes while she talks. */ talk: number; /** Drawn by the player: replaces every closed shape. */ drawn?: Strokes | null; /** 0..1: the drawn one really opens. Only once in the whole game. */ gape?: number; /** 0..1, wiped off to the side. */ smear?: number; alpha?: number; seed: number; color?: string }
/** The study pictures are painted from very near. This size reads from the other side of the table. */
const SIZE = 1.1;
/** What she shows with her mouth shut, half open and open: which painting, how wide, how high, where, how tipped, how it trembles. */
type Cel = readonly [name: Lip, w: number, h: number, dx: number, dy: number, turn: number, wave?: number];
const CELS: Record<Exclude<MouthShape, 'none' | 'dizzy'>, readonly [Cel, Cel, Cel]> = {
  smile: [['smile', 0.62, 0.62, 0, 1, 0], ['half', 0.84, 0.92, 0, 1, 0], ['open', 0.68, 0.7, 0, 1, 0]],
  smirk: [['smile', 0.52, 0.5, 6, 0, -0.16], ['half', 0.86, 0.95, 5, 0, -0.18], ['open', 0.58, 0.56, 6, 0, -0.14]],
  grin: [['grin', 0.76, 0.8, 0, 0, 0], ['grin', 0.74, 0.9, 0, 1, 0], ['shout', 0.9, 0.7, 0, -2, 0]],
  laugh: [['open', 0.88, 0.86, 0, 0, 0], ['shout', 0.92, 0.82, 0, -2, 0], ['shout', 0.98, 0.98, 0, -2, 0]],
  open: [['oh', 0.78, 1, 0, 2, 0], ['oh', 0.76, 1.2, 0, 3, 0], ['shout', 0.72, 0.84, 0, 0, 0]],
  kiss: [['kiss', 0.72, 0.86, 0, 1, 0], ['kiss', 0.72, 0.86, 0, 1, 0], ['kiss', 0.72, 0.86, 0, 1, 0]],
  hey: [['hey', 0.62, 0.62, 0, -2, 0], ['hey', 0.66, 0.74, 0, -3, 0], ['hey', 0.72, 0.9, 0, -4, 0]],
  pout: [['sulk', 0.6, 0.78, 0, 3, 0], ['sulk', 0.62, 0.95, 0, 3, 0], ['half', 0.66, 1.15, 0, 3, 0]],
  flat: [['sulk', 0.78, 0.56, 0, 1, 0.05], ['sulk', 0.78, 0.76, 0, 1, 0.05], ['half', 0.8, 0.95, 0, 1, 0.05]],
  wobble: [['sulk', 0.8, 0.64, 0, 1, 0, 1.3], ['sulk', 0.8, 0.84, 0, 1, 0, 1.3], ['half', 0.84, 1, 0, 1, 0, 1.3]],
};
/** Too much light: her painted smile runs over her face in soft waves, and it opens crookedly when she talks. */
function dizzyMouth(c: CanvasRenderingContext2D, open: number, seed: number): void {
  const [name, width, height, drop] = DIZZY_MOUTHS[open];
  lips(c, name, 567, 456 + drop, width * SIZE, height * SIZE, 0.05, seed, 3.1, 46);
}
const DIZZY_MOUTHS: readonly (readonly [Lip, width: number, height: number, drop: number])[] = [
  ['smile', 0.62, 0.42, 0],
  ['grin', 0.6, 0.5, 0],
  ['open', 0.66, 0.6, -1],
];
/** `sx` and `sy` squash the mouth around its middle while it changes. */
export function drawMouth(c: CanvasRenderingContext2D, m: MouthLook, sx = 1, sy = 1): void {
  if (m.shape === 'none' || m.alpha === 0) return; const s = m.seed, col = m.color ?? LIP; c.save(); c.globalAlpha = m.alpha ?? 1; c.translate(566, 456); c.scale(sx, sy); c.translate(-566, -456);
  if (m.smear) { const a = c.globalAlpha; for (let i = 0; i < 8; i++) { c.globalAlpha = a * (0.16 + 0.09 * (i % 3)) * Math.min(1, m.smear * 1.6); smudge(c, [[548 + i * 4, 452 + i * 1.8, 3 + (i % 3)], [584 + i * 8, 451 - i * 2, 5 + (i % 2) * 2], [604 + 34 * m.smear + i * 5, 441 - i * 3.3, 1]], col, s + i); } c.globalAlpha = a * (1 - 0.35 * m.smear); }
  // Talking is drawn in poses, not in between them: shut, half open, open.
  const t = m.talk, pose = t < 0.22 ? 0 : t < 0.58 ? 1 : 2, drawn = m.drawn?.length ? withHerMood(m.drawn, m.shape, s) : null;
  if (drawn && (m.gape ?? 0) > 0.02) { gaping(c, drawn, m.gape!, col, s); c.restore(); return; }
  if (drawn) { c.translate(0, pose); for (const [i, k] of drawn.entries()) smudge(c, k.map(([x, y, w]) => [x, y + (y > 456 ? pose * 2.6 : -pose), w * 1.3] as P3), col, s + i); c.restore(); return; }
  if (m.shape === 'dizzy') { dizzyMouth(c, pose, s); c.restore(); return; }
  const [n, w, h, dx, dy, turn, wave] = CELS[m.shape][pose]; lips(c, n, 566 + dx, 456 + dy, w * SIZE, h * SIZE, turn, s, wave); c.restore();
}
/** Whatever somebody has drawn there: the strokes are pulled apart like rubber, and between them is an inside. */
function gaping(c: CanvasRenderingContext2D, d: Strokes, k: number, col: string, seed: number): void {
  const all = d.flat(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of all) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const w = Math.max(8, x1 - x0), more = Math.max(0.35, 1.5 - (y1 - y0) / 24);
  const pull = (x: number, y: number): [number, number] => { const u = Math.min(1, Math.max(0, (x - x0) / w)); return [x + (x - (x0 + x1) / 2) * -0.1 * k, y - 2 * k + k * (0.42 * (y - y0) + 9 * more * Math.sin(Math.PI * u) * (0.35 + 0.65 * ((y - y0) / Math.max(6, y1 - y0))))]; };
  // The inside is everything that a rubber band around the drawing would hold.
  const p = d.flatMap((s) => curve(s, 6)).map(([x, y]) => pull(x, y)).sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (q: [number, number][]): [number, number][] => { const r: [number, number][] = []; for (const a of q) { while (r.length > 1 && (r[r.length - 1][0] - r[r.length - 2][0]) * (a[1] - r[r.length - 2][1]) - (r[r.length - 1][1] - r[r.length - 2][1]) * (a[0] - r[r.length - 2][0]) <= 0) r.pop(); r.push(a); } r.pop(); return r; }, hull = [...half(p), ...half([...p].reverse())];
  c.save(); c.beginPath(); for (const [x, y] of hull) c.lineTo(x, y); c.closePath(); c.fillStyle = '#4a0a24'; c.fill(); c.lineWidth = 2.6; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); c.clip(); const bottom = Math.max(...hull.map((q) => q[1])), mx = (x0 + x1) / 2; c.beginPath(); c.ellipse(mx + 2, bottom + 3 - 4 * k, w * 0.27, 10 * k, 0.05, 0, 7); c.fillStyle = '#e0557f'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#8e1f49'; c.stroke(); c.restore();
  for (const [i, s] of d.entries()) smudge(c, s.map(([x, y, t]) => [...pull(x, y), t * 1.3] as P3), col, seed + i);
}
/** Bounds in face units that the face texture covers. */
export const FACE_BOX = { x: 400, y: 288, w: 320, h: 208 };
