import { Spring, clamp, damp } from '../engine/ease.ts';
import { mul, place, type Draw, type Gfx, type Mat, type Tex } from '../engine/gfx.ts';
import { iris } from './face.ts';

/** The rings on a wing that look like eyes: where they are on its picture (0..1), and how big an iris fits into them, in units of the drawing. */
const RINGS = [{ u: 0.504, v: 0.256, r: 24.5, far: 10 }, { u: 0.606, v: 0.648, r: 16.5, far: 6 }] as const;

/** "Mommy has eyes on her wings." There are four. They open one after the other, they follow you, and one of them may look at the lamp instead. */
export class WingEyes {
  /** All four are open. */ open = false; /** The upper one on the lamp's side looks at the lamp. */ astray = false;
  private lids = [0, 1, 2, 3].map(() => new Spring(0, 0, 260, 0.5)); private t = 0; private off = 0; private x = 0; private y = 0; private tex: Tex[] | null = null;
  /** Only while somebody can see them. */ get seen(): boolean { return this.lids.some((l) => l.x > 0.02); }

  update(dt: number, look: { x: number; y: number } | null): void {
    if (!this.open) this.astray = false; this.t = this.open ? this.t + dt : 0; this.off = damp(this.off, this.astray ? 1 : 0, 0.09, dt); this.x = damp(this.x, clamp(look?.x ?? 0, -1, 1), 0.06, dt); this.y = damp(this.y, clamp(look?.y ?? 0, -1, 1), 0.06, dt);
    // left, right, left, right, as one counts them. Later they blink, each for itself.
    this.lids.forEach((l, i) => { l.to = this.open && this.t > i * 0.2 && Math.sin(this.t * 1.7 + i * 2.1) < 0.992 ? 1 : 0; l.step(dt); });
  }
  /** On one wing. `spot` says where a point of its picture is just now. */
  draw(g: Gfx, side: 0 | 1, m: Mat, spot: (u: number, v: number, q: { x: number; y: number }) => void, look: Draw): void {
    const pics = (this.tex ??= ([0, 1] as const).map((k) => { const e = document.createElement('canvas'); e.width = e.height = 132; const c = e.getContext('2d')!; iris(c, k, 66, 66, 60, 60, 0, 1); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(46, 42, 11, 8, -0.6, 0, 7); c.fill(); return g.tex(e); })), q = { x: 0, y: 0 };
    RINGS.forEach((r, j) => {
      const lid = this.lids[j * 2 + side].x; if (lid < 0.02) return; spot(r.u, r.v, q); const lamp = side === 0 && j === 0 ? this.off : 0, dx = this.x * (1 - lamp) - 0.78 * lamp, dy = this.y * (1 - lamp) - 0.86 * lamp, k = r.r / 60;
      g.sprite(pics[side], mul(m, place(q.x + dx * r.far, q.y + dy * r.far, 0, k * (1 - 0.1 * lamp), k * Math.max(0.06, lid) * (1 - 0.1 * lamp), 66, 66)), look);
    });
  }
}
