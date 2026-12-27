import { INK, data, dice, svg, wob, type P2, type P3 } from '../../ui/scrap.ts';
import { curve } from '../../art/brush.ts';
import { ln } from '../phone/draw.ts';
import { black, carve, dry, engrave, grain, within } from './ink.ts';

/**
 * WRAPPED UP is seen from inside. Every band is a ribbon of silk that bows around the hole through which you still see her: it touches the hole in one place and leaves the picture on both sides.
 * Only one straight ribbon is drawn. It is laid along its way in narrow slices, so a band can grow while she runs around you.
 */
const RW = 1700, RH = 250, EDGE = 40, SILK = '#f6eef2', SHADE = '#cbb8d6';
/** How the same ribbon looks deeper in the dark. */
const DEEP = ['#ffffff', '#dcd2ee', '#b3a6d8', '#7f74ae'];
/** One straight ribbon. The dark side is below: that side lies away from the hole. */
function ribbon(seed: number): string {
  const A: P2[] = [], B: P2[] = [], n = 15; for (let i = 0; i < n; i++) { const x = -30 + (i / (n - 1)) * (RW + 60); A.push([x, EDGE + 9 * wob(i, seed)]); B.push([x, RH - EDGE + 9 * wob(i, seed + 1)]); } const p = [...A, ...[...B].reverse()], at = (t: number, w: number, k: number): P3[] => A.map(([x, y], i) => [x, y + (B[i][1] - y) * t + 3 * wob(i, k), w * (0.4 + 0.8 * dice(i, k + 1))] as P3);
  // Loose threads on both sides, under and over it.
  const loose = (s: P2[], up: number, k: number): string => [0, 1, 2, 3].map((i) => { const x = 120 + i * 420 + 150 * wob(i, k), y = s[Math.min(n - 1, Math.max(0, Math.round((x / RW) * n)))][1], z = up * (12 + 22 * dice(i, k + 1)), l = 90 + 190 * dice(i, k + 2); return ln([[x, y, 3], [x + l * 0.3, y + z, 4.5], [x + l * 0.72, y + z * 0.8, 4], [x + l, y, 2]], i % 3 ? INK : SILK, i + k); }).join('');
  return svg(RW, RH, loose(A, -1, seed) + loose(B, 1, seed + 9) + carve(p, SILK, 10, seed, { shade: 40, tone: SHADE, down: [0.05, 1], deep: 74, gap: 9, width: 3, cross: 0.45 }) + within(p, dry(at(0.2, 30, seed + 2), '#ffffff', seed, 14) + dry(at(0.52, 22, seed + 4), '#e2d3e6', seed + 1, 12) + grain(A, B, 5, SHADE, 5, seed + 2, { gaps: 0.1 }) + grain(A, B, 2, INK, 2.8, seed + 3, { gaps: 0.35 })) + ln(A.map(([x, y], i) => [x, y, 8 + 5 * dice(i, seed)] as P3), INK, seed + 5) + ln(B.map(([x, y], i) => [x, y, 14 + 7 * dice(i, seed + 6)] as P3), INK, seed + 7));
}
type Way = { p: P2[]; w: number; tone: number; turn: boolean };
/** Around the hole in the middle of the picture: `a` is where the band touches it, `k` how fast it runs away from it (0 would be a ring). */
const way = (a: number, rx: number, ry: number, w: number, tone: number, i: number, k = 0.6, d = 1.3): Way => { const p: P2[] = []; for (let j = 0; j <= 40; j++) { const u = (j / 40) * 2 - 1, q = a + u * d, r = 1 + k * u * u * d * d; p.push([960 + Math.cos(q) * r * (rx + w / 2), 418 + Math.sin(q) * r * (ry + w / 2)]); } return { p: i % 2 ? p.reverse() : p, w, tone, turn: i % 2 === 1 }; };
const WAYS: Record<1 | 2 | 3, Way[]> = {
  // She is very good at corners.
  1: [[0.6, 1090, 690, 230], [2.54, 1090, 690, 230], [0.92, 980, 640, 200], [2.22, 980, 640, 200], [-0.62, 1080, 640, 210], [3.76, 1080, 640, 210]].map(([a, x, y, w], i) => way(a, x, y, w, 3, i)),
  // Arms in!
  2: [[0.12, 830, 620, 210], [3.02, 830, 620, 210], [-0.42, 850, 540, 190], [3.56, 850, 540, 190], [0.44, 760, 500, 180], [2.7, 760, 500, 180]].map(([a, x, y, w], i) => way(a, x, y, w, 2, i)),
  // At last everything but her face.
  3: [[-1.18, 790, 440, 190], [-1.96, 790, 440, 190], [1.24, 720, 450, 180], [1.9, 720, 450, 180], [-0.1, 640, 420, 170], [3.24, 640, 420, 170], [-0.82, 600, 372, 150], [3.96, 600, 372, 150], [0.74, 590, 372, 150], [2.4, 590, 372, 150]].map(([a, x, y, w], i) => way(a, x, y, w, i < 4 ? 1 : 0, i)),
};
export const LAP = { w: 1360, h: 500 }, KNEES: P2[] = [[-30, 900], [14, 560], [50, 330], [150, 190], [300, 104], [450, 84], [580, 120], [680, 156], [780, 120], [910, 82], [1060, 102], [1212, 188], [1312, 328], [1346, 560], [1390, 900]];
const LAPS: Way[] = ([[470, 420, 190], [372, 440, 170], [330, 280, 180], [226, 330, 160], [214, 150, 160], [120, 226, 150], [116, 84, 140]] as const).map(([a, b, w], i) => ({ p: curve([[-500, a + 60], [-60, a + 40], [300, a + (b - a) * 0.25 + 4], [680, (a + b) / 2 + 26], [1060, a + (b - a) * 0.75 + 2], [1420, b + 40], [1860, b + 60]], 9).map((q) => [q[0], q[1]] as P2), w, tone: i < 2 ? 2 : i < 5 ? 1 : 0, turn: false })).map((q, i) => (i % 2 ? { ...q, p: [...q.p].reverse(), turn: true } : q));
/** Your knees under it, in the dark, and the line that goes over everything. */
export const knees = (): string => svg(LAP.w, LAP.h, black(KNEES.map(([x, y]) => [680 + (x - 680) * 1.012, y - 9] as P2), 0.01, 4, { gap: 60 }) + carve(KNEES, '#5a4a86', 10, 3, { shade: 30, deep: 60 }));
export const kneeLine = (): string => svg(LAP.w, LAP.h, engrave(KNEES, { deep: 80, gap: 11, width: 3.4, cross: 0.6, seed: 4, from: 0.3 }) + ln([...KNEES].map(([x, y], i) => [x, y, 11 + 7 * dice(i, 3)] as P3), INK, 6));

const load = (s: string): Promise<HTMLCanvasElement> => new Promise((res) => { const i = new Image(), c = document.createElement('canvas'); c.width = RW; c.height = RH; i.onload = () => { c.getContext('2d')!.drawImage(i, 0, 0); res(c); }; i.onerror = () => res(c); i.src = data(s); });
/** Lays bands on two pictures: the frame around the view and your knees. */
export class Silk {
  readonly frame = document.createElement('canvas'); readonly lap = document.createElement('canvas'); private rolls: HTMLCanvasElement[] = []; private jobs: { c: CanvasRenderingContext2D; way: Way; at: number; from: number; len: number; off: number; ms: number }[] = [];
  constructor() { this.frame.width = 1920; this.frame.height = 1080; this.lap.width = LAP.w; this.lap.height = LAP.h; }
  async ready(): Promise<void> {
    const base = await load(ribbon(11)); this.rolls = DEEP.map((t, i) => { if (!i) return base; const c = document.createElement('canvas'), x = c.getContext('2d')!; c.width = RW; c.height = RH; x.drawImage(base, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = t; x.fillRect(0, 0, RW, RH); x.globalCompositeOperation = 'destination-in'; x.drawImage(base, 0, 0); return c; });
    const c = this.lap.getContext('2d')!; c.beginPath(); for (const [x, y] of curve(KNEES, 6, true)) c.lineTo(x, y); c.clip();
  }
  /** `turn` 0 is your knees, 1 to 3 is what comes after them. Returns how long it takes. */
  lay(turn: 0 | 1 | 2 | 3): number {
    const list = turn ? WAYS[turn] : LAPS, c = (turn ? this.frame : this.lap).getContext('2d')!, ms = turn ? 330 : 260, step = turn === 3 ? 125 : 150; list.forEach((w, i) => { let len = 0; for (let j = 1; j < w.p.length; j++) len += Math.hypot(w.p[j][0] - w.p[j - 1][0], w.p[j][1] - w.p[j - 1][1]); this.jobs.push({ c, way: w, at: -i * step, from: 0, len, off: (i * 397 + turn * 173) % 700, ms }); }); return list.length * step + ms;
  }
  get busy(): boolean { return this.jobs.length > 0; }
  tick(dt: number): void { for (const j of this.jobs) { j.at += dt * 1000; if (j.at <= 0) continue; const u = Math.min(1, j.at / j.ms), to = j.len * (1 - (1 - u) ** 1.6); this.slices(j, to); } this.jobs = this.jobs.filter((j) => j.at < j.ms); }
  private slices(j: { c: CanvasRenderingContext2D; way: Way; from: number; off: number; len: number }, to: number): void {
    const { p, w, tone, turn } = j.way, roll = this.rolls[tone] ?? this.rolls[0], S = 9, c = j.c; if (!roll) return; const k = w / (RH - EDGE * 2); let walked = 0, i = 1;
    while (j.from < to) {
      const s = j.from; for (; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (walked + l >= s) break; walked += l; } if (i >= p.length) { j.from = to; break; }
      const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = (s - walked) / l, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, r = Math.atan2(b[1] - a[1], b[0] - a[0]); // The side with the shade always lies away from the hole.
      if (x > -160 && x < 2080 && y > -160 && y < 1240) { c.save(); c.translate(x, y); c.rotate(r); c.scale(1, turn ? k : -k); /* To the end of the ribbon and back again: no seam. */ const L = RW - 24, q = (j.off + s) % (L * 2), u = q < L ? q : 2 * L - q; if (q < L) c.drawImage(roll, u, 0, S + 6, RH, -3, -RH / 2, S + 6, RH); else { c.scale(-1, 1); c.drawImage(roll, Math.max(0, u - S - 3), 0, S + 6, RH, -S - 3, -RH / 2, S + 6, RH); } c.restore(); } j.from += S;
    }
  }
}
