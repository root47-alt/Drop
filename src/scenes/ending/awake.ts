import { lips, type Lip } from '../../art/face.ts';
import { INK, group, svg, wob, type P2, type P3 } from '../../ui/scrap.ts';
import { ln } from '../phone/draw.ts';
import { carve, cast, engrave, grain, within } from './ink.ts';

/**
 * SLEEP MODE: what is still there at four in the afternoon. A note on the table, and a mouth on the back of your left hand.
 */
/** Her own painted mouth (art/lumi/lips.webp) as a part of a drawing, with its middle at (x, y). */
const painted = (name: Lip, x: number, y: number, w: number, h: number, turn = 0): string => { const c = document.createElement('canvas'), q = c.getContext('2d')!; c.width = 1240; c.height = 840; q.scale(2, 2); q.translate(310, 210); lips(q, name, 0, 0, w, h, turn); return `<image href="${c.toDataURL()}" x="${x - 310}" y="${y - 210}" width="620" height="420"/>`; };
const ARM_L: P2[] = [[214, 1310], [206, 1090], [216, 900], [204, 770], [164, 650], [134, 530], [132, 440]], ARM_R: P2[] = [[448, 1310], [450, 1090], [438, 900]];
/** The whole hand in one line, from the sleeve over five fingers and back: nothing is stuck on. */
const OPEN: P2[] = [...ARM_L, [118, 366], [96, 268], [92, 212], [112, 178], [140, 194], [168, 276], [196, 352], [212, 366], [216, 340], [204, 224], [202, 120], [230, 74], [264, 108], [282, 222], [296, 318], [309, 338], [318, 312], [312, 196], [314, 74], [346, 28], [382, 72], [390, 196], [390, 306], [401, 330], [414, 306], [430, 212], [446, 126], [480, 90], [510, 130], [502, 226], [482, 322], [478, 400], [498, 452], [530, 440], [584, 372], [634, 292], [668, 256], [704, 276], [698, 340], [648, 444], [582, 560], [512, 676], [456, 786], ...[...ARM_R].reverse()];
/** The same hand shut, from behind: four knuckles, and the thumb lies across the front. */
const FIST: P2[] = [...ARM_L, [146, 388], [170, 358], [204, 356], [230, 380], [240, 368], [262, 332], [300, 324], [328, 356], [338, 346], [360, 316], [398, 318], [420, 354], [430, 348], [456, 334], [490, 350], [508, 394], [516, 424], [548, 440], [572, 486], [562, 552], [524, 612], [484, 690], [452, 790], ...[...ARM_R].reverse()];
export const HNW = 760, HNH = 1300;
/** Your left hand from behind, in your sleeve. `shut` is a fist, and then the mouth smiles. Open, it yawns, or it is only there. With `null` nobody has drawn on it. */
export function yourHand(shut: boolean, yawn: boolean | null = true): string {
  const skin = '#d6bfe4', tone = '#a88ac8', pale = '#f1e6f7', p = shut ? FIST : OPEN, bone = (q: P3[], s: number): string => ln(q, INK, s), light = (q: P3[], s: number): string => ln(q, pale, s);
  const joint = (x: number, y: number, w: number, r: number, s: number): string => group(ln([[-w, 5, 0.8], [0, -4, 4.4], [w, 5, 0.8]], INK, s) + ln([[-w * 0.62, 15, 0.6], [0, 8, 3.2], [w * 0.66, 15, 0.6]], INK, s + 1) + ln([[-w * 0.5, -12, 0.6], [0, -18, 2.6], [w * 0.5, -12, 0.6]], INK, s + 2), x, y, 1, r), nail = (x: number, y: number, r: number, k: number, s: number): string => group(carve([[-16, 14], [-15, -8], [0, -21], [15, -8], [16, 14], [0, 22]], '#ffc7d8', 4.5, s, { shade: 5, tone: '#e48fb0', pen: 0 }) + ln([[-8, 8, 0.8], [-6, -6, 4], [1, -13, 0.8]], '#ffffff', s), x, y, k, r);
  let r = carve(p, skin, 11, 3, { shade: 24, tone, deep: 62, gap: 8, width: 3.1, cross: 0.5 }), m = '';
  if (!shut) {
    m += light([[120, 250, 1], [142, 330, 9], [168, 400, 2]], 1) + light([[220, 150, 1], [226, 240, 9], [236, 320, 1]], 2) + light([[332, 110, 1], [332, 210, 10], [334, 300, 1]], 3) + light([[452, 170, 1], [434, 260, 9], [428, 320, 1]], 4) + light([[652, 296, 1], [590, 398, 9], [532, 470, 1]], 5) + light([[152, 520, 1], [186, 660, 10], [224, 790, 1]], 6);
    r += within(p, m) + nail(113, 216, -14, 0.92, 1) + nail(232, 112, -7, 1.02, 2) + nail(347, 68, 1, 1.04, 3) + nail(478, 130, 9, 1, 4) + nail(672, 294, 36, 1.12, 5) + joint(131, 292, 20, -12, 1) + joint(242, 224, 25, -7, 4) + joint(352, 198, 27, 0, 7) + joint(461, 230, 24, 9, 10) + joint(607, 402, 25, 34, 13);
    // Knuckles, and the cords that run from them to the wrist.
    r += [[206, 408, -8], [303, 386, -3], [402, 390, 5]].map(([x, y, a], i) => group(bone([[-26, 10, 0.8], [-12, -6, 4.6], [10, -8, 4], [24, 6, 0.8]], i) + bone([[-16, 20, 0.6], [0, 10, 3], [16, 18, 0.6]], i + 4), x, y, 1, a)).join('') + bone([[214, 440, 1], [232, 486, 4], [256, 520, 0.8]], 5) + bone([[307, 420, 1], [312, 452, 4.4], [318, 492, 0.8]], 6) + bone([[398, 424, 1], [390, 460, 4.4], [378, 498, 0.8]], 7) + bone([[478, 400, 2], [486, 452, 6], [476, 510, 4], [452, 560, 0.8]], 8);
  } else {
    m += light([[158, 440, 1], [168, 540, 11], [196, 660, 9], [230, 780, 1]], 1) + light([[178, 384, 1], [198, 372, 7], [214, 384, 1]], 2) + light([[272, 354, 1], [292, 342, 8], [312, 358, 1]], 3) + light([[368, 336, 1], [388, 334, 8], [404, 350, 1]], 4) + light([[462, 354, 1], [478, 358, 6], [490, 376, 1]], 5);
    r += within(p, m) + bone([[230, 380, 7], [236, 414, 7], [250, 452, 1]], 1) + bone([[330, 350, 7], [330, 388, 7], [332, 430, 1]], 2) + bone([[425, 350, 7], [420, 386, 7], [412, 424, 1]], 3) + bone([[508, 396, 7], [494, 450, 9], [492, 512, 8], [508, 572, 1.5]], 4) + bone([[180, 402, 0.8], [200, 392, 4.4], [220, 406, 0.8]], 5) + bone([[266, 378, 0.8], [292, 364, 4.6], [318, 380, 0.8]], 6) + bone([[360, 364, 0.8], [388, 356, 4.6], [410, 374, 0.8]], 7) + bone([[448, 378, 0.8], [472, 374, 4], [490, 392, 0.8]], 8) + bone([[526, 470, 0.8], [544, 462, 4], [562, 476, 0.8]], 9) + bone([[530, 486, 0.6], [546, 478, 3], [560, 490, 0.6]], 10);
  }
  r += bone([[222, 838, 0.8], [270, 852, 4], [322, 848, 0.8]], 11) + bone([[356, 852, 0.8], [400, 850, 4.4], [440, 836, 1]], 12) + bone([[230, 860, 0.6], [270, 868, 2.8], [306, 866, 0.6]], 13);
  // The sleeve of your jumper: a knitted cuff, and folds where the arm bends.
  const arm: P2[] = [[168, 1010], [492, 996], [506, 1100], [520, 1320], [130, 1320], [150, 1110]], cuff: P2[] = [[172, 936], [250, 908], [350, 902], [462, 922], [492, 950], [500, 1022], [330, 1042], [164, 1040]];
  r += carve(arm, '#4b2a86', 11, 6, { shade: 26, deep: 60, gap: 9, cross: 0.5 }) + within(arm, engrave([[170, 1060], [330, 1080], [500, 1050], [440, 1150], [240, 1170]], { gap: 9, deep: 24, seed: 3 }) + ln([[176, 1080, 1], [260, 1120, 9], [380, 1124, 7], [500, 1078, 1]], INK, 4) + ln([[150, 1180, 1], [230, 1214, 9], [350, 1212, 7], [470, 1176, 1]], INK, 5) + ln([[190, 1064, 1], [186, 1180, 8], [176, 1290, 2]], '#8f6cd0', 6)) + carve(cuff, '#5d3a9e', 11, 7, { shade: 18, deep: 34, gap: 8, cross: 0.4 }) + within(cuff, Array.from({ length: 13 }, (_, i) => { const x = 176 + i * 26, y = 928 - Math.sin((i / 12) * Math.PI) * 24; return ln([[x, y, 2], [x - 5 + 3 * wob(i, 2), y + 56, 6.5], [x - 3, y + 112, 2]], INK, i) + ln([[x + 9, y + 8, 1], [x + 5, y + 52, 3.4], [x + 6, y + 96, 1]], '#9a7ad8', i + 20); }).join(''));
  return svg(HNW, HNH, r + (yawn === null ? '' : shut ? painted('grin', 322, 580, 2.45, 2.7, -0.03) : yawn ? painted('shout', 322, 590, 2.5, 3.8) : painted('half', 322, 586, 3.4, 3.4, -0.04)));
}

export const NOW = 420, NOH = 210;
/** Her note, lying on the table: one sees that it is written on, and not yet what. */
export function noteDown(): string {
  const p: P2[] = [[92, 26], [366, 14], [396, 168], [44, 184]], row = (t: number, a: number, b: number, w: number, s: number): string => { const L0: P2 = [92 - 48 * t, 26 + 158 * t], R0: P2 = [366 + 30 * t, 14 + 154 * t], at = (u: number): P2 => [L0[0] + (R0[0] - L0[0]) * u, L0[1] + (R0[1] - L0[1]) * u]; const n = 16; return ln(Array.from({ length: n + 1 }, (_, i) => { const u = a + ((b - a) * i) / n, [x, y] = at(u); return [x, y + (i % 2 ? -1 : 1) * (3.4 + 2.4 * wob(i, s)) * (0.7 + 0.5 * t), i % 6 === 5 ? 0.5 : w] as P3; }), INK, s, 0.8, 3); };
  return svg(NOW, NOH, cast(300, 140, 118, 44, 3) + carve(p, '#fff6e4', 7, 5, { soft: false, shade: 9, tone: '#d9c5cf', deep: 20, gap: 6, width: 2.2, cross: 0.3 }) + within(p, grain([[92, 40], [370, 28]], [[60, 174], [396, 160]], 6, '#c3a9d6', 2.4, 4, { gaps: 0.02 }) + row(0.22, 0.1, 0.86, 3, 1) + row(0.45, 0.1, 0.78, 3.4, 2) + row(0.68, 0.1, 0.5, 3.8, 3), false) + ln([[104, 34, 1], [220, 28, 5], [330, 24, 1]], '#ffffff', 6));
}
