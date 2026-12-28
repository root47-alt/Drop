import { OPEN_HAND } from '../art/bighands.ts';
import { smudge } from '../art/brush.ts';
import { LIP, lips } from '../art/face.ts';
import { bitmap, loadLips } from '../art/load.ts';
import type { Lumi } from '../art/lumi.ts';
import { clamp, lerp, smooth } from '../engine/ease.ts';
import { apply, mul, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import { canvas, lie } from './slate.ts';
import { Sleeve } from './sleeve.ts';

/**
 * Night 6: the smile comes off. Her right hand lets go of the cards and wipes her eyes, as one does after a good laugh, and then the rest of her face. You see the inner side of it.
 * Then it falls on the table. Now its back is on top, and there it is.
 */
/** The paintings (cards/palm.webp and cards/inner.webp): the hand from both sides, its fingers down. This is the middle of the hand. */
const HAND = { w: OPEN_HAND.w, h: OPEN_HAND.h, x: OPEN_HAND.middle[0], y: OPEN_HAND.middle[1] } as const;
/** When it is where, in seconds: at her eyes, past them, at the corner of her mouth, past it, on the table. */
const AT = { eyes: 0.32, wiped: 0.78, corner: 0.98, off: 1.38, down: 1.92, turned: 0.46, home: 0.4 } as const;
/** Where it comes to lie, on the table as it is seen from above: left of her cards. */
const REST = [512, 66] as const;
interface Pose { x: number; y: number; r: number; k: number; /** Lying on the table it is lower than wide, like everything there. */ s: number; /** 1 = the back is up and the fingers point to you, -1 = the inner side, fingers up, 0 = you look at the edge. */ c: number }

export class Offhand {
  private t = -1; private turned = -1; private left = -1; private took = false; private back_: Tex | null = null; private inner: Tex | null = null; private asked = false; private readonly sleeve: Sleeve;
  constructor(private g: Gfx, private lumi: Lumi) { this.sleeve = new Sleeve(g, lumi); }
  get busy(): boolean { return this.t >= 0; }
  /** 0 to 1: how much of that hand is away from the cards. */ get a(): number { return this.t < 0 ? 0 : this.left >= 0 ? 1 - smooth(0.12, AT.home, this.left) : smooth(0, 0.16, this.t); }
  wipe(): void { this.make(); this.t = 0; this.turned = this.left = -1; this.took = false; }
  /** Whoever reads fast sees it fall at least. */
  hurry(): void { if (this.busy) this.t = Math.max(this.t, AT.off); }
  /** It turns over where it lies, so that the smile looks at the table. */
  turn(): void { if (!this.busy || this.turned >= 0) return; this.t = Math.max(this.t, AT.down); this.turned = 0; }
  /** Back to the cards. */
  home(): void { if (this.busy && this.left < 0) { this.t = Math.max(this.t, AT.down); this.left = 0; } }
  stop(): void { this.t = this.turned = this.left = -1; }
  /** True once: this moment it has taken the mouth with it. */
  update(dt: number): boolean {
    if (this.t < 0) return false; this.t += dt; if (this.turned >= 0) this.turned += dt; if (this.left >= 0 && (this.left += dt) > AT.home) { this.stop(); return false; } if (this.took || this.t < (AT.corner + AT.off) / 2) return false; return (this.took = true);
  }
  private where(cam: Mat, table: Mat): Pose {
    const L = this.lumi, t = this.t, z = cam[0] / 1.16, H = L.at(cam, 566 - L.hold.x - 24, L.hold.y + 20), E = L.at(cam, 566, 388), M = L.at(cam, 566, 454), T = apply(table, ...lie(...REST)), up = { r: 0.5, k: 0.37 * z, c: -1, s: 1 }, go = (a: readonly number[], b: readonly number[], p: number): [number, number] => [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
    const eyes = [E[0] - 92 * z, E[1] + 26 * z], past = [E[0] + 78 * z, E[1] + 30 * z], corner = [M[0] - 76 * z, M[1] + 4 * z], off = [M[0] + 82 * z, M[1] + 2 * z]; let x: number, y: number;
    if (t < AT.eyes) [x, y] = go(H, eyes, smooth(0, AT.eyes, t)); else if (t < AT.wiped) { [x, y] = go(eyes, past, smooth(AT.eyes, AT.wiped, t)); y -= 14 * z * Math.sin((Math.PI * (t - AT.eyes)) / (AT.wiped - AT.eyes)); } else if (t < AT.corner) [x, y] = go(past, corner, smooth(AT.wiped, AT.corner, t)); else if (t < AT.off) { [x, y] = go(corner, off, smooth(AT.corner, AT.off, t)); y += 10 * z * Math.sin((Math.PI * (t - AT.corner)) / (AT.off - AT.corner)); }
    else { const p = clamp((t - AT.off) / (AT.down - AT.off)), q = smooth(0, 1, p); x = lerp(off[0], T[0], q); y = lerp(off[1], T[1], p * p); const down = { x, y, r: lerp(0.5, 0.94, q), k: lerp(0.37, 0.57, q) * z, c: lerp(-1, 1, smooth(0.25, 0.95, p)), s: lerp(1, 0.8, q) }; if (this.left < 0) return down; const b = smooth(0, AT.home, this.left); return { ...down, x: lerp(x, H[0], b), y: lerp(y, H[1], b) - 60 * Math.sin(Math.PI * b), k: lerp(down.k, 0.34 * z, b) }; }
    return { x, y, ...up };
  }
  /** Twice in every picture: held up it is behind her cards, on the table it lies on top of everything. */
  draw(cam: Mat, table: Mat, tint: RGB, onTable: boolean): void {
    const a = this.a; if (a < 0.02) return; const p = this.where(cam, table); if (p.c >= 0 !== onTable) return; const f = this.turned < 0 ? 1 : lerp(1, -1, smooth(0, AT.turned, this.turned)), hop = this.turned < 0 ? 0 : 34 * Math.sin(Math.PI * clamp(this.turned / AT.turned)), c = Math.abs(p.c) < 0.05 ? 0.05 : p.c, wide = Math.abs(f) < 0.06 ? 0.06 : f, y = p.y - hop, d = (HAND.y - OPEN_HAND.sleeve[1]) * p.k * c, t = p.c < 0 !== f < 0 ? this.inner : this.back_;
    if (!t) return; const at = (dx: number, dy: number): Mat => mul(place(p.x + dx, y + dy, 0, 1, p.s), place(0, 0, p.r, p.k * wide, p.k * c, HAND.x, HAND.y)), rims = this.lumi.light.rims.map((q) => ({ ...q, k: q.k * 0.7 }));
    if (onTable) this.g.sprite(t, at(9, 13 + hop * 0.7), { alpha: a * 0.34, tint: [0, 0, 0] }); this.g.sprite(t, at(0, 0), { alpha: a, tint: tint.map((v) => v * (p.c < 0 ? 0.97 : 0.92)) as RGB, rims });
    const up = Math.sign(c); this.sleeve.draw(cam, -1, { x: p.x + Math.sin(p.r) * d, y: y - Math.cos(p.r) * d * p.s, width: OPEN_HAND.sleeveWidth * p.k, back: [Math.sin(p.r) * up, -Math.cos(p.r) * up] }, a, tint);
  }
  private make(): void {
    if (this.asked) return; this.asked = true; void Promise.all([bitmap('cards/palm.webp'), bitmap('cards/inner.webp'), loadLips()]).then(([back, inner]) => { this.back_ = this.g.tex(smiling(back), true); this.inner = this.g.tex(inner, true); }).catch(() => {});
  }
}

/** The smile, a little smeared, on the back of the hand. It is the one from her face, corners and all. */
function smiling(b: ImageBitmap): HTMLCanvasElement {
  const [e, c] = canvas(HAND.w, HAND.h); c.drawImage(b, 0, 0); c.translate(HAND.x, HAND.y - 6); c.rotate(-0.9); /* the hand lies aslant, the smile does not */ c.globalAlpha = 0.16; for (let i = 0; i < 6; i++) smudge(c, [[-40 + i * 6, 2 + i * 3, 7], [36 + i * 7, 10 - i * 4, 12], [104 + i * 3, -14 - i * 6, 2]], LIP, i + 1); c.globalAlpha = 1; lips(c, 'smile', 0, 0, 1.75, 1.95); return e;
}
