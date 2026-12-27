import { clamp, damp, smooth } from '../engine/ease.ts';
import { Mesh, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import { canvas } from './slate.ts';

/**
 * The curtains of your room, left and right of the window. They are part of the painting. When the window is open, each one is cut out of it, laid over itself and moved.
 * A curtain hangs on one side and only ever swells toward the glass, so the painted one below never shows.
 */
interface Drape { /** Where it is in the picture of the room. */ x: number; y: number; w: number; h: number; /** 1: its loose edge is on the right. */ to: 1 | -1; /** Its outline, where there is glass beside it. */ edge?: readonly (readonly [number, number])[]; far: number }
const CLOTH: readonly Drape[] = [
  { x: 640, y: 150, w: 226, h: 600, to: 1, far: 1 },
  { x: 1376, y: 480, w: 122, h: 346, to: -1, far: 0.62, edge: [[28, 4], [30, 149], [38, 257], [3, 330], [3, 346], [122, 346], [122, 0]] },
];
export class Drapes {
  private cut: { tex: Tex; mesh: Mesh }[] | null = null; private gust = 0; private open = 0; private t = 0;
  constructor(private g: Gfx, private room: Tex) {}
  /** The wind takes hold of them for a moment. */
  blow(k = 1): void { this.gust = Math.max(this.gust, k); }
  still(open: boolean): void { this.gust = 0; this.open = open ? 1 : 0; }
  update(dt: number, open: boolean): void { this.t += dt; this.open = damp(this.open, open ? 1 : 0, 0.5, dt); this.gust = Math.max(0, this.gust - dt * 0.32); }
  /** `room` goes from pixels of the picture to the stage, `paint` is the light on the wall. */
  draw(room: Mat, paint: RGB): void {
    const k = this.open * 17 + smooth(0, 1, this.gust) * 62 * (0.35 + 0.65 * this.open); if (k < 0.4) return;
    this.cut ??= CLOTH.map((d) => { const [e, c] = canvas(d.w, d.h); if (d.edge) { c.beginPath(); d.edge.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip(); } c.drawImage(this.room.src as CanvasImageSource, -d.x, -d.y); return { tex: this.g.tex(e, true), mesh: new Mesh(d.w, d.h, 12, 18) }; });
    CLOTH.forEach((d, i) => { const { tex, mesh } = this.cut![i], t = this.t * (1.5 + 1.6 * clamp(this.gust)) + i * 2.1; mesh.deform((x, y, q) => {
      const u = d.to > 0 ? x / d.w : 1 - x / d.w, v = y / d.h, hang = smooth(0.02, 0.62, v) * (1 - smooth(0.84, 1, v)), wave = 0.62 + 0.38 * Math.sin(t - v * 3.4) + 0.16 * Math.sin(t * 2.3 - v * 7 + u * 3), s = k * d.far * u ** 1.35 * hang * Math.max(0.05, wave); q.x = d.x + x + d.to * s; q.y = d.y + y - s * 0.16 * u; });
      this.g.mesh(tex, mesh, room, { tint: paint }); });
  }
}
