import { curve, type P2 } from '../art/brush.ts';
import type { Sketch } from '../content/types.ts';
import { lerp } from '../engine/ease.ts';

/** A line of a drawing. `sharp` = with corners. `rest` = how long she looks up before the next one. */
interface Line { p: readonly P2[]; sharp?: true; rest?: number }
/** A card in your hand, the one in the middle at 0. */
const card = (i: number, rest = 0.06): Line => { const a = i * 0.32, at = (x: number, r: number): P2 => [198 + Math.sin(a) * r + Math.cos(a) * x, 64 - Math.cos(a) * r + Math.sin(a) * x]; return { p: [at(-13, 58), at(-13, 108), at(13, 108), at(13, 58), at(-14, 57)], sharp: true, rest }; };
/** What she draws, seen from above, zero between your eyes. You: hair that has not slept, eyes that have not slept, five cards. */
const ART: Record<Sketch, readonly Line[]> = {
  you: [
    { p: [[-53, -46], [-58, -14], [-46, 22], [-22, 45], [1, 50], [24, 45], [47, 21], [58, -16], [53, -48]], rest: 0.6 },
    { p: [[-56, -30], [-76, -56], [-57, -58], [-68, -87], [-39, -76], [-33, -106], [-10, -82], [9, -109], [22, -83], [51, -101], [49, -71], [74, -68], [57, -32]], sharp: true, rest: 0.1 },
    { p: [[-40, -60], [-30, -39], [-16, -60], [-3, -36], [11, -60], [25, -40], [38, -61]], sharp: true, rest: 0.6 },
    { p: [[-24, -19], [-24, -7]], rest: 0.1 }, { p: [[24, -19], [24, -7]], rest: 0.12 }, { p: [[-35, 5], [-25, 10], [-14, 6]], rest: 0.08 }, { p: [[14, 6], [25, 10], [35, 5]], rest: 0.6 }, { p: [[-10, 28], [1, 29], [12, 27]], rest: 0.3 },
    { p: [[-32, 46], [-50, 57], [-92, 67], [-112, 98]], rest: 0.08 }, { p: [[32, 46], [50, 57], [98, 74], [140, 78], [176, 58], [196, 30]], rest: 0.5 },
    card(-2), card(-1), card(0), card(1), card(2, 0.3),
  ],
  lamp: [
    { p: [[-196, -96], [-195, -78]], rest: 0.08 }, { p: [[-220, -44], [-208, -76], [-182, -76], [-170, -44], [-222, -43]], sharp: true, rest: 0.1 }, { p: [[-206, -40], [-196, -27], [-185, -40]], rest: 0.1 }, { p: [[-216, -26], [-228, -14]], rest: 0.05 }, { p: [[-195, -16], [-195, 0]], rest: 0.05 }, { p: [[-174, -26], [-162, -14]], rest: 0.3 },
  ],
};
/** How big the patch of dust is for it. The table is seen from low above, so everything in it is drawn taller. */
export const PATCH = { w: 760, h: 336, x: 350, y: 158, tall: 1.34 } as const;
const SPEED = 820, FAT = 7;

/** A drawing that grows line by line under her finger. */
export class Doodle {
  private lines: { p: P2[]; from: number; to: number; next: number }[] = []; private t = 0; private end = 0; private pace = 1; private drawn = false;
  /** `ground` is the dust without anything in it. */
  constructor(private ground: HTMLCanvasElement) {}
  /** One more thing on the same patch. What is not finished yet is, now. */
  add(x: Sketch): void {
    this.t = this.end; this.pace = 1; ART[x].forEach((l, i) => {
      const q = l.p.map(([a, b]): P2 => [PATCH.x + a, PATCH.y + b * PATCH.tall]), s = l.sharp ? q.flatMap((a, k) => (k ? Array.from({ length: 6 }, (_, j): P2 => [lerp(q[k - 1][0], a[0], (j + 1) / 6), lerp(q[k - 1][1], a[1], (j + 1) / 6)]) : [a])) : (curve(q, 7) as unknown as P2[]);
      const p = s.map(([a, b], k): P2 => [a + 1.2 * Math.sin(k * 0.7 + i * 5), b + 1.2 * Math.cos(k * 0.9 + i * 3)]), long = p.reduce((n, a, k) => (k ? n + Math.hypot(a[0] - p[k - 1][0], a[1] - p[k - 1][1]) : 0), 0), from = this.end, to = from + 0.07 + long / SPEED; this.end = to + (l.rest ?? 0.1); this.lines.push({ p, from, to, next: this.end });
    });
  }
  finish(): void { this.t = this.end; }
  /** The line about it has been read: she draws the rest much faster. */
  hurry(): void { this.pace = 7; }
  /** True when there is something new to paint. */
  step(dt: number): boolean { if (this.t >= this.end) { if (this.drawn) return false; this.drawn = true; return true; } this.t = Math.min(this.end, this.t + dt * this.pace); this.drawn = false; return true; }
  /** Where her finger is, in pixels of the patch. `up`: she compares it with the original. */
  get tip(): { x: number; y: number; up: boolean } | null {
    if (this.t >= this.end) return null; const i = this.lines.findIndex((l) => this.t < l.next), l = this.lines[i]; if (!l) return null; if (this.t < l.to) { const [x, y] = l.p[this.reach(l)]; return { x, y, up: false }; }
    const n = this.lines[i + 1]?.p[0] ?? l.p.at(-1)!, a = l.p.at(-1)!, k = (this.t - l.to) / (l.next - l.to); return { x: lerp(a[0], n[0], k), y: lerp(a[1], n[1], k), up: l.next - l.to > 0.3 && k < 0.8 };
  }
  private reach(l: { p: P2[]; from: number; to: number }): number { return Math.min(l.p.length - 1, Math.max(0, Math.round(((this.t - l.from) / (l.to - l.from)) * (l.p.length - 1)))); }
  /** The dust, and every furrow so far: a small bright bank on both sides, and bare wood between them. */
  paint(c: CanvasRenderingContext2D): void {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.drawImage(this.ground, 0, 0); c.lineCap = c.lineJoin = 'round'; const all = (dx: number, dy: number): void => { for (const l of this.lines) { if (this.t < l.from) break; c.beginPath(); for (let i = 0, n = this.reach(l); i <= n; i++) c.lineTo(l.p[i][0] + dx, l.p[i][1] + dy); c.stroke(); } };
    c.strokeStyle = 'rgba(255,248,220,.78)'; c.lineWidth = FAT + 8; all(1.5, 2.5); c.globalCompositeOperation = 'destination-out'; c.strokeStyle = '#000'; c.lineWidth = FAT; all(0, 0); c.globalCompositeOperation = 'source-over'; c.strokeStyle = 'rgba(16,8,24,.66)'; all(0, 0); c.restore();
  }
}
