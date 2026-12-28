/**
 * Ink on a 2D canvas: strokes whose width swells and tapers like a brush pen, with a little wobble so that no line looks ruled.
 * Lumi's eyes and mouth are drawn with this every time they move, and so are the mouths the player draws.
 */
export type P3 = readonly [x: number, y: number, w: number];
export type P2 = readonly [x: number, y: number];
export const INK = '#07050b';

/** Smooth curve through points of any size, `n` samples per segment. */
export function curve(p: readonly (readonly number[])[], n = 10, closed = false): number[][] {
  const m = p.length,
    out: number[][] = [];
  if (m < 2) return p.map((q) => [...q]);
  const at = (i: number): readonly number[] =>
    closed
      ? p[(i + m) % m]
      : i < 0
        ? p[0].map((v, k) => 2 * v - p[1][k])
        : i >= m
          ? p[m - 1].map((v, k) => 2 * v - p[m - 2][k])
          : p[i];
  for (let i = 0; i < (closed ? m : m - 1); i++) {
    const a = at(i - 1),
      b = at(i),
      c = at(i + 1),
      d = at(i + 2);
    for (let s = 0; s < n; s++) {
      const t = s / n,
        t2 = t * t,
        t3 = t2 * t;
      out.push(
        b.map(
          (v, k) =>
            0.5 *
            (2 * v +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t2 +
              (3 * v - a[k] - 3 * c[k] + d[k]) * t3),
        ),
      );
    }
  }
  if (!closed) out.push([...p[m - 1]]);
  return out;
}

/** Cheap repeatable wobble. Change `seed` a few times a second and the line breathes. */
const wob = (i: number, seed: number): number => {
  const s = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
};

/** One brush stroke through (x, y, width) points. */
export function stroke(
  c: CanvasRenderingContext2D,
  pts: readonly P3[],
  color = INK,
  rough = 0.35,
  seed = 1,
): void {
  const s = curve(pts, 9),
    n = s.length;
  if (n < 2) return;
  const L: number[][] = [],
    R: number[][] = [];
  for (let i = 0; i < n; i++) {
    const a = s[Math.max(0, i - 1)],
      b = s[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0],
      dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    dx /= l;
    dy /= l;
    const w = Math.max(0.12, s[i][2]) / 2,
      j = rough * Math.min(1, w);
    const p = w + wob(i >> 2, seed) * j * 0.5,
      q = w + wob((i >> 2) + 57, seed) * j * 0.5;
    L.push([s[i][0] - dy * p, s[i][1] + dx * p]);
    R.push([s[i][0] + dy * q, s[i][1] - dx * q]);
  }
  c.beginPath();
  c.moveTo(L[0][0], L[0][1]);
  for (const p of L) c.lineTo(p[0], p[1]);
  for (let i = n - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  for (const e of [s[0], s[n - 1]])
    if (e[2] > 1) {
      c.beginPath();
      c.arc(e[0], e[1], e[2] / 2, 0, 7);
      c.fill();
    }
}

/** What shows through where the lipstick runs dry. */
const SKIN = '#fdf9fb';
/** One pull of the lipstick: solid where it is pressed on, frayed at both ends, with fine gaps where it runs dry. */
export function smudge(c: CanvasRenderingContext2D, p: readonly P3[], color: string, seed = 1): void {
  const s = curve(p, 8),
    n = s.length;
  if (n < 2) return;
  const nx: number[] = [],
    ny: number[] = [];
  let len = 0;
  const at: number[] = [0];
  for (let i = 0; i < n; i++) {
    const a = s[Math.max(0, i - 1)],
      b = s[Math.min(n - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    nx.push(-(b[1] - a[1]) / l);
    ny.push((b[0] - a[0]) / l);
    if (i) at.push((len += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1])));
  }
  const hair = (off: number, from: number, to: number, w: number, col: string): void => {
    c.beginPath();
    let on = false;
    for (let i = 0; i < n; i++) {
      if (at[i] < from || at[i] > to) continue;
      const r = (s[i][2] / 2) * off,
        x = s[i][0] + nx[i] * r,
        y = s[i][1] + ny[i] * r;
      if (on) c.lineTo(x, y);
      else c.moveTo(x, y);
      on = true;
    }
    if (!on) return;
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke();
  };
  const wild = (i: number): number => {
    const q = Math.sin(i * 12.9898 + (seed % 3) * 4.1 + p.length) * 43758.5453;
    return q - Math.floor(q);
  };
  const big = Math.max(...p.map((q) => q[2]));
  stroke(c, p, color, 0.55, seed);
  for (let i = 0; i < 9; i++) {
    const o = (i / 8) * 2 - 1;
    hair(
      o * 1.12,
      wild(i) * 3 - 1.5,
      len + wild(i + 9) * 3 - 2.4 * Math.abs(o),
      Math.max(0.5, big * 0.2),
      color,
    );
  }
  if (big > 2.6)
    for (let i = 0; i < 4; i++) {
      const a = len * (0.42 + 0.3 * wild(i + 21));
      hair(
        0.86 - i * 0.42 + 0.2 * wild(i + 33),
        a,
        a + len * (0.12 + 0.2 * wild(i + 40)),
        0.32 + 0.3 * wild(i + 50),
        SKIN,
      );
    }
}

/** Filled closed shape through points. */
export function shape(
  c: CanvasRenderingContext2D,
  pts: readonly P2[],
  color: string | CanvasGradient,
  smooth = true,
): void {
  path(c, pts, smooth);
  c.fillStyle = color;
  c.fill();
}
export function path(c: CanvasRenderingContext2D, pts: readonly P2[], smooth = true): void {
  const s = smooth ? curve(pts, 8, true) : pts;
  c.beginPath();
  s.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.closePath();
}
