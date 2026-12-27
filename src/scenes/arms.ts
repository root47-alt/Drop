import { shape, stroke } from '../art/brush.ts';
import type { CardArt } from '../art/cards.ts';
import type { Lumi } from '../art/lumi.ts';
import { clamp, damp, lerp, smooth } from '../engine/ease.ts';
import { Mesh, apply, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import { canvas, lie } from './slate.ts';

/**
 * Her arms over the table. The paintings are hands with a lace cuff. The black silk between her shoulder and the cuff is drawn here, with an elbow in it, so that a hand belongs to somebody.
 */
const WHITE = '#f4f0f6', PINK = '#e2569a';
interface Stroke { side: 1 | -1; /** The way of the hand across the table, as it is seen from above. */ from: number; to: number; now: number }
export class Arms {
  private silk: Tex | null = null; private mesh = new Mesh(1, 1, 3, 40); private t = -1; private strokes: Stroke[] = []; private a = 0;
  constructor(private g: Gfx, private art: CardArt, private lumi: Lumi) {}
  /** She wipes the table, with one arm from left to right or with both, from the middle to the sides. */
  get busy(): boolean { return this.t >= 0; }
  wipe(both: boolean): void { this.t = 0; this.strokes = both ? [{ side: 1, from: 980, to: 1700, now: 980 }, { side: -1, from: 940, to: 220, now: 940 }] : [{ side: 1, from: 200, to: 1700, now: 200 }]; }
  stop(): void { this.t = -1; this.a = 0; }
  /** Where the hands are, for her eyes: -1 left .. 1 right. With two hands she looks at the right one. */ get eye(): number | null { return this.t >= 0 && this.t < 1.3 ? clamp((this.strokes[0].now - 960) / 620, -1, 1) : null; }
  /** `rub` is told where a hand has been since the last picture, `done` when it is over. */
  update(dt: number, rub: (from: number, to: number, side: number) => void, done: () => void): void {
    this.a = damp(this.a, this.t >= 0 && this.t < 1.25 ? 1 : 0, 0.07, dt); if (this.t < 0) return; this.t += dt; const e = smooth(0.16, 1.25, this.t); for (const s of this.strokes) { const x = lerp(s.from, s.to, e); if (x !== s.now) rub(s.now, x, s.side); s.now = x; } if (this.t > 1.5) { this.t = -1; done(); }
  }
  /** `cam` is the camera for her, `table` the one for the table. */
  draw(cam: Mat, table: Mat, tint: RGB): void {
    if (this.a < 0.02) return; const t = this.art.palm, e = smooth(0.16, 1.25, this.t < 0 ? 9 : this.t); for (const s of this.strokes) {
      const [x, y] = apply(table, ...lie(s.now, 196 + 70 * Math.sin(Math.PI * e))), [ax] = this.shoulder(cam, s.side), far = ((ax - x) * s.side) / 700, r = s.side * clamp(0.12 + 0.95 * far, -0.75, 1.15), k = 0.36, q = this.lumi.light.rims.map((z) => ({ ...z, k: z.k * 0.7 }));
      this.sleeve(cam, x + Math.sin(r) * 196, y - Math.cos(r) * 196, s.side, this.a, tint, 176); if (!t) continue; const at = (dx: number, dy: number): Mat => place(x + dx, y + dy, r, k * -s.side /* thumbs inside */, k * 0.94, t.w / 2, t.h * 0.7); this.g.sprite(t, at(10, 14), { alpha: this.a * 0.32, tint: [0, 0, 0] }); this.g.sprite(t, at(0, 0), { alpha: this.a, tint: tint.map((v) => v * 0.86) as RGB, rims: q });
    }
  }
  private shoulder(cam: Mat, side: number): [number, number] { return this.lumi.at(cam, 566 + side * 168, 640); }
  /** From her shoulder over the elbow to a cuff at x, y on the stage. */
  sleeve(cam: Mat, x: number, y: number, side: number, alpha: number, tint: RGB, cuff = 98): void {
    const t = (this.silk ??= this.g.tex(silk(), true)), [ax, ay] = this.shoulder(cam, side), d = Math.hypot(x - ax, y - ay), bend = lerp(150, 70, clamp(d / 420)), bx = (side > 0 ? Math.max(ax, x) : Math.min(ax, x)) * 0.6 + ((ax + x) / 2) * 0.4 + side * bend * 0.7, by = Math.max(ay, y) + bend * 0.62, at = (p: number): [number, number] => { const m = 1 - p; return [m * m * ax + 2 * m * p * bx + p * p * x, m * m * ay + 2 * m * p * by + p * p * y]; };
    this.mesh.deform((u, v, q) => { const [px, py] = at(v), [qx, qy] = at(v + 0.02), dx = qx - px, dy = qy - py, l = Math.hypot(dx, dy) || 1, half = (0.5 - u) * side * lerp(176, cuff, smooth(0, 0.8, v)); q.x = px - (dy / l) * half; q.y = py + (dx / l) * half; });
    this.g.mesh(t, this.mesh, [1, 0, 0, 1, 0, 0], { alpha, tint, rims: this.lumi.light.rims.map((e) => ({ ...e, k: e.k * 0.6 })) });
  }
}
/** A sleeve of black silk, its shoulder at the top: solid black like the painted ones, with the same few white folds and a pink one. */
function silk(): HTMLCanvasElement {
  const [e, c] = canvas(200, 520); shape(c, [[14, 0], [186, 0], [190, 150], [178, 300], [184, 430], [172, 520], [30, 520], [18, 420], [24, 280], [8, 140]], '#000000');
  const folds: [x: number, y: number, long: number, bend: number, width: number, ink: string][] = [[52, 90, 120, 20, 3.6, WHITE], [136, 170, 96, -16, 3.2, WHITE], [70, 330, 84, 14, 3, WHITE], [150, 60, 74, 12, 2.6, PINK], [44, 250, 60, -10, 2.4, PINK]];
  for (const [x, y, long, bend, width, ink] of folds) stroke(c, [[x, y, 0.4], [x + bend, y + long * 0.5, width], [x + bend * 0.4, y + long, 0.4]], ink, 0.5, x);
  return e;
}
