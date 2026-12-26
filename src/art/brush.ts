/**
 * Ink on a 2D canvas: strokes whose width swells and tapers like a brush pen, with a little wobble so that no line looks ruled.
 * Lumi's eyes and mouth are drawn with this every time they move, and so are the mouths the player draws.
 */
export type P3 = readonly [x: number, y: number, w: number];
export type P2 = readonly [x: number, y: number];
export const INK = '#07050b';

/** Smooth curve through points of any size, `n` samples per segment. */
export function curve(p: readonly (readonly number[])[], n = 10, closed = false): number[][] {
  const m = p.length, out: number[][] = []; if (m < 2) return p.map((q) => [...q]);
  const at = (i: number): readonly number[] => closed ? p[(i + m) % m] : i < 0 ? p[0].map((v, k) => 2 * v - p[1][k]) : i >= m ? p[m - 1].map((v, k) => 2 * v - p[m - 2][k]) : p[i];
  for (let i = 0; i < (closed ? m : m - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let s = 0; s < n; s++) { const t = s / n, t2 = t * t, t3 = t2 * t; out.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t2 + (3 * v - a[k] - 3 * c[k] + d[k]) * t3))); }
  }
  if (!closed) out.push([...p[m - 1]]); return out;
}

/** Cheap repeatable wobble. Change `seed` a few times a second and the line breathes. */
const wob = (i: number, seed: number): number => { const s = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };

/** One brush stroke through (x, y, width) points. */
export function stroke(c: CanvasRenderingContext2D, pts: readonly P3[], color = INK, rough = 0.35, seed = 1): void {
  const s = curve(pts, 9), n = s.length; if (n < 2) return; const L: number[][] = [], R: number[][] = [];
  for (let i = 0; i < n; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = Math.max(0.12, s[i][2]) / 2, j = rough * Math.min(1, w); const p = w + wob(i >> 2, seed) * j * 0.5, q = w + wob((i >> 2) + 57, seed) * j * 0.5;
    L.push([s[i][0] - dy * p, s[i][1] + dx * p]); R.push([s[i][0] + dy * q, s[i][1] - dx * q]);
  }
  c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (const p of L) c.lineTo(p[0], p[1]); for (let i = n - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath(); c.fillStyle = color; c.fill();
  for (const e of [s[0], s[n - 1]]) if (e[2] > 1) { c.beginPath(); c.arc(e[0], e[1], e[2] / 2, 0, 7); c.fill(); }
}

/** Filled closed shape through points. */
export function shape(c: CanvasRenderingContext2D, pts: readonly P2[], color: string | CanvasGradient, smooth = true): void { path(c, pts, smooth); c.fillStyle = color; c.fill(); }
export function path(c: CanvasRenderingContext2D, pts: readonly P2[], smooth = true): void {
  const s = smooth ? curve(pts, 8, true) : pts; c.beginPath(); s.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
}
export const mixPts = <P extends readonly number[]>(a: readonly P[], b: readonly P[], t: number): P[] => a.map((p, i) => p.map((v, k) => v + (b[i][k] - v) * t) as unknown as P);
