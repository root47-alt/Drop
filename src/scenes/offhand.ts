import { INK, shape, stroke, type P2, type P3 } from '../art/brush.ts';
import { LIP, lips, smudge } from '../art/face.ts';
import { bitmap, loadLips } from '../art/load.ts';
import type { Lumi } from '../art/lumi.ts';
import { clamp, lerp, smooth } from '../engine/ease.ts';
import { apply, mul, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import type { Arms } from './arms.ts';
import { canvas, lie } from './slate.ts';

/**
 * Night 6: the smile comes off. Her right hand lets go of the cards and wipes her eyes, as one does after a good laugh, and then the rest of her face. You see the inner side of it.
 * Then it falls on the table. Now its back is on top, and there it is.
 */
/** The painting (cards/palm.webp): a black sleeve, a lace cuff, the back of a hand, its fingers down. This is the middle of that back. */
const HAND = { w: 518, h: 900, x: 272, y: 505 } as const;
/** When it is where, in seconds: at her eyes, past them, at the corner of her mouth, past it, on the table. */
const AT = { eyes: 0.32, wiped: 0.78, corner: 0.98, off: 1.38, down: 1.92, turned: 0.46, home: 0.4 } as const;
/** Where it comes to lie, on the table as it is seen from above: left of her cards. */
const REST = [512, 66] as const;
interface Pose { x: number; y: number; r: number; k: number; /** Lying on the table it is lower than wide, like everything there. */ s: number; /** 1 = the back is up and the fingers point to you, -1 = the inner side, fingers up, 0 = you look at the edge. */ c: number }

export class Offhand {
  private t = -1; private turned = -1; private left = -1; private took = false; private back_: Tex | null = null; private inner: Tex | null = null; private asked = false;
  constructor(private g: Gfx, private lumi: Lumi, private arms: Arms) {}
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
    const a = this.a; if (a < 0.02) return; const p = this.where(cam, table); if (p.c >= 0 !== onTable) return; const f = this.turned < 0 ? 1 : lerp(1, -1, smooth(0, AT.turned, this.turned)), hop = this.turned < 0 ? 0 : 34 * Math.sin(Math.PI * clamp(this.turned / AT.turned)), c = Math.abs(p.c) < 0.05 ? 0.05 : p.c, wide = Math.abs(f) < 0.06 ? 0.06 : f, y = p.y - hop, d = 440 * p.k * c, t = p.c < 0 !== f < 0 ? this.inner : this.back_;
    this.arms.sleeve(cam, p.x + Math.sin(p.r) * d, y - Math.cos(p.r) * d * p.s, -1, a, tint, 176 * (p.k / 0.36)); if (!t) return; const at = (dx: number, dy: number): Mat => mul(place(p.x + dx, y + dy, 0, 1, p.s), place(0, 0, p.r, p.k * wide, p.k * c, HAND.x, HAND.y)), rims = this.lumi.light.rims.map((q) => ({ ...q, k: q.k * 0.7 }));
    if (onTable) this.g.sprite(t, at(9, 13 + hop * 0.7), { alpha: a * 0.34, tint: [0, 0, 0] }); this.g.sprite(t, at(0, 0), { alpha: a, tint: tint.map((v) => v * (p.c < 0 ? 0.97 : 0.92)) as RGB, rims });
  }
  private make(): void {
    if (this.asked) return; this.asked = true; void Promise.all([bitmap('cards/palm.webp'), loadLips()]).then(([b]) => { this.back_ = this.g.tex(smiling(b), true); this.inner = this.g.tex(palmUp(b), true); }).catch(() => {});
  }
}

const copy = (b: ImageBitmap): [HTMLCanvasElement, CanvasRenderingContext2D] => { const [e, c] = canvas(HAND.w, HAND.h); c.beginPath(); c.ellipse(258, 158, 256, 146, 0, Math.PI, 0); c.lineTo(HAND.w, HAND.h); c.lineTo(0, HAND.h); c.clip(); /* the sleeve ends round, not with the edge of the picture */ c.drawImage(b, 0, 0); return [e, c]; };
/** The smile, a little smeared, on the back of the hand. It is the one from her face, corners and all. */
function smiling(b: ImageBitmap): HTMLCanvasElement {
  const [e, c] = copy(b); c.translate(HAND.x, HAND.y - 6); c.rotate(-0.9); /* the hand lies aslant, the smile does not */ c.globalAlpha = 0.16; for (let i = 0; i < 6; i++) smudge(c, [[-40 + i * 6, 2 + i * 3, 7], [36 + i * 7, 10 - i * 4, 12], [104 + i * 3, -14 - i * 6, 2]], LIP, i + 1); c.globalAlpha = 1; lips(c, 'smile', 0, 0, 1.75, 1.95); return e;
}
/** The same hand from the other side. Nails and knuckles are gone, and the lines come that somebody could read. */
function palmUp(b: ImageBitmap): HTMLCanvasElement {
  const [e, c] = copy(b), skin = '#fdfcfa', wipe = (...p: P2[]): void => shape(c, p, skin, false), line = (w: number, ...p: P2[]): void => stroke(c, p.map(([x, y], i) => [x, y, i === 0 || i === p.length - 1 ? w * 0.25 : w] as P3), INK, 0.5, p[0][0]);
  // tendons and knuckles
  wipe([294, 470], [318, 516], [308, 530], [288, 486]); wipe([212, 520], [274, 512], [272, 566], [240, 600], [184, 578], [182, 556]); wipe([312, 548], [350, 562], [344, 592], [308, 590]); wipe([254, 598], [276, 600], [276, 624], [254, 620]); wipe([167, 676], [190, 682], [192, 714], [168, 712]); wipe([184, 756], [208, 756], [208, 768], [186, 768]); wipe([254, 718], [294, 722], [300, 762], [258, 768]); wipe([282, 832], [310, 830], [310, 844], [284, 846]); wipe([350, 708], [392, 706], [394, 752], [354, 756]); wipe([356, 814], [384, 814], [384, 826], [358, 826]); wipe([444, 584], [472, 586], [478, 612], [452, 622]);
  // the nails, one after the other, and the outline that was theirs
  wipe([470, 642], [486, 640], [510, 684], [500, 692], [478, 678], [468, 660]); line(6, [482, 634], [494, 656], [512, 686], [502, 697]); wipe([190, 784], [206, 782], [216, 808], [206, 814], [196, 804]); line(5, [215, 796], [219, 810], [210, 816], [198, 808]); wipe([230, 822], [248, 820], [260, 846], [250, 853], [238, 846]); line(5, [257, 832], [262, 848], [250, 856], [238, 848]); wipe([288, 860], [312, 858], [320, 884], [310, 894], [296, 886]); line(6, [324, 868], [322, 886], [308, 897], [294, 886]); wipe([356, 846], [386, 846], [386, 872], [370, 880], [358, 868]); line(6, [391, 850], [386, 872], [370, 883], [355, 868]);
  // a soft shade under the thumb, and the lines
  c.globalAlpha = 0.55; shape(c, [[396, 520], [388, 470], [352, 420], [330, 414], [352, 470], [372, 540], [386, 566]], '#e2d3dc'); c.globalAlpha = 1; line(4.6, [392, 560], [346, 548], [312, 500], [300, 440], [306, 404]); line(4, [388, 572], [330, 566], [262, 578], [204, 560]); line(4, [180, 596], [232, 612], [292, 606], [330, 628]);
  for (const [x, y, l, d] of [[176, 640, 34, 3], [172, 712, 26, 6], [258, 700, 44, 2], [272, 784, 36, 4], [346, 698, 44, 0], [352, 776, 38, -1], [222, 716, 24, 4], [448, 600, 24, 16]]) { line(2.8, [x, y], [x + l / 2, y + 3 + d / 2], [x + l, y + d]); line(1.8, [x + 5, y + 9], [x + l / 2, y + 11 + d / 2], [x + l - 6, y + 8 + d]); } return e;
}
