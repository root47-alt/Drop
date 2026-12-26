/**
 * Ink & cel renderer.
 *
 * Every drawing in the game is made of hand-placed points. This module turns those points into
 * smooth filled shapes and into ink strokes whose width changes along the line, which is what gives
 * the art its brush-pen look. Nothing here knows about the game.
 *
 * Point syntax (see `P`): "x,y x,y! x,y" where "!" marks a hard corner.
 */

export interface Pt {
  x: number;
  y: number;
  /** Hard corner: the curve does not smooth through this point. */
  c?: boolean;
}

/** A flattened curve: xy pairs plus the sample indices where hard corners sit. */
export interface Flat {
  p: number[];
  corners: number[];
  closed: boolean;
}

export type Warp = (p: Pt) => Pt;

export const INK = '#1d0f1c';

const parsed = new Map<string, Pt[]>();

/** Parse a point string. Results are cached and must not be mutated. */
export function P(s: string): Pt[] {
  let r = parsed.get(s);
  if (!r) {
    r = s
      .trim()
      .split(/\s+/)
      .map((tok) => {
        const c = tok.endsWith('!');
        const [x, y] = (c ? tok.slice(0, -1) : tok).split(',').map(Number);
        if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error(`Bad point "${tok}" in "${s}"`);
        return c ? { x, y, c } : { x, y };
      });
    parsed.set(s, r);
  }
  return r;
}

export const mapPts = (pts: Pt[], f: Warp): Pt[] => pts.map((p) => ({ ...f(p), c: p.c }));
export const mirrorX = (pts: Pt[], cx = 0): Pt[] => pts.map((p) => ({ x: 2 * cx - p.x, y: p.y, c: p.c })).reverse();
export const lerpPts = (a: Pt[], b: Pt[], t: number): Pt[] =>
  a.map((p, i) => ({ x: p.x + (b[i].x - p.x) * t, y: p.y + (b[i].y - p.y) * t, c: p.c }));

/** Join a right-hand half outline (top to bottom) with its mirror image into one closed outline. */
export function symmetric(half: Pt[], cx = 0): Pt[] {
  const m = mirrorX(half, cx);
  const first = half[0];
  const last = half[half.length - 1];
  const left = m.slice(Math.abs(last.x - cx) < 0.01 ? 1 : 0, Math.abs(first.x - cx) < 0.01 ? -1 : undefined);
  return [...half, ...left];
}

const hypot = Math.hypot;

/** Smooth curve through the points, flattened to short line segments. */
export function flatten(pts: Pt[], closed: boolean, step = 5, k = 0.36): Flat {
  const n = pts.length;
  const out: number[] = [];
  const corners: number[] = [];
  if (n === 0) return { p: out, corners, closed };
  const segs = closed ? n : n - 1;
  const at = (i: number) => pts[((i % n) + n) % n];
  const dir = (i: number): [number, number] | null => {
    const p = at(i);
    if (p.c) return null;
    if (!closed && (i === 0 || i === n - 1)) return null;
    const a = at(i - 1);
    const b = at(i + 1);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l = hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  };
  for (let i = 0; i < segs; i++) {
    const p0 = at(i);
    const p1 = at(i + 1);
    const len = hypot(p1.x - p0.x, p1.y - p0.y);
    const d0 = dir(i);
    const d1 = dir(closed ? i + 1 : i + 1);
    let c1x: number, c1y: number, c2x: number, c2y: number;
    if (d1) {
      c2x = p1.x - d1[0] * len * k;
      c2y = p1.y - d1[1] * len * k;
    } else {
      c2x = p1.x;
      c2y = p1.y;
    }
    if (d0) {
      c1x = p0.x + d0[0] * len * k;
      c1y = p0.y + d0[1] * len * k;
    } else {
      c1x = p0.x + (c2x - p0.x) * k;
      c1y = p0.y + (c2y - p0.y) * k;
    }
    if (!d1) {
      c2x = p1.x + (c1x - p1.x) * k;
      c2y = p1.y + (c1y - p1.y) * k;
    }
    if (p0.c || (!closed && i === 0)) corners.push(out.length / 2);
    const m = Math.max(1, Math.ceil((len * 1.08) / step));
    for (let j = 0; j < m; j++) {
      const t = j / m;
      const u = 1 - t;
      const a = u * u * u;
      const b = 3 * u * u * t;
      const c = 3 * u * t * t;
      const d = t * t * t;
      out.push(a * p0.x + b * c1x + c * c2x + d * p1.x, a * p0.y + b * c1y + c * c2y + d * p1.y);
    }
  }
  if (!closed) {
    corners.push(out.length / 2);
    out.push(pts[n - 1].x, pts[n - 1].y);
  }
  return { p: out, corners, closed };
}

/** Add a flattened curve to the current path. */
export function trace(ctx: CanvasRenderingContext2D, f: Flat): void {
  const p = f.p;
  if (p.length < 4) return;
  ctx.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  if (f.closed) ctx.closePath();
}

/** Cheap repeatable noise in [-1, 1]. */
export function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}
function smoothNoise(x: number, seed: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(i + seed * 57.3) * (1 - u) + hash(i + 1 + seed * 57.3) * u;
}

/** Emit one variable-width ribbon for samples [from, to] into the current path, with round ends. */
function ribbon(ctx: CanvasRenderingContext2D, p: number[], from: number, to: number, width: (i: number) => number, wrap = 0): void {
  const n = to - from;
  if (n < 1) return;
  const L: number[] = [];
  const R: number[] = [];
  const idx = (i: number) => (wrap ? ((i % wrap) + wrap) % wrap : i) * 2;
  for (let i = from; i <= to; i++) {
    const a = idx(i === from ? i : i - 1);
    const b = idx(i === to ? i : i + 1);
    let dx = p[b] - p[a];
    let dy = p[b + 1] - p[a + 1];
    const l = hypot(dx, dy) || 1;
    dx /= l;
    dy /= l;
    const c = idx(i);
    const w = Math.max(0, width(i)) / 2;
    L.push(p[c] + dy * w, p[c + 1] - dx * w);
    R.push(p[c] - dy * w, p[c + 1] + dx * w);
  }
  ctx.moveTo(L[0], L[1]);
  for (let i = 2; i < L.length; i += 2) ctx.lineTo(L[i], L[i + 1]);
  const e = idx(to);
  const we = Math.max(0, width(to)) / 2;
  if (we > 0.4) {
    const a = Math.atan2(L[L.length - 1] - p[e + 1], L[L.length - 2] - p[e]);
    ctx.arc(p[e], p[e + 1], we, a, a + Math.PI, false);
  }
  for (let i = R.length - 2; i >= 0; i -= 2) ctx.lineTo(R[i], R[i + 1]);
  const s = idx(from);
  const ws = Math.max(0, width(from)) / 2;
  if (ws > 0.4) {
    const a = Math.atan2(R[1] - p[s + 1], R[0] - p[s]);
    ctx.arc(p[s], p[s + 1], ws, a, a + Math.PI, false);
  }
  ctx.closePath();
}

export interface StrokeOpts {
  /** Full width in local units. */
  w?: number;
  /** Width factor at the start, 0..1+. */
  a?: number;
  /** Width factor at the end, 0..1+. */
  b?: number;
  color?: string;
  /** Extra round blob at the start, as a factor of w. */
  dot?: number;
}

export interface ShapeOpts {
  fill?: string | CanvasGradient | CanvasPattern | null;
  /** Contour width; 0 for no contour. */
  line?: number;
  ink?: string;
  /** How much heavier the contour gets on the lower right, 0..1. */
  weight?: number;
  /** Paint inside the shape, clipped to it, before the contour is drawn. */
  inside?: (() => void) | null;
  closed?: boolean;
  k?: number;
}

/**
 * A drawing surface with ink defaults. `boil` changes a few times per second to make the lines
 * tremble like redrawn animation frames.
 */
export class Brush {
  line = 4;
  ink = INK;
  boil = 0;
  boilAmp = 0;
  step = 5;
  warp: Warp | null = null;

  constructor(public ctx: CanvasRenderingContext2D) {}

  private prep(pts: Pt[] | string): Pt[] {
    let q = typeof pts === 'string' ? P(pts) : pts;
    if (this.warp) q = mapPts(q, this.warp);
    if (this.boilAmp > 0) {
      const s = this.boil * 13.7;
      const A = this.boilAmp;
      q = q.map((p, i) => ({ x: p.x + hash(i * 3.1 + s + p.y * 0.01) * A, y: p.y + hash(i * 5.3 + s + 71 + p.x * 0.01) * A, c: p.c }));
    }
    return q;
  }

  flat(pts: Pt[] | string, closed = true, k?: number): Flat {
    return flatten(this.prep(pts), closed, this.step, k);
  }

  /** Filled shape with an ink contour. */
  shape(pts: Pt[] | string, o: ShapeOpts = {}): Flat {
    const { ctx } = this;
    const f = this.flat(pts, o.closed ?? true, o.k);
    ctx.beginPath();
    trace(ctx, f);
    if (o.fill !== null) {
      ctx.fillStyle = o.fill ?? '#fff';
      ctx.fill();
    }
    if (o.inside) {
      ctx.save();
      ctx.clip();
      const w = this.warp;
      o.inside();
      this.warp = w;
      ctx.restore();
    }
    const lw = o.line ?? this.line;
    if (lw > 0) this.contour(f, lw, o.ink ?? this.ink, o.weight ?? 0.55);
    return f;
  }

  /** Plain fill, no contour. */
  fill(pts: Pt[] | string, color: string | CanvasGradient, k?: number): void {
    const { ctx } = this;
    ctx.beginPath();
    trace(ctx, this.flat(pts, true, k));
    ctx.fillStyle = color;
    ctx.fill();
  }

  /** Run `draw` clipped to a shape. */
  clip(pts: Pt[] | string, draw: () => void): void {
    const { ctx } = this;
    ctx.save();
    ctx.beginPath();
    trace(ctx, this.flat(pts, true));
    ctx.clip();
    draw();
    ctx.restore();
  }

  /** Ink contour around a flattened curve, heavier on the lower right. */
  contour(f: Flat, w: number, color = this.ink, weight = 0.55): void {
    const { ctx } = this;
    const p = f.p;
    const n = p.length / 2;
    if (n < 3) return;
    const seed = this.boil * 3.3;
    const width = (i: number) => {
      const a = ((((i - 1) % n) + n) % n) * 2;
      const b = ((((i + 1) % n) + n) % n) * 2;
      const dx = p[b] - p[a];
      const dy = p[b + 1] - p[a + 1];
      const l = hypot(dx, dy) || 1;
      // Outward normal is unknown without winding, so use |lean| towards the lower-right diagonal.
      const lean = Math.abs((dy / l) * 0.6 - (dx / l) * 0.8);
      return w * (1 - weight * 0.5 + weight * lean + 0.16 * smoothNoise(i * 0.09, seed + n));
    };
    ctx.beginPath();
    if (f.closed) {
      const cs = f.corners;
      if (cs.length === 0) {
        ribbon(ctx, p, 0, n, width, n);
      } else {
        for (let i = 0; i < cs.length; i++) {
          const from = cs[i];
          const to = i + 1 < cs.length ? cs[i + 1] : cs[0] + n;
          ribbon(ctx, p, from, to, width, n);
        }
      }
    } else {
      ribbon(ctx, p, 0, n - 1, width);
    }
    ctx.fillStyle = color;
    ctx.fill('nonzero');
  }

  /** Tapered ink stroke along an open curve. */
  stroke(pts: Pt[] | string, o: StrokeOpts = {}): void {
    const { ctx } = this;
    const f = this.flat(pts, false);
    const n = f.p.length / 2;
    if (n < 2) return;
    const w = o.w ?? this.line;
    const a = o.a ?? 0.25;
    const b = o.b ?? 0;
    const seed = this.boil * 1.7 + n;
    const width = (i: number) => {
      const t = i / (n - 1);
      const base = Math.max(a * (1 - t) + b * t, Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.75);
      const cap = t < 0.5 ? Math.max(a, base) : base;
      return w * cap * (1 + 0.1 * smoothNoise(i * 0.12, seed));
    };
    ctx.beginPath();
    ribbon(ctx, f.p, 0, n - 1, width);
    if (o.dot) {
      ctx.moveTo(f.p[0] + (w * o.dot) / 2, f.p[1]);
      ctx.arc(f.p[0], f.p[1], (w * o.dot) / 2, 0, Math.PI * 2);
    }
    ctx.fillStyle = o.color ?? this.ink;
    ctx.fill('nonzero');
  }

  ellipse(x: number, y: number, rx: number, ry: number, color: string, rot = 0): void {
    const { ctx } = this;
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  ring(x: number, y: number, rx: number, ry: number, w: number, color: string): void {
    const { ctx } = this;
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2);
    ctx.lineWidth = w;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  /** Points of an ellipse, for shapes that need an ink contour. */
  static oval(x: number, y: number, rx: number, ry: number, n = 10, rot = 0): Pt[] {
    const r: Pt[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const u = Math.cos(a) * rx;
      const v = Math.sin(a) * ry;
      r.push({ x: x + u * Math.cos(rot) - v * Math.sin(rot), y: y + u * Math.sin(rot) + v * Math.cos(rot) });
    }
    return r;
  }

  /** Draw in a moved / rotated / scaled local space. */
  at(x: number, y: number, draw: () => void, rot = 0, sx = 1, sy = sx): void {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
    draw();
    ctx.restore();
  }
}
