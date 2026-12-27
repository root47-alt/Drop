import { INK, dice, fill, hatch, ink, outline, poly, spot, svg, wob, type P2, type P3 } from '../../ui/scrap.ts';
import { ln } from '../phone/draw.ts';
import { carve, dry, engrave, grain, shade, within } from './ink.ts';

/**
 * SPECIMEN: a case like in a museum, big enough for one moth of twenty-six years. It comes in two halves: `back` goes behind her, `front` in front of her, and so she really sits in it.
 * Both are VW x VH and lie exactly on top of each other. The glass is from (110, 150) to (1210, 830).
 */
export const VW = 1320, VH = 1040;
const WOOD = '#8c3f5c', DARK = '#5c2646', BRASS = '#e9b550', VELVET = '#c22a63';
const beam = (p: P2[], c: string, s: number, w = 7): string => carve(p, c, w, s, { soft: false, shade: 12, deep: 26, gap: 7, cross: 0.35 });
const veins = (a: P2[], b: P2[], n: number, s: number, p: P2[]): string => within(p, grain(a, b, n, INK, 3, s, { gaps: 0.3 }), false);

export function caseBack(on: boolean): string {
  let r = fill(poly([[108, 148], [1212, 148], [1214, 834], [106, 834]]), '#150b2c', 'opacity=".5"') + fill(poly([[162, 190], [1158, 188], [1158, 772], [162, 774]]), '#2b1650', 'opacity=".45"');
  // The light falls behind her. In front of her it would only wash out her colours.
  if (on) { const ray = (u: number, w: number, c: string, i: number, n = 11): string => dry([[660 + u * 56, 196, 18], [660 + u * 190, 470, w * 0.62], [660 + u * 338 + 8 * wob(i, 2), 816, w]], c, i, n); r += '<g opacity=".42">' + [-1.16, -0.9, -0.62, -0.34, 0, 0.32, 0.6, 0.88, 1.14].map((u, i) => ray(u, 118 - 34 * Math.abs(u), '#f7c56d', i, 13)).join('') + '</g><g opacity=".5">' + [-0.6, -0.24, 0.12, 0.46, 0.66].map((u, i) => ray(u, 96, '#ffe3a0', i + 20)).join('') + '</g><g opacity=".4">' + [-0.2, 0.18].map((u, i) => ray(u, 92, '#fff6d0', i + 40)).join('') + '</g>'; }
  r += carve([[110, 150], [1210, 148], [1160, 192], [160, 194]], '#3a1836', 5, 1, { soft: false, shade: 8, deep: 30, gap: 6 }) + hatch(180, 156, 960, 30, INK, { gap: 15, lean: 0.4, width: 3.4, seed: 3 });
  // The top of the cushion, with buttons that pull it together.
  const top: P2[] = [[158, 772], [1162, 770], [1216, 842], [104, 844]]; r += carve(top, VELVET, 6, 2, { soft: false, shade: 10, pen: 0 }) + within(top, Array.from({ length: 9 }, (_, i) => { const x = 215 + i * 111; return ln([[x - 44, 776, 1], [x - 12, 800, 5], [x, 806, 4]], INK, i) + ln([[x + 44, 776, 1], [x + 12, 800, 5], [x, 806, 4]], INK, i + 9) + ln([[x, 806, 4], [x + 14, 826, 3], [x + 30, 842, 1]], INK, i + 5) + spot(x, 805, 6, INK, i) + ln([[x - 38, 792, 1], [x - 26, 800, 5], [x - 22, 812, 1]], '#f0669a', i); }).join(''), false);
  r += beam([[158, 188], [176, 188], [175, 776], [158, 776]], DARK, 3, 5) + beam([[1144, 188], [1162, 187], [1162, 775], [1145, 775]], DARK, 4, 5) + beam([[156, 180], [1164, 178], [1164, 194], [156, 197]], DARK, 5, 5) + ln([[110, 150, 7], [135, 171, 6], [160, 192, 4]], INK, 1) + ln([[1210, 150, 7], [1186, 170, 6], [1160, 190, 4]], INK, 2) + ln([[106, 836, 6], [134, 806, 6], [160, 774, 4]], INK, 3) + ln([[1214, 834, 6], [1188, 804, 6], [1160, 773, 4]], INK, 4);
  return svg(VW, VH, r);
}

/** A brass moth on top of the lid. */
const crest = (): string => { const w: P2[] = [[660, 56], [628, 40], [590, 14], [552, 10], [566, 38], [600, 62]]; return carve(w, BRASS, 5, 3, { shade: 9, deep: 18, gap: 6 }) + carve(w.map(([x, y]) => [1320 - x, y] as P2), BRASS, 5, 4, { shade: 9, deep: 22, gap: 6, cross: 0.4 }) + carve([[648, 66], [650, 34], [660, 22], [670, 34], [672, 66]], '#c98f34', 5, 5, { shade: 7, deep: 12 }) + ln([[656, 26, 3], [646, 8, 4], [634, 4, 2]], INK, 1) + ln([[664, 26, 3], [674, 8, 4], [686, 4, 2]], INK, 2) + ln([[580, 22, 1], [606, 38, 4], [634, 50, 1]], INK, 3) + ln([[740, 22, 1], [714, 38, 4], [686, 50, 1]], INK, 4); };
export const lamp6 = (on: boolean): string => svg(220, 130, ln([[110, 2, 9], [111, 20, 10], [110, 36, 9]], INK, 1) + carve([[62, 32], [158, 30], [196, 88], [24, 91]], BRASS, 6, 3, { soft: false, shade: 14, deep: 28, gap: 6, cross: 0.45 }) + ln([[70, 44, 2], [50, 74, 6], [47, 82, 1]], '#fff1c0', 3) + carve([[28, 90], [110, 82], [194, 88], [110, 104]], on ? '#fffbe6' : '#4a2a4c', 5, 4, { pen: 0, shade: 0 }) + (on ? ln([[34, 112, 2], [26, 122, 5]], '#ffe9a8', 2) + ln([[110, 116, 2], [110, 128, 6]], '#ffe9a8', 3) + ln([[186, 112, 2], [196, 122, 5]], '#ffe9a8', 4) : ''));
export function caseFront(): string {
  let r = '';
  // Glass: hardly anything, a few strokes of a dry brush.
  r += (dry([[150, 700, 20], [330, 440, 62], [560, 160, 30]], '#ffffff', 2, 12) + dry([[250, 800, 8], [420, 560, 20], [640, 260, 8]], '#ffffff', 5, 6) + dry([[940, 820, 14], [1080, 620, 40], [1200, 420, 20]], '#ffffff', 7, 9)).replaceAll('/>', ' opacity=".15"/>') + ln([[128, 190, 1], [126, 330, 7], [129, 460, 1]], '#ffffff', 3) + ln([[130, 480, 1], [129, 510, 5], [131, 536, 1]], '#ffffff', 4) + ln([[1190, 178, 1], [1162, 180, 5], [1140, 178, 1]], '#ffffff', 5) + ln([[1192, 180, 1], [1193, 214, 6], [1191, 246, 1]], '#ffffff', 6);
  // The front of the cushion swells over the edge.
  const pad: P2[] = [[108, 846], [104, 816], [150, 800], [260, 806], [372, 798], [484, 807], [596, 799], [708, 807], [820, 798], [932, 806], [1044, 798], [1160, 802], [1214, 816], [1210, 846]]; r += carve(pad, VELVET, 7, 6, { shade: 14, deep: 26, gap: 6 }) + within(pad, Array.from({ length: 19 }, (_, i) => { const x = 130 + i * 58; return ln([[x, 802 + 5 * dice(i, 2), 1], [x + 7 * wob(i, 3), 820, 5], [x + 16 * wob(i, 4), 846, 2]], i % 3 ? INK : '#f0669a', i); }).join('')) + Array.from({ length: 56 }, (_, i) => ln([[116 + i * 19.6, 806 + 4 * Math.sin((i / 5.7) * 3.14), 2], [124 + i * 19.6, 799 + 4 * Math.sin((i / 5.7) * 3.14), 6], [130 + i * 19.6, 795 + 4 * Math.sin((i / 5.7) * 3.14), 2]], i % 2 ? BRASS : '#8a5a1c', i)).join('');
  // Posts with brass at both ends.
  for (const [x, s] of [[82, 1], [1206, 2]] as const) { const p: P2[] = [[x, 146], [x + 32, 146], [x + 31, 840], [x + 1, 840]]; r += carve(p, WOOD, 7, s, { soft: false, shade: 9, deep: 20, gap: 6, down: [0.95, 0.2] }) + veins([[x + 4, 200], [x + 5, 480], [x + 4, 800]], [[x + 22, 200], [x + 20, 480], [x + 22, 800]], 2, s, p) + ln([[x + 8, 230, 1], [x + 7, 420, 5], [x + 9, 620, 1]], '#d97f98', s) + [150, 786].map((y, i) => carve([[x - 7, y], [x + 39, y - 2], [x + 38, y + 44], [x - 6, y + 46]], BRASS, 6, s + i, { soft: false, shade: 10, deep: 20, gap: 5, cross: 0.4 }) + spot(x + 16, y + 22, 5, INK, i)).join(''); }
  // The lid, three mouldings one under the other.
  const a: P2[] = [[96, 122], [1226, 119], [1222, 154], [100, 157]], b: P2[] = [[58, 88], [1264, 84], [1238, 124], [84, 127]], c: P2[] = [[34, 58], [1288, 53], [1282, 90], [40, 94]];
  r += beam(a, DARK, 7) + beam(b, WOOD, 8) + veins([[70, 94], [660, 92], [1250, 90]], [[90, 120], [660, 120], [1230, 118]], 3, 4, b) + beam(c, '#a84d68', 9, 8) + veins([[40, 64], [660, 62], [1280, 60]], [[44, 88], [660, 88], [1278, 84]], 3, 5, c) + ln([[70, 68, 1], [360, 65, 6], [700, 66, 1]], '#e59aac', 4) + ln([[760, 66, 1], [850, 64, 5], [940, 65, 1]], '#e59aac', 5) + crest();
  // The foot.
  const d: P2[] = [[52, 838], [1270, 835], [1282, 872], [40, 875]], e: P2[] = [[82, 872], [1238, 870], [1234, 1006], [86, 1008]], f: P2[] = [[44, 1004], [1276, 1001], [1284, 1038], [36, 1040]];
  r += beam(e, WOOD, 10) + veins([[90, 884], [660, 880], [1230, 882]], [[90, 1000], [660, 1002], [1230, 998]], 6, 6, e) + outline([[128, 896], [1192, 894], [1190, 984], [130, 986]], 5, INK, 4, false) + hatch(980, 900, 200, 80, INK, { gap: 13, lean: 0.7, width: 3.6, seed: 5 }) + beam(d, '#a84d68', 11, 8) + veins([[56, 844], [660, 842], [1266, 841]], [[56, 868], [660, 868], [1268, 866]], 3, 7, d) + ln([[90, 848, 1], [330, 845, 6], [620, 846, 1]], '#e59aac', 7) + beam(f, DARK, 12, 8);
  return svg(VW, VH, r);
}

/** The label. She will take it personally. */
export const PLW6 = 620, PLH6 = 132;
export const plate6 = (): string => svg(PLW6, PLH6, fill(poly([[22, 26], [PLW6 - 6, 22], [PLW6 - 8, PLH6 - 2], [24, PLH6]]), INK, 'opacity=".6"') + carve([[14, 14], [PLW6 - 16, 10], [PLW6 - 14, PLH6 - 16], [12, PLH6 - 12]], '#f0c25e', 8, 3, { soft: false, shade: 14, deep: 22, gap: 6, cross: 0.4 }) + ln([[44, 27, 1], [220, 22, 6], [400, 25, 1]], '#fff3c4', 4) + [[36, 35], [PLW6 - 40, 31], [36, PLH6 - 35], [PLW6 - 38, PLH6 - 37]].map(([x, y], i) => carve([[x - 9, y], [x, y - 9], [x + 9, y], [x, y + 9]], '#a86f22', 3.5, i, { pen: 0, shade: 4 }) + ln([[x - 6, y - 4 + 8 * dice(i, 1), 2], [x + 6, y + 4 - 8 * dice(i, 1), 2]], INK, i)).join(''));

// ---------------------------------------------------------------- the sweater, set like a butterfly
export const SWW = 940, SWH = 600;
const BODY: P2[] = [[372, 66], [300, 58], [180, 34], [44, 12], [26, 58], [18, 128], [150, 172], [306, 232], [300, 360], [304, 520], [470, 532], [638, 520], [642, 360], [634, 232], [792, 172], [922, 128], [914, 58], [896, 12], [760, 34], [640, 58], [568, 66], [520, 104], [470, 116], [420, 104]];
export function pinned(hole: boolean): string {
  const pink = '#fb8fb4', deep = '#d85f8f'; let knit = ''; for (let j = 0; j < 15; j++) { const y = 40 + j * 34; let run: P3[] = []; for (let i = 0; i < 46; i++) { const x = 8 + i * 21, k = (x - 470) / 470, q: P3 = [x, y + (i % 2 ? 11 : -11) - 46 * k * k * (y < 230 ? 1 : 0) + 3 * wob(i + j * 50, 2), 3.8 * (0.55 + 0.6 * dice(i + j * 50, 3))]; if (dice(i + j * 50, 4) < 0.08) { if (run.length > 1) knit += ink(run, j, 0.5, 1); run = []; } else run.push(q); } if (run.length > 1) knit += ink(run, j, 0.5, 1); }
  let r = `<g transform="translate(16 20)" opacity=".45">${fill(poly(BODY), INK)}</g>` + carve(BODY, pink, 9, 3, { shade: 26, tone: deep, deep: 60, gap: 8, cross: 0.5 }) + within(BODY, fill(knit, INK));
  // Sleeves throw a shadow on the body, and it has been folded once.
  r += within(BODY, engrave(BODY, { deep: 64, gap: 9, seed: 8, down: [0.96, 0.2], cross: 0.5 }) + shade([[300, 226], [360, 262], [346, 330], [330, 440], [296, 450]], 30, deep, 4) + grain([[306, 236], [303, 340], [306, 440]], [[350, 262], [340, 350], [326, 440]], 5, INK, 3.4, 4, { gaps: 0.2 }) + ln([[470, 130, 1], [474, 300, 5], [469, 500, 1]], deep, 6));
  const rib = (p: P2[], n: number, s: number, up: boolean): string => carve(p, '#f7a3c0', 7, s, { soft: false, shade: 9, tone: deep, deep: 16, gap: 6 }) + Array.from({ length: n }, (_, i) => { const t = (i + 0.7) / n, at = (u: P2, v: P2): P2 => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t], A = up ? at(p[0], p[1]) : at(p[0], p[3]), B = up ? at(p[3], p[2]) : at(p[1], p[2]); return ln([[A[0] + (B[0] - A[0]) * 0.12, A[1] + (B[1] - A[1]) * 0.12, 1.4], [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 4], [A[0] + (B[0] - A[0]) * 0.9, A[1] + (B[1] - A[1]) * 0.9, 1.4]], INK, i + s); }).join('');
  r += rib([[298, 508], [642, 508], [636, 566], [306, 568]], 22, 7, true) + rib([[48, 6], [82, 18], [54, 142], [12, 130]], 8, 8, false) + rib([[858, 18], [892, 6], [928, 130], [886, 142]], 8, 9, false) + carve([[364, 70], [420, 100], [470, 111], [520, 100], [576, 70], [590, 96], [528, 134], [470, 146], [412, 134], [350, 96]], '#f7a3c0', 7, 10, { shade: 9, tone: deep, deep: 14, gap: 5 }) + Array.from({ length: 13 }, (_, i) => { const a = 0.35 + (i / 12) * 2.44, c = Math.cos(a), q = Math.sin(a); return ln([[470 - c * 104, 62 + q * 52, 1.6], [470 - c * 118, 66 + q * 74, 3.6]], INK, i); }).join('');
  // Pins with glass heads.
  for (const [x, y, s] of [[70, 74, 1], [262, 96, 2], [678, 96, 3], [870, 74, 4], [334, 478, 5], [606, 478, 6]]) r += ln([[x, y, 4], [x + 9, y + 15, 3], [x + 15, y + 27, 1]], INK, s) + ln([[x - 13, y - 21, 5], [x - 6, y - 9, 5], [x, y, 3]], '#d9d3e8', s) + carve([[x - 27, y - 28], [x - 18, y - 38], [x - 7, y - 30], [x - 11, y - 18], [x - 23, y - 18]], s % 2 ? '#7fd6b0' : '#fff3dc', 4, s, { pen: 0, shade: 5 });
  if (hole) {
    const h: P2[] = [[506, 268], [532, 256], [548, 270], [574, 262], [590, 286], [580, 304], [602, 324], [590, 352], [566, 350], [556, 374], [526, 370], [518, 350], [492, 352], [482, 324], [498, 308], [486, 286]]; r += fill(poly(h.map(([x, y]) => [541 + (x - 541) * 1.12, 315 + (y - 315) * 1.12] as P2)), '#fbc4d6') + carve(h, '#1a0d2e', 6, 12, { soft: false, pen: 0, shade: 0 }) + engrave(h, { deep: 24, gap: 6, c: '#5a3a86', down: [0.4, 0.9], soft: false });
    // What she left of the wool.
    const wool: P3[][] = [[[500, 350, 3], [470, 400, 5], [506, 440, 5], [470, 486, 5], [508, 530, 5], [486, 590, 2]], [[566, 352, 3], [592, 398, 5], [566, 430, 4], [586, 462, 1]], [[498, 270, 3], [470, 250, 4], [478, 226, 1]]]; r += wool.map((p, i) => ln(p.map(([x, y, w]) => [x, y, w + 6] as P3), INK, i) + ln(p, '#ff9cc0', i + 4)).join('') + [[452, 560], [556, 584], [610, 592], [420, 590]].map(([x, y], i) => ln([[x - 8, y, 3], [x, y - 4, 7], [x + 8, y + 2, 3]], INK, i) + ln([[x - 6, y, 1], [x, y - 3, 3.4], [x + 6, y + 1, 1]], '#ff9cc0', i)).join('');
  }
  return svg(SWW, SWH, r);
}

// ---------------------------------------------------------------- hello
export const HIW = 300, HIH = 480;
/** Her hand with the lace cuff, open, seen from inside. */
export function palm(): string {
  const skin = '#fbf6fa', p: P2[] = [[104, 316], [90, 268], [70, 226], [44, 176], [28, 134], [40, 118], [60, 132], [88, 182], [84, 122], [80, 58], [96, 42], [112, 56], [120, 118], [128, 164], [134, 104], [138, 32], [156, 14], [172, 30], [170, 104], [166, 168], [178, 116], [192, 60], [212, 50], [224, 68], [212, 134], [202, 196], [214, 218], [238, 188], [266, 168], [284, 180], [274, 206], [246, 240], [224, 276], [204, 316]];
  let r = carve([[70, 390], [86, 356], [150, 344], [222, 354], [240, 392], [262, 500], [44, 500]], '#17101f', 8, 2, { shade: 0, pen: 0 }) + [0, 1, 2, 3].map((i) => ln([[96 + i * 36, 392, 1], [90 + i * 40, 436, 6], [82 + i * 46, 480, 2]], '#4a3a78', i)).join('') + carve(p, skin, 8, 4, { shade: 12, tone: '#cfc4e2', deep: 28, gap: 6, width: 2.4 });
  r += ln([[112, 232, 1], [142, 214, 4], [188, 220, 1]], INK, 3) + ln([[116, 256, 1], [150, 246, 4], [176, 268, 1]], INK, 4) + ln([[212, 224, 1], [196, 250, 4], [192, 284, 1]], INK, 5) + [[96, 116], [152, 98], [196, 116], [58, 164]].map(([x, y], i) => ln([[x - 11, y + 2, 1], [x, y - 2, 3], [x + 11, y + 1, 1]], INK, i)).join('');
  // Lace, in scallops.
  const cuff: P2[] = [[62, 352], [54, 330], [76, 326], [82, 306], [104, 314], [122, 296], [142, 312], [162, 298], [180, 314], [204, 302], [214, 322], [240, 326], [234, 350], [246, 372], [222, 380], [214, 396], [190, 386], [170, 400], [148, 388], [126, 400], [108, 386], [86, 394], [78, 376], [56, 372]]; return svg(HIW, HIH, r + carve(cuff, '#ffffff', 7, 6, { shade: 9, tone: '#cfc4e2', deep: 16, gap: 6, width: 2.2 }) + Array.from({ length: 11 }, (_, i) => { const x = 78 + i * 15, y = 346 + 10 * wob(i, 2); return ln([[x - 5, y - 4, 1], [x, y + 3, 3], [x + 5, y - 3, 1]], INK, i) + (i % 2 ? spot(x + 3, y + 20, 2.6, INK, i) : spot(x + 1, y - 18, 2.4, INK, i)); }).join(''));
}
