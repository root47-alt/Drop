import { clamp, lerp } from '../../engine/ease.ts';
import { mul, place, type Blend, type Gfx, type Mat, type RGB, type Tex } from '../../engine/gfx.ts';
import type { RigFile, RigTex } from '../../art/lumi.ts';
import { path, type P2, type P3 } from '../../art/brush.ts';
import { INK, dry, ln, lined, paint, sh, shade } from '../phone/draw.ts';
import { engrave } from './ink.ts';

/**
 * All of her, from behind: how one sees somebody who flies off. Hair, antennae and wings are the painted ones, and the rest nobody in the room ever gets to see, because there is a table in front of it.
 * Everything is in the coordinates of her master drawing, so that she can take the place of the other Lumi at any size.
 */
const X0 = 146, Y0 = -80, W = 860, H = 1480;
const VEST = '#221a3c', GLOVE = '#f4eef8', LACE = '#e9e2f4', ROSE = '#ff5b98', BOOT = '#4a2f86';
const cv = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; return [c, x]; };
/** Where the painted back ends: below it the hair falls in locks over the black dress, and at the sides it lies spread out on a table that is no longer there. */
const KEEP: P2[] = [[150, -90], [1000, -90], [1000, 330], [905, 345], [896, 420], [872, 470], [900, 512], [862, 524], [826, 530], [850, 566], [866, 640], [846, 684], [840, 742], [842, 778], [800, 802], [762, 816], [724, 856], [690, 874], [640, 882], [566, 886], [500, 874], [440, 864], [392, 852], [350, 856], [287, 862], [284, 800], [279, 774], [250, 726], [242, 690], [257, 650], [277, 600], [285, 574], [294, 541], [262, 530], [204, 528], [164, 500], [164, 430]];
/** Two boots with a bow, and the stockings that everybody has already seen on the stairs. One knee is bent, like a swimmer's. */
function legs(): HTMLCanvasElement {
  const [e, c] = cv(W, 460), at = (p: readonly P2[], x: number, y: number, r: number): P2[] => p.map(([a, b]) => [x + a * Math.cos(r) - b * Math.sin(r), y + a * Math.sin(r) + b * Math.cos(r)]);
  const leg = (x: number, y: number, r: number, k: number, seed: number): string => {
    const q = (p: P2[]): P2[] => at(p.map(([a, b]) => [a * k, b * k] as P2), x, y, r), l = (p: P3[]): P3[] => { const m = q(p.map(([a, b]) => [a, b] as P2)); return m.map(([a, b], i) => [a, b, p[i][2] * k] as P3); };
    const shin = q([[-34, -40], [36, -40], [40, 40], [30, 118], [-26, 118], [-38, 40]]), boot = q([[-36, 96], [38, 94], [42, 150], [36, 206], [24, 232], [-20, 236], [-40, 214], [-42, 150]]), sole = q([[-34, 214], [28, 206], [40, 244], [34, 286], [6, 304], [-22, 292], [-36, 252]]);
    let s = lined(shin, VEST, 9, seed); for (let i = 0; i < 4; i++) s += ln(l([[-34 + i, -14 + i * 32, 6], [0, -4 + i * 32, 13], [35 - i, -15 + i * 32, 6]]), ROSE, seed + i);
    s += lined(boot, BOOT, 10, seed + 2, { shade: 22 * k }) + engrave(boot, { gap: 9, deep: 30 * k, width: 3, seed }) + lined(sole, '#2c1b58', 9, seed + 3) + ln(l([[-20, 240, 3], [4, 236, 7], [24, 240, 3]]), '#8d74cf', seed) + ln(l([[-18, 262, 3], [4, 258, 6], [22, 262, 3]]), '#8d74cf', seed + 1);
    const bow = (d: number): P2[] => q([[0, 118], [d * 30, 98], [d * 44, 112], [d * 40, 140], [d * 28, 144]]); return s + lined(bow(-1), ROSE, 7, seed + 4) + lined(bow(1), ROSE, 7, seed + 5) + lined(q([[-9, 108], [9, 108], [10, 130], [-9, 131]]), ROSE, 6, seed + 6) + ln(l([[-6, 130, 5], [-18, 160, 8], [-22, 178, 2]]), ROSE, seed + 7) + ln(l([[6, 130, 5], [16, 158, 8], [24, 172, 2]]), ROSE, seed + 8);
  };
  paint(c, leg(498, 74, -0.1, 0.92, 3) + leg(356, 84, 0.12, 1, 5), 0, 0); return e;
}
/** The arm that waves, from the shoulder up. The pivot is at (90, 420). */
function arm(): HTMLCanvasElement {
  const [e, c] = cv(300, 480); const sleeve: P2[] = [[38, 400], [60, 318], [104, 232], [130, 166], [196, 176], [204, 250], [184, 330], [150, 420], [96, 452], [52, 446]], cuff: P2[] = [[118, 178], [106, 150], [128, 146], [138, 126], [156, 142], [174, 122], [188, 142], [210, 136], [206, 162], [216, 184], [192, 190], [176, 204], [158, 190], [140, 202]], palm: P2[] = [[136, 134], [128, 100], [132, 72], [160, 64], [194, 70], [200, 104], [188, 138], [160, 144]];
  const finger = (x: number, y: number, x1: number, y1: number, w: number, s: number): string => { const dx = x1 - x, dy = y1 - y, l = Math.hypot(dx, dy), a = -dy / l * w, b = dx / l * w; return lined([[x - a, y - b], [x + dx * 0.55 - a * 1.04, y + dy * 0.55 - b * 1.04], [x1 - a * 0.6, y1 - b * 0.6], [x1 + dx / l * w * 0.7, y1 + dy / l * w * 0.7], [x1 + a * 0.6, y1 + b * 0.6], [x + dx * 0.55 + a * 1.04, y + dy * 0.55 + b * 1.04], [x + a, y + b]], GLOVE, 7, s, { shade: 5 }); };
  paint(c, lined(sleeve, VEST, 11, 2, { shade: 26 }) + dry([[78, 420, 20], [112, 330, 34], [160, 220, 26]], INK, 4, 8) + ln([[72, 342, 2], [112, 250, 6], [138, 190, 2]], '#5a4a9a', 3) + finger(138, 104, 92, 74, 13, 7) + finger(142, 78, 128, 20, 12, 3) + finger(160, 72, 158, 6, 12.5, 4) + finger(178, 76, 190, 14, 12, 5) + finger(192, 86, 220, 36, 10.5, 6) + lined(palm, GLOVE, 8, 8, { shade: 12 }) + sh([[140, 74], [192, 76], [190, 128], [150, 134], [134, 110]], GLOVE) + ln([[150, 118, 2], [166, 124, 5], [182, 116, 2]], '#b9a9d6', 2) + lined(cuff, LACE, 7, 9, { shade: 8 }) + ln([[116, 198, 4], [160, 212, 9], [204, 198, 4]], ROSE, 5), 0, 0); return e;
}
export interface Flight { /** Seconds, for wings and legs. */ t: number; /** 0 to 1: how far the arm is up, and it waves while it is. */ wave: number; /** Beats per second of the wings. */ beat: number; tint: RGB; /** What is left of her against the light. */ dark: RGB; k: number; rim: number; alpha?: number; /** Only darkens what is behind her. */ shadow?: boolean }
export class Flyer {
  private body: Tex; private legs: Tex; private arm: Tex;
  constructor(readonly g: Gfx, readonly tex: RigTex, readonly rig: RigFile) { this.body = g.tex(this.back(), true); this.legs = g.tex(legs(), true); this.arm = g.tex(arm(), true); }
  /** Dress, hair and antennae. */
  private back(): HTMLCanvasElement {
    const [e, c] = cv(W, H), T = this.tex.back.src as CanvasImageSource, p = this.rig.back; c.translate(-X0, -Y0);
    // Under the hem it is dark, and two rows of ruffles look out.
    const hem = (y: number, x: number, w: number, n: number, d: number, s: number): P2[] => Array.from({ length: n }, (_, i) => Array.from({ length: 7 }, (_, j) => { const u = ((i + j / 7) / n) * 2 - 1, k = 0.8 + 0.35 * Math.sin(i * 2.3 + s); return [x + u * w + (j < 4 ? -1 : 1) * Math.sin((j / 7) * 6.283) * 5, y + (1 - u * u) * d + Math.sin(Math.PI * j / 7) ** 0.7 * 25 * k] as P2; })).flat();
    const skirt: P2[] = [[424, 800], [486, 846], [566, 856], [650, 846], [712, 796], [742, 900], [806, 1010], [862, 1096]], low = hem(1092, 566, 304, 9, 58, 1), frill = hem(1134, 566, 266, 10, 54, 4), top: P2[] = [[270, 1096], [330, 1006], [394, 896]];
    paint(c, lined([[300, 1100], [832, 1100], ...[...frill].reverse()], '#d9cfe8', 9, 6, { smooth: false, shade: 14 }) + lined([[290, 1070], [846, 1070], ...[...hem(1112, 566, 288, 11, 57, 2)].reverse()], ROSE, 9, 8, { smooth: false, shade: 14 }) + lined([...top, ...skirt, ...[...low].reverse()], VEST, 13, 3, { smooth: false, shade: 40 }), 0, 0);
    // Folds: heavy at the waist and gone before the hem, and one light that runs down the side of the moon.
    paint(c, [[430, 880, 350, 1090, 40], [500, 880, 462, 1130, 44], [588, 884, 600, 1150, 46], [660, 876, 716, 1128, 46], [706, 868, 796, 1090, 40]].map(([x, y, a, b, w], i) => dry([[x, y, w * 0.7], [(x + a) / 2 + 6, (y + b) / 2, w], [a, b, w * 0.7]], INK, i + 3, 9)).join('') + ln([[404, 900, 1], [342, 1010, 6], [300, 1084, 2]], '#6a5ab4', 4) + ln([[540, 900, 1], [530, 1010, 5], [522, 1100, 1]], '#4a3d86', 6) + ln([[286, 1086, 3], [420, 1128, 6], [566, 1140, 7], [712, 1128, 6], [846, 1082, 3]], '#a8437a', 4) + hem(1096, 566, 296, 9, 58, 1).filter((_, i) => i % 7 === 0).map(([x, y], i) => ln([[x + 3, y - 4, 7], [x + (x - 566) * -0.02 + 4, y - 30, 4], [x + (x - 566) * -0.05 + 3, y - 52, 1]], INK, i)).join('') + hem(1138, 566, 266, 10, 54, 4).filter((_, i) => i % 7 === 0).map(([x, y], i) => ln([[x + 2, y + 1, 5], [x + 2, y - 18, 2]], INK, i)).join(''), 0, 0);
    // Her other hand hangs down, and there is a spoon in it. Of course there is.
    const down: P2[] = [[262, 740], [318, 756], [334, 850], [318, 926], [262, 930], [244, 846]], hand: P2[] = [[258, 936], [322, 930], [330, 976], [312, 1016], [276, 1020], [254, 984]]; const spoon = (d: number): string => ln([[296, 1010, 9 + d], [280, 1070, 7 + d], [264, 1112, 8 + d]], d ? INK : '#eef0fb', 3) + sh([[262, 1100], [280, 1120], [276, 1160], [252, 1178], [234, 1160], [240, 1120]].map(([x, y]) => [256 + (x - 256) * (1 + d / 46), 1139 + (y - 1139) * (1 + d / 66)] as P2), d ? INK : '#eef0fb');
    paint(c, spoon(13) + spoon(0) + shade([[262, 1100], [280, 1120], [276, 1160], [252, 1178], [234, 1160], [240, 1120]], 14, '#8f8fc4', 3) + lined(down, VEST, 11, 5, { shade: 20 }) + lined(hand, GLOVE, 8, 6, { shade: 14 }) + ln([[270, 990, 2], [288, 1002, 5], [308, 992, 2]], '#b9a9d6', 2) + lined([[242, 920], [256, 902], [274, 916], [292, 900], [310, 914], [330, 900], [338, 926], [326, 948], [308, 936], [292, 950], [274, 938], [256, 950]], LACE, 7, 7, { shade: 7 }), 0, 0);
    const ant = this.tex.ant.src as CanvasImageSource, ap = this.rig.ant; for (const d of [-1, 1]) { c.save(); c.translate(566 + d * 78, 142); c.scale(d, 1); c.rotate(0.62); c.drawImage(ant, -(ap.px ?? ap.w / 2) * 0.86, -ap.h * 0.8, ap.w * 0.86, ap.h * 0.8); c.restore(); }
    c.save(); path(c, KEEP, false); c.clip(); c.drawImage(T, p.x, p.y, p.w, p.h); c.restore();
    // Ends of the hair that the wind has picked up, over the cut.
    const lock = (q: P3[], s: number): string => ln(q.map(([x, y, w]) => [x, y, w + 9] as P3), INK, s) + ln(q, '#dfe5c8', s); paint(c, lock([[300, 640, 14], [262, 726, 24], [226, 800, 18], [212, 866, 2]], 3) + lock([[830, 620, 10], [846, 700, 20], [826, 790, 16], [842, 852, 2]], 5) + lock([[420, 780, 18], [404, 850, 22], [420, 912, 14], [404, 958, 2]], 7) + lock([[690, 780, 16], [712, 852, 22], [694, 918, 12], [712, 962, 2]], 9) + lock([[560, 800, 16], [548, 872, 20], [566, 930, 12], [552, 972, 2]], 11) + ln([[424, 800, 2], [414, 852, 8], [424, 900, 3]], ROSE, 4) + ln([[704, 800, 2], [712, 860, 8], [704, 906, 3]], ROSE, 6), 0, 0);
    return e;
  }
  /** Draws her around her middle, like the rig. */
  draw(m: Mat, wear: number, f: Flight): void {
    const g = this.g, beat = f.t * f.beat * 6.283, up = Math.sin(beat), o = { tint: f.tint, flat: { color: f.dark, k: f.k }, alpha: f.alpha ?? 1, blend: (f.shadow ? 'multiply' : 'normal') as Blend, rims: f.rim > 0.01 ? [{ x: -4, y: -5, color: [0.75, 0.85, 1] as RGB, k: f.rim }] : [] }, bob = -up * 16, wing = { ...o, tint: o.tint.map((v) => Math.min(1.4, v * 1.12)) as RGB, flat: f.shadow ? { color: f.dark.map((v) => v + 0.22) as unknown as RGB, k: 1 } : { color: f.dark.map((v, i) => v * 1.5 + [0.05, 0.07, 0.2][i]) as unknown as RGB, k: f.k * 0.8 } }; // The light comes through her wings.
   
    const wt = this.tex.wing[clamp(Math.round(wear), 0, this.tex.wing.length - 1)], wp = this.rig.wing[0], at = mul(m, place(0, bob, 0)); // The body hangs from the wings: they go down, it goes up.
    g.sprite(this.legs, mul(at, place(566, 1106, 0.07 * Math.sin(beat * 0.5 + 1) - up * 0.02, 1, 1, 566 - X0, 40)), o); g.sprite(this.body, mul(at, place(X0, Y0)), o);
    if (f.wave > 0.01) g.sprite(this.arm, mul(at, place(806, 560, lerp(2.3, 0.02, f.wave) + f.wave * 0.2 * Math.sin(f.t * 9), 1.12, 1.16, 90, 420)), o);
    for (const d of [-1, 1]) { const open = 0.7 + 0.34 * up, tilt = -0.02 + 0.3 * Math.sin(beat - 0.5), s = 1.34; g.sprite(wt, mul(at, mul(place(566 + d * 34, 596, d * tilt, d * open * s, s * (1.04 - 0.05 * up)), place(-(wp.px ?? 0), -(wp.py ?? 0), 0, wp.w / wt.w, wp.h / wt.h))), wing); }
  }
}
