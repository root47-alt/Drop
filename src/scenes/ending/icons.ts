import { INK, PINK, VIOLET, data, dice, group, poly, round, svg, wob, type P2, type P3 } from '../../ui/scrap.ts';
import { dot, ln, sh } from '../phone/draw.ts';
import { HNH, HNW, yourHand } from './awake.ts';
import { DH, DW, door } from './hall.ts';
import { carve, cast, dry, engrave, grain, within } from './ink.ts';
import { toast } from './kitchen.ts';
import { bus9 } from './minute.ts';
import { biro } from './pen.ts';
import { DUSTH, DUSTW, dustJar } from './watts.ts';

/**
 * The small pictures of the bill and of the sheet with the news. Every one is a little engraving like those on the playing cards, and where there is a painted one, it is that one.
 * All of them are 130 x 130 and made of layers, so that one of them can move.
 */
const pic = (src: string, x: number, y: number, w: number, hh: number, r = 0, cls = ''): string => `<img alt="" draggable="false" src="${src}"${cls ? ` class="${cls}"` : ''} style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px;rotate:${r}deg">`;
/** Drawn twice as big as it is shown: the lines get finer that way. */
const cutlet = (inner: string, cls = '', w = 260, hh = 260): string => pic(data(svg(w, hh, inner)), 0, 0, w / 2, hh / 2, 0, cls);
const card = (name: string, x: number, y: number, w: number, hh: number, r = 0): string => pic(`art/cards/${name}.webp`, x, y, w, hh, r);

/** She wears black here as well. */
const moth = (): string => card('moth', 0, 14, 130, 101, -7);
const lamp = (): string => card('lamp', 25, 0, 83, 130, 3);

const noa = (): string => { const p: P2[] = [[34, 46], [92, 26], [170, 22], [228, 44], [244, 98], [222, 150], [150, 166], [104, 166], [62, 212], [66, 160], [26, 134], [18, 86]];
  return cutlet(sh(p.map(([x, y]) => [x + 7, y + 10] as P2), INK) + carve(p, '#ffd873', 8, 4, { shade: 18, deep: 46, gap: 8, width: 3, cross: 0.5 }) + ln([[42, 76, 1], [56, 54, 7], [92, 42, 2]], '#fff6d8', 3)) + [0, 1, 2].map((i) => pic(data(svg(30, 30, dot(16, 17, 11, INK, i + 1) + dot(12, 12, 2.6, '#8f7f9c', i))), 31 + i * 22, 38 - (i === 1 ? 2 : 0), 15, 15, 0, 'en-dotting')).join(''); };

/** From below, with feeling. */
const broom = (): string => { const straw: P2[] = [[112, 170], [92, 142], [62, 100], [44, 48], [82, 40], [130, 44], [176, 38], [214, 46], [200, 98], [172, 142], [152, 168]], roof: P2[] = [[2, 4], [258, 0], [256, 24], [180, 29], [122, 24], [58, 33], [4, 30]];
  return cutlet(carve(roof, '#8b7bb5', 7, 3, { soft: false, shade: 8, deep: 14, gap: 6 }) + ln([[22, 32, 5], [34, 52, 4], [26, 66, 3], [38, 84, 1]], INK, 5) + carve([[120, 176], [144, 174], [156, 258], [132, 260]], '#c98f52', 7, 2, { soft: false, shade: 8, pen: 0 }) + grain([[126, 180], [138, 256]], [[142, 178], [152, 256]], 3, INK, 2.4, 4)
    + Array.from({ length: 17 }, (_, i) => { const x = 46 + i * 10.4; return ln([[130 + (x - 130) * 0.7, 80, 9], [x, 48, 8], [x + (x - 130) * 0.1, 30 - dice(i, 2) * 6, 2]], INK, i); }).join('') + carve(straw, '#ffc861', 8, 5, { shade: 20, deep: 44, gap: 8, cross: 0.4 }) + Array.from({ length: 17 }, (_, i) => { const x = 48 + i * 10.2; return ln([[130 + (x - 130) * 0.7, 78, 1], [x, 50, 5], [x + (x - 130) * 0.08, 36 - dice(i, 2) * 5, 1]], '#ffc861', i); }).join('')
    + within(straw, Array.from({ length: 13 }, (_, i) => { const x = 58 + i * 12; return ln([[132 + (x - 130) * 0.16, 166, 2], [132 + (x - 130) * 0.66, 104 + 10 * wob(i, 3), 4], [x, 46 + 24 * dice(i, 4), 0.6]], i % 3 ? INK : '#9a6014', i, 0.6); }).join('')) + ln([[72, 108, 2], [130, 117, 7], [190, 106, 2]], '#d9155a', 5) + ln([[82, 124, 2], [130, 133, 7], [182, 122, 2]], '#d9155a', 6)
    + carve([[106, 156], [158, 154], [152, 184], [114, 186]], '#a56b32', 7, 6, { soft: false, shade: 6, pen: 0 }) + [163, 171, 179].map((y, i) => ln([[108 + i * 3, y, 2], [132, y + 3, 5], [156 - i * 2, y - 1, 2]], INK, i)).join('') + ln([[40, 104, 1], [20, 116, 9], [4, 120, 2]], PINK, 3) + ln([[52, 134, 1], [32, 156, 9], [20, 166, 2]], PINK, 4) + ln([[212, 108, 1], [234, 122, 9], [250, 126, 2]], PINK, 5) + ln([[196, 136, 1], [214, 160, 9], [226, 172, 2]], PINK, 6) + [[34, 190, 4], [70, 206, 3], [196, 200, 4], [226, 216, 3], [92, 236, 3], [184, 240, 3]].map(([x, y, r], i) => dot(x, y, r, '#8b7bb5', i)).join('')); };

/** Lead vocals. */
const fridge = (): string => { const front: P2[] = [[34, 34], [170, 26], [176, 234], [38, 240]], side: P2[] = [[170, 26], [204, 42], [208, 222], [176, 234]], mouth = round(106, 172, 40, 0.86, 13, 5, 0.05);
  return cutlet(cast(150, 222, 104, 26, 3) + carve(side, '#7fa3ad', 7, 5, { soft: false, shade: 0, pen: 0 }) + within(side, Array.from({ length: 17 }, (_, i) => ln([[208, 44 + i * 11, 4.5], [192, 47 + i * 11 + 2 * wob(i, 3), 3], [176 + 12 * dice(i, 4), 50 + i * 11, 0.6]], INK, i)).join(''), false) + carve(front, '#cfe6e4', 8, 3, { soft: false, shade: 12, deep: 34, gap: 8, cross: 0.35 }) + ln([[36, 98, 5], [104, 92, 7], [172, 92, 4]], INK, 4) + [[56, 86], [110, 158]].map(([a, z], i) => ln([[50, a, 8], [49, z, 8]], INK, i) + ln([[49, a + 3, 3], [48, z - 4, 3]], '#8f7f9c', i)).join('') + ln([[48, 44, 1], [80, 38, 6], [118, 37, 1]], '#ffffff', 7)
    + sh(mouth, INK) + within(mouth, sh([[74, 148], [140, 144], [136, 158], [80, 160]], '#fffbe9', false) + sh([[82, 206], [92, 184], [112, 188], [132, 184], [134, 212]], PINK) + ln([[110, 192, 1], [110, 204, 4], [110, 212, 1]], '#97144a', 4)) + ln([[70, 124, 1], [80, 132, 6], [94, 122, 1]], INK, 3) + ln([[122, 121, 1], [134, 130, 6], [148, 119, 1]], INK, 4) + carve([[128, 70], [118, 58], [122, 48], [131, 52], [140, 46], [146, 56], [136, 68]], PINK, 4, 3, { pen: 0 })) + pic(data(note1(1)), 100, 4, 30, 44, 8, 'en-hums') + pic(data(note1(2)), 90, -12, 22, 32, -10, 'en-hums'); };
/** One note. */
function note1(seed: number): string { return svg(60, 88, ln([[42, 66, 5], [44, 36, 5], [42, 8, 6]], INK, seed) + ln([[42, 10, 9], [54, 24, 7], [52, 42, 1]], INK, seed + 1) + dot(28, 68, 17, INK, seed) + dot(22, 62, 4, '#6d56a0', seed)); }

const moon = (): string => { const k = 0.49, r = 47; return cutlet(dry([[20, 78, 60], [90, 70, 96], [170, 74, 100], [246, 66, 40]], '#120b26', 3, 13) + dry([[8, 146, 70], [90, 140, 104], [172, 146, 100], [252, 138, 50]], '#120b26', 5, 14) + dry([[34, 210, 40], [110, 206, 66], [196, 208, 50], [240, 202, 20]], '#120b26', 7, 9) + [[34, 44, 4], [222, 40, 5], [234, 176, 4], [26, 188, 5], [208, 224, 3]].map(([x, y, q], i) => dot(x, y, q, '#fff3dc', i)).join(''))
  + `<b class="en-disc" style="width:${r * 2}px;height:${r * 2}px;left:${65 - r}px;top:${65 - r}px;background-size:${424 * k}px ${680 * k}px;background-position:${r - 215 * k}px ${r - 121 * k}px"></b>` + cutlet(engrave(round(130, 130, 92, 1, 15, 2, 0.01), { deep: 38, gap: 8, width: 3, c: '#6d6358', from: 0.3, cross: 0.4 })); };

const pen = (): string => pic(data(biro()), 4, 0, 122, 128) + cutlet(ln([[22, 40, 1], [10, 56, 5], [22, 74, 6], [8, 96, 5], [20, 120, 1]], VIOLET, 5));

/** What everything here is drawn with. */
const brush = (): string => { const hair: P2[] = [[86, 136], [122, 172], [104, 208], [66, 226], [24, 238], [44, 198], [56, 160]];
  return cutlet(dry([[24, 240, 20], [96, 236, 34], [176, 242, 28], [250, 232, 6]], PINK, 3, 9) + carve([[238, 6], [252, 20], [158, 132], [126, 102]], '#c98f52', 7, 4, { soft: false, shade: 9, pen: 0 }) + grain([[234, 14], [136, 106]], [[248, 24], [154, 126]], 4, INK, 2.6, 5) + ln([[232, 18, 1], [186, 58, 5], [146, 92, 1]], '#f2cf9a', 6) + carve([[126, 98], [162, 134], [124, 172], [86, 136]], '#b9b3cc', 7, 6, { soft: false, shade: 10, deep: 26, gap: 7, width: 2.6 }) + ln([[116, 108, 3], [134, 128, 5], [152, 144, 3]], INK, 3) + ln([[104, 122, 3], [122, 140, 5], [140, 158, 3]], INK, 4)
    + carve(hair, '#e01e63', 8, 5, { shade: 14, tone: '#8f1246', deep: 30, gap: 7, cross: 0.4 }) + within(hair, grain([[92, 142], [66, 184], [30, 234]], [[118, 168], [100, 200], [40, 238]], 5, '#ffb3cf', 3.4, 6, { to: 0.7, gaps: 0.3 }))); };

/** One tune, eight notes. Count them. */
const tune = (): string => { const at = (i: number): [number, number] => { const x = 26 + i * 30; return [x, 178 - i * 10 + 26 * Math.sin(i * 1.05)]; }, heads = [0, 1, 2, 3, 4, 5, 6, 7].map(at); let s = dry([[4, 214, 10], [60, 200, 26], [124, 150, 30], [190, 156, 26], [256, 96, 6]], PINK, 4, 8);
  heads.forEach(([x, y], i) => { s += ln([[x + 9, y - 2, 4], [x + 11, y - 40, 4], [x + 10, y - 78, 5]], INK, i + 3) + sh(round(x, y, 13, 0.78, 9, i, 0.06).map(([a, b]) => [a + (b - y) * -0.3, b + (a - x) * -0.3] as P2), INK) + dot(x - 4, y - 4, 2.6, '#8f7f9c', i); }); for (let i = 0; i < 8; i += 2) { const [x, y] = heads[i], [a, b] = heads[i + 1]; s += ln([[x + 8, y - 76, 9], [(x + a) / 2 + 9, (y + b) / 2 - 79, 11], [a + 13, b - 76, 9]], INK, i + 11); } return cutlet(s); };

/** Its cable leaves the paper and goes where it always goes. */
const plug = (): string => { const b: P2[] = [[84, 86], [184, 72], [200, 128], [186, 176], [148, 206], [104, 192], [78, 146]];
  return cutlet([[112, 84, -6], [164, 76, -6]].map(([x, y, r], i) => group(carve([[-11, 6], [-10, -60], [0, -68], [11, -60], [12, 6]], '#cdc6da', 6, i + 2, { soft: false, shade: 6, pen: 0 }) + ln([[-3, -52, 1], [-4, -30, 4], [-3, -6, 1]], '#ffffff', i) + ln([[-6, -44, 3], [6, -45, 3]], INK, i + 5), x, y, 1, r)).join('') + carve(b, '#6a48b5', 9, 3, { shade: 22, tone: '#3b2370', deep: 50, gap: 8, cross: 0.5 }) + ln([[92, 108, 1], [98, 96, 7], [128, 90, 2]], '#b9a2ea', 5) + ln([[98, 142, 2], [142, 146, 5], [186, 132, 2]], INK, 6) + ln([[104, 158, 2], [142, 162, 5], [178, 150, 2]], INK, 7) + carve([[112, 190], [146, 202], [132, 226], [100, 212]], '#4b2a86', 7, 6, { soft: false, shade: 6, pen: 0 }) + ln([[112, 212, 2], [122, 216, 4], [130, 212, 2]], INK, 8)); };

/** A wall, and a card that has just lost against it. */
const wall = (): string => { let s = cast(150, 226, 100, 24, 3) + sh([[20, 88], [244, 82], [248, 234], [18, 240]], INK, false); const rows: [number, number, number][][] = [[[24, 92, 52], [82, 91, 74], [162, 89, 78]], [[24, 129, 84], [114, 127, 70], [190, 126, 52]], [[24, 166, 50], [80, 165, 78], [164, 163, 80]], [[24, 203, 86], [116, 202, 66], [188, 200, 56]]];
  rows.forEach((r, j) => r.forEach(([x, y, w], i) => { const p: P2[] = [[x + wob(i, j), y + 2 * wob(i, j + 3)], [x + w, y - 1 + 2 * wob(i, j + 5)], [x + w - 1, y + 31], [x + 1, y + 32]]; s += carve(p, ['#c9707f', '#b75f72', '#d98a8c'][(i + j * 2) % 3], 4, i + j * 3, { soft: false, shade: 7, deep: 16, gap: 6, width: 2.4 }) + ln([[x + 6, y + 7, 1], [x + w * 0.4, y + 5, 3], [x + w * 0.7, y + 6, 1]], '#f3bcb4', i); }));
  return cutlet(s) + pic('art/cards/back.webp', 66, 8, 47, 68, 21, 'en-leans') + cutlet(ln([[62, 62, 1], [80, 74, 8], [96, 78, 2]], PINK, 4) + ln([[88, 24, 1], [98, 46, 8], [110, 58, 2]], PINK, 5) + ln([[46, 96, 1], [66, 98, 8], [84, 96, 2]], PINK, 6)); };

const doorway = (): string => pic(data(door()), 16, 4, 98, 98 * (DH + 10) / DW) + cutlet(dry([[42, 252, 6], [120, 250, 14], [216, 253, 6]], '#ffc861', 3, 6));
const umbrella = (): string => cutlet(sh([[40, 236], [92, 222], [170, 222], [222, 238], [180, 252], [84, 253]], '#8fa8ff') + engrave([[40, 236], [92, 222], [170, 222], [222, 238], [180, 252], [84, 253]], { deep: 14, gap: 6, width: 2.6 }) + ln([[60, 236, 1], [96, 230, 4], [124, 230, 1]], '#ffffff', 4)) + card('umbrella', 43, -4, 42, 122, 7) + [0, 1].map((i) => pic(data(svg(24, 34, carve([[12, 3], [21, 20], [17, 30], [8, 30], [4, 20]], '#8fa8ff', 3.4, i + 2, { shade: 3, pen: 0 }))), i ? 92 : 26, i ? 74 : 62, 11, 15, 0, 'en-drips')).join('');
/** The hand that has played all of it. */
const you = (): string => pic(data(yourHand(false, null)), 27, 0, 76, (76 * HNH) / HNW, 0, 'en-waves');
const jar = (): string => pic(data(dustJar(0.72, 1, true)), 15, 0, 100, (100 * DUSTH) / DUSTW, -2);
const bus = (): string => cutlet(group(within([[-20, -40], [780, -40], [780, 400], [-20, 400]], bus9(true), false), 4, 72, 0.332));
const jam = (): string => pic(data(toast(1, 260, false, 4)), 0, 0, 130, 130);
/** It has a hole now, and there is nobody near the wardrobe. */
const sweater = (): string => {
  // Bite next to bite, seen from the middle: how far one can look in every direction.
  const bites: [number, number, number][] = [[122, 116, 27], [156, 106, 25], [184, 130, 24], [168, 160, 27], [130, 156, 25]], hole = Array.from({ length: 48 }, (_, i): P2 => { const a = (i / 48) * 6.2832, x = Math.cos(a), y = Math.sin(a); let r = 8; for (const [cx, cy, q] of bites) { const u = (cx - 150) * x + (cy - 134) * y, d = q * q - ((cx - 150) ** 2 + (cy - 134) ** 2 - u * u); if (d > 0) r = Math.max(r, u + Math.sqrt(d)); } return [150 + x * r, 134 + y * r]; }), little = round(214, 188, 11, 0.86, 9, 3, 0.1);
  const rim = (p: P2[], w: number): string => ln([...p, p[0]].map(([x, y], i) => [x, y, w * (0.6 + 0.8 * dice(i, 3))] as P3), INK, 3, 0.6, 3); return `<b class="en-knit" style="mask-image:url('${data(svg(298, 285, `<path fill-rule="evenodd" d="M0 0H298V285H0Z${poly(hole)}${poly(little)}"/>`))}')"></b>`
    + pic(data(svg(298, 285, rim(hole, 7) + rim(little, 5) + [[132, 178, 4], [172, 184, 5]].map(([x, y, q], i) => ln([[x, y, q + 3], [x + 7 - i * 12, y + 20, q + 2.4], [x - 5 + i * 4, y + 38, q + 2.4], [x + 6 - i * 14, y + 58 - i * 18, 2]], INK, i + 4) + ln([[x, y - 2, q - 1.6], [x + 7 - i * 12, y + 20, q - 2], [x - 5 + i * 4, y + 38, q - 2]], '#ffc1d6', i + 4)).join('') + ln([[104, 100, 5], [90, 92, 4], [82, 100, 1.5]], INK, 7))), 0, 3, 130, 124); };

const album = (): string => { const cover: P2[] = [[52, 40], [226, 26], [236, 206], [60, 226]];
  return cutlet(cast(170, 212, 88, 24, 3) + carve([[52, 226], [236, 206], [240, 224], [64, 246], [44, 232]], '#fff1dc', 6, 3, { soft: false, shade: 5, pen: 0 }) + [0, 1, 2].map((i) => ln([[66, 232 + i * 5, 1], [150, 222 + i * 5, 3], [236, 212 + i * 5, 1]], '#a08f9c', i)).join('') + carve(cover, '#e01e63', 8, 4, { soft: false, shade: 14, tone: '#97144a', deep: 40, gap: 8, cross: 0.4 }) + carve([[36, 46], [60, 38], [68, 228], [46, 236]], '#7a1440', 7, 5, { soft: false, shade: 6, deep: 14, gap: 6 }) + ln([[78, 52, 1], [140, 44, 6], [206, 40, 1]], '#ff9cc4', 6) + carve([[96, 84], [196, 75], [202, 156], [102, 166]], '#fff6e4', 6, 7, { soft: false, shade: 8, pen: 0 }) + [[96, 84, 1, 1], [196, 75, -1, 1], [202, 156, -1, -1], [102, 166, 1, -1]].map(([x, y, a, b], i) => sh([[x - 6 * a, y - 6 * b], [x + 22 * a, y - 4 * b], [x - 4 * a, y + 22 * b]], INK, false) + ln([[x + 12 * a, y - 1 * b, 2], [x, y + 11 * b, 2]], '#8f7f9c', i)).join('')) + card('moth', 51, 45, 46, 36, -5); };
const bulb = (): string => { const g: P2[] = [[130, 34], [176, 46], [204, 88], [196, 136], [166, 168], [162, 192], [98, 194], [94, 168], [64, 138], [56, 92], [82, 48]];
  return cutlet([[-2.7, 0], [-2.2, 1], [-1.57, 2], [-0.95, 3], [-0.45, 4]].map(([a, i]) => ln([[130 + Math.cos(a) * 96, 110 + Math.sin(a) * 96, 2], [130 + Math.cos(a) * 114, 110 + Math.sin(a) * 114, 9], [130 + Math.cos(a) * 126, 110 + Math.sin(a) * 126, 2]], '#ff9a2e', i)).join('') + carve(g, '#ffd35c', 8, 4, { shade: 18, tone: '#f0a02e', deep: 50, gap: 8, cross: 0.4 }) + ln([[110, 184, 4], [104, 136, 4], [96, 112, 5], [116, 120, 4], [130, 104, 5], [144, 120, 4], [164, 110, 5], [154, 138, 4], [150, 184, 4]], INK, 5, 0.4) + ln([[78, 100, 1], [86, 70, 9], [108, 54, 2]], '#fffbe2', 6) + carve([[96, 190], [164, 188], [162, 226], [148, 244], [112, 246], [98, 228]], '#9a92ad', 7, 6, { soft: false, shade: 10, deep: 22, gap: 6 }) + [204, 218, 232].map((y, i) => ln([[98, y, 2], [130, y + 4, 6], [162, y - 3, 2]], INK, i)).join('')); };

/** By the `id` of its line. */
export const ICON: Record<string, () => string> = { lumi: moth, lamp, noa, watt: jar, broom, fridge, bus, moon, pen, brush, hum: tune, toast: jam, hole: sweater, plug, wall, door: doorway, umbrella, you, album, bulb };
