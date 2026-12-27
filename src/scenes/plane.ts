import type { Ant } from '../content/types.ts';
import { clamp } from '../engine/ease.ts';
import { mul, place, type Gfx, type Mat, type Tex } from '../engine/gfx.ts';

/** Where the sky is free in the painted window, in stage pixels, and where its bars are: behind one of them nothing blinks. */
const SKY = { x: 1066, y: 262, left: 860, right: 1150 }, BARS = { x: [829, 1019], y: 402 } as const;
/** "Land a plane": a small light over the city. It goes where her antennae say, she is very strict with it. */
export class Plane {
  private at: { x: number; y: number; /** Seconds since it came, and since it began to go down. */ t: number; down: number } | null = null;
  get there(): boolean { return !!this.at; }
  come(): void { this.at ??= { x: SKY.x, y: SKY.y, t: 0, down: 0 }; }
  land(): void { if (this.at && !this.at.down) this.at.down = 0.001; }
  gone(): void { this.at = null; }
  update(dt: number, ant?: Ant): void {
    const p = this.at; if (!p) return; p.t += dt; if (p.down) { p.down += dt; p.x += 34 * dt; p.y += (40 + 230 * p.down) * dt; if (p.down > 1.6) this.at = null; return; }
    p.x = clamp(p.x + (ant === 'left' ? -74 : ant === 'right' ? 82 : 6) * dt, SKY.left, SKY.right); p.y += (3 + 5 * Math.sin(p.t * 0.8)) * dt;
  }
  /** `v` is the camera for the room, `glow` a soft white spot. */
  draw(g: Gfx, glow: Tex, v: Mat): void {
    const p = this.at; if (!p || BARS.x.some((x) => Math.abs(p.x - x) < 7) || Math.abs(p.y - BARS.y) < 7) return; const a = clamp(p.t * 1.4) * (p.down ? clamp((1.5 - p.down) * 2) : 1), b = p.t % 1.15, k = b < 0.16 ? 1.7 : b > 0.3 && b < 0.42 ? 1.3 : 0.62;
    for (const [s, q] of [[150, 0.42], [46, 1], [18, 1]]) g.sprite(glow, mul(v, place(p.x, p.y, 0, s / 256, s / 256, 128, 128)), { tint: s < 30 ? [1, 0.96, 0.9] : [1, 0.5, 0.42], alpha: q * k * a, blend: 'add' });
  }
}
