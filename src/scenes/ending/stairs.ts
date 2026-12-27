import type { Game } from '../../game.ts';
import { INK, clip, data, dice, fill, group, outline, poly, spot, svg, wob, type P2, type P3 } from '../../ui/scrap.ts';
import { lamp } from '../phone/gifts.ts';
import { ln } from '../phone/draw.ts';
import { photo } from '../photo.ts';
import { h } from '../../engine/dom.ts';
import { carve, cast, dry, grain, within } from './ink.ts';
import { boot, stairwell } from './hall.ts';
import { bake } from './stage.ts';

/**
 * THE STAIRS: the lift that comes for her with a lamp in it, her shadow on the staircase, and the three photos from the landings.
 */
export const LIW = 620, LIH = 800;
/** The opening in the wall. */
const O = { x: 142, y: 186, w: 322, h: 536 }, WALL = '#7b68b4', LOW = '#4a3b84', NAVY = '#2c2160', BRASS = '#e0aa4c';
const HOLE = `M-40-40H${LIW + 40}V${LIH + 40}H-40ZM${O.x} ${O.y}V${O.y + O.h}H${O.x + O.w}V${O.y}Z`;
/** The empty shaft, with its ropes. */
export const shaft = (): string => svg(LIW, LIH, fill(poly([[O.x - 9, O.y - 9], [O.x + O.w + 9, O.y - 9], [O.x + O.w + 9, O.y + O.h + 9], [O.x - 9, O.y + O.h + 9]]), '#140c26') + Array.from({ length: 11 }, (_, i) => ln([[O.x, O.y + 26 + i * 50, 2], [O.x + 150, O.y + 24 + i * 50, 4], [O.x + O.w, O.y + 27 + i * 50, 2]], '#2a1c48', i) + Array.from({ length: 4 }, (_, j) => ln([[O.x + 40 + j * 84 + (i % 2) * 42, O.y + 28 + i * 50, 3], [O.x + 42 + j * 84 + (i % 2) * 42, O.y + 72 + i * 50, 3]], '#2a1c48', i + j)).join('')).join('') + [0, 1].map((i) => ln([[O.x + 142 + i * 40, O.y - 10, 6], [O.x + 143 + i * 40, O.y + 260, 7], [O.x + 142 + i * 40, O.y + O.h, 6]], INK, i) + ln([[O.x + 141 + i * 40, O.y - 10, 2], [O.x + 142 + i * 40, O.y + O.h, 2]], '#6a5aae', i)).join(''));
/** The cabin: wood, brass, and one lamp. As big as the opening. */
export function cabin(): string {
  const { w, h } = O; let r = fill(poly([[-10, -10], [w + 10, -10], [w + 10, h + 20], [-10, h + 20]]), '#e9a94e') + fill(poly([[40, 20], [w - 40, 20], [w - 40, h - 70], [40, h - 70]]), '#f7c869');
  r += '<g opacity=".6">' + [-0.9, -0.45, 0, 0.45, 0.9].map((u, i) => dry([[161 + u * 24, 150, 14], [161 + u * 90, 300, 54], [161 + u * 170, 500, 84]], '#fff0b8', i + 2, 11)).join('') + '</g>';
  // Side walls and floor, drawn into the depth.
  r += carve([[-10, -10], [42, 22], [42, h - 72], [-10, h + 20]], '#a85f3c', 6, 2, { soft: false, shade: 10, deep: 30, gap: 7, from: -1 }) + carve([[w + 10, -10], [w - 42, 22], [w - 42, h - 72], [w + 10, h + 20]], '#c27a45', 6, 3, { soft: false, shade: 12, deep: 26, gap: 7 }) + carve([[-10, h + 20], [42, h - 74], [w - 42, h - 74], [w + 10, h + 20]], '#7a3f48', 6, 4, { soft: false, shade: 0, deep: 30, gap: 8 }) + carve([[-10, -10], [w + 10, -10], [w - 42, 24], [42, 24]], '#8a4a3a', 6, 5, { soft: false, shade: 0, deep: 20, gap: 6 });
  for (const x of [98, 161, 224]) r += ln([[x, 28, 2], [x + 1, 200, 4], [x, h - 78, 3]], '#b9713f', x); r += carve([[42, 318], [w - 42, 316], [w - 42, 332], [42, 334]], BRASS, 5, 6, { soft: false, shade: 5, deep: 8, gap: 4, width: 2 }) + ln([[60, 322, 1], [150, 320, 3], [220, 321, 1]], '#fff6d0', 3);
  return svg(w, h, r + ln([[161, 10, 7], [163, 32, 6]], INK, 4) + `<g transform="translate(161 22) scale(.4)">${group(lamp('warm', true), -200, 0)}</g>` + [0, 1, 2, 3, 4, 5, 6].map((i) => { const a = 0.35 + i * 0.41; return ln([[161 + Math.cos(a) * 82, 114 + Math.sin(a) * 82, 2], [161 + Math.cos(a) * 104, 114 + Math.sin(a) * 104, 7], [161 + Math.cos(a) * 120, 114 + Math.sin(a) * 120, 1.4]], '#fffbe0', i); }).join(''));
}
/** The folding gate, shut. It is pushed together towards the right. */
export function gate(): string {
  const { w, h } = O; let r = ''; const bar = (a: P3[], s: number): string => ln(a.map(([x, y, q]) => [x + 2, y + 3, q + 5] as P3), INK, s) + ln(a, '#8d7cc0', s) + ln(a.map(([x, y, q]) => [x - 1, y - 1, q * 0.36] as P3), '#d6ccf2', s + 1);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const x = i * 56 - 6, y = 8 + j * 132; r += bar([[x, y, 6], [x + 28, y + 62, 7], [x + 56, y + 124, 6]], i + j * 7) + bar([[x + 56, y, 6], [x + 28, y + 62, 7], [x, y + 124, 6]], i + j * 7 + 40) + spot(x + 28, y + 62, 6, INK, i) + spot(x + 27, y + 60, 2.6, '#e9e2fb', i); }
  for (let i = 0; i < 7; i++) r += bar([[i * 56 - 6, -8, 8], [i * 56 - 5, h * 0.5, 9], [i * 56 - 6, h + 8, 8]], i + 90); return svg(w, h, r);
}
/** The wall around it: a frame as heavy as a safe, a half round dial, a button that glows, and a floor. */
export function liftWall(): string {
  let r = fill(poly([[-20, -20], [LIW + 20, -20], [LIW + 20, 716], [-20, 722]]), WALL) + fill(poly([[-20, 722], [LIW + 20, 716], [LIW + 20, LIH + 20], [-20, LIH + 20]]), LOW) + grain([[-20, 30], [LIW + 20, 26]], [[-20, 700], [LIW + 20, 694]], 14, '#6a57a4', 6, 3, { gaps: 0.4 }) + grain([[-20, 736], [LIW + 20, 730]], [[-20, 800], [LIW + 20, 796]], 5, NAVY, 7, 4, { gaps: 0.3 }) + ln([[-20, 722, 8], [300, 716, 13], [LIW + 20, 716, 8]], INK, 5) + dry([[-60, 20, 90], [60, 60, 70], [20, 380, 80], [-30, 740, 60]], NAVY, 4, 13) + dry([[660, 10, 80], [590, 120, 60], [640, 420, 60]], NAVY, 6, 11);
  const f: P2[] = [[O.x - 46, O.y - 48], [O.x + O.w + 46, O.y - 52], [O.x + O.w + 44, O.y + O.h + 14], [O.x - 44, O.y + O.h + 16]]; r += carve(f, '#5a3f86', 11, 6, { soft: false, shade: 20, deep: 40, gap: 8, cross: 0.5 }) + ln([[O.x - 32, O.y - 30, 2], [O.x - 34, O.y + 200, 8], [O.x - 32, O.y + 420, 2]], '#a48fdc', 7) + ln([[O.x - 20, O.y - 34, 1], [O.x + 120, O.y - 37, 6], [O.x + 260, O.y - 36, 1]], '#a48fdc', 8) + outline([[O.x - 4, O.y - 4], [O.x + O.w + 4, O.y - 5], [O.x + O.w + 4, O.y + O.h], [O.x - 4, O.y + O.h]], 10, INK, 9, false);
  // Rivets, and the plate with the button.
  for (let i = 0; i < 6; i++) r += spot(O.x - 25, O.y + 40 + i * 96, 6, INK, i) + spot(O.x - 26, O.y + 38 + i * 96, 2.6, '#c9bdf0', i) + spot(O.x + O.w + 25, O.y + 40 + i * 96, 6, INK, i + 9) + spot(O.x + O.w + 24, O.y + 38 + i * 96, 2.6, '#c9bdf0', i);
  r += carve([[540, 398], [596, 395], [598, 500], [542, 503]], BRASS, 7, 11, { soft: false, shade: 9, deep: 18, gap: 5, cross: 0.4 }) + carve(Array.from({ length: 9 }, (_, i) => [569 + 15 * Math.cos(i * 0.698), 428 + 15 * Math.sin(i * 0.698)] as P2), '#3a2458', 5, 12, { pen: 0, shade: 3 }) + carve(Array.from({ length: 9 }, (_, i) => [569 + 15 * Math.cos(i * 0.698), 470 + 15 * Math.sin(i * 0.698)] as P2), '#ff5b9c', 5, 13, { pen: 0, shade: 4 }) + ln([[560, 464, 1], [565, 460, 4], [572, 460, 1]], '#fff', 3);
  // The dial over the door.
  const cx = O.x + O.w / 2, d: P2[] = Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i / 12) * Math.PI; return [cx + Math.cos(a) * 124, 128 + Math.sin(a) * 108] as P2; }); r += carve([...d, [cx + 124, 140], [cx - 124, 142]], BRASS, 9, 14, { soft: false, shade: 14, deep: 26, gap: 6, cross: 0.5 }) + Array.from({ length: 7 }, (_, i) => { const a = Math.PI + ((i + 0.5) / 7) * Math.PI; return ln([[cx + Math.cos(a) * 104, 128 + Math.sin(a) * 90, 5], [cx + Math.cos(a) * 86, 128 + Math.sin(a) * 74, 5]], INK, i); }).join('') + ln([[cx - 104, 100, 1], [cx - 84, 62, 6], [cx - 46, 36, 1]], '#fff3c4', 5);
  return svg(LIW, LIH, `<clipPath id="lifthole"><path clip-rule="evenodd" d="${HOLE}"/></clipPath><g clip-path="url(#lifthole)">${r}</g>`);
}
/** The arrow on the dial. It turns around its foot, which is in the middle of the lower edge. */
export const hand11 = (): string => svg(40, 96, ln([[20, 92, 7], [20, 50, 6], [20, 10, 2]], INK, 2) + fill(poly([[20, 2], [32, 30], [20, 24], [8, 30]]), '#d9155a') + spot(20, 86, 10, INK, 3) + spot(18, 83, 4, '#fff3c4', 2));
/** What falls out of the cabin on to the floor. */
export const spill = (): string => svg(LIW, 130, dry([[O.x + O.w / 2, -60, 150], [O.x + O.w / 2 + 4, 40, 210], [O.x + O.w / 2 - 6, 126, 250]], '#ffd27a', 3, 26) + dry([[O.x + O.w / 2 - 20, -60, 90], [O.x + O.w / 2 - 16, 30, 130], [O.x + O.w / 2 - 30, 96, 150]], '#ffe9b0', 7, 18));
export const LIFT = { ...O, cx: O.x + O.w / 2 };

/** Her shadow, big on the wall. There is not much left of the wings in it. */
export function shadow11(g: Game): HTMLCanvasElement { const c = photo(g, { pose: { body: 'sit', eyes: 'closed', mouth: 'none', ant: 'droop', wings: 'droop' }, wear: 4, bare: true, zoom: 0.94, y: 40, hands: 'arms' }, 1000, 760), k = c.getContext('2d')!; k.globalCompositeOperation = 'source-in'; k.fillStyle = '#231850'; k.fillRect(0, 0, c.width, c.height); return c; }

// ---------------------------------------------------------------- three photos
export const POW = 560, POH = 400;
const FRAME: P2[] = [[8, 10], [POW - 10, 6], [POW - 6, POH - 10], [10, POH - 6]], shot = (inner: string, sky: string): string => svg(POW, POH, clip(poly(FRAME), fill(poly([[-10, -10], [POW + 10, -10], [POW + 10, POH + 10], [-10, POH + 10]]), sky) + inner) + outline(FRAME, 9, INK, 3, false));
/** Her thumb is in every picture she takes. That is why "for once nothing is in the way" means something in MOONRISE. */
export const thumb = (x: number, y: number, r: number, k = 1): string => group(carve([[-60, 170], [-68, 40], [-52, -34], [0, -66], [50, -34], [68, 40], [62, 170]], '#efe6f0', 11, 4, { shade: 20, tone: '#b9a3cc', deep: 44, gap: 8, cross: 0.4 }) + carve([[-36, -6], [-28, -44], [2, -58], [32, -42], [38, -6], [2, 12]], '#ff3d8b', 7, 5, { shade: 9, tone: '#b3125a', deep: 16, gap: 5, width: 2.2 }) + ln([[-16, -38, 1], [0, -46, 7], [16, -40, 1]], '#ffd3e4', 6) + ln([[-34, 40, 1], [2, 34, 4], [34, 42, 1]], '#8f7aa6', 7) + ln([[-28, 54, 1], [4, 49, 3], [28, 56, 1]], '#8f7aa6', 8), x, y, k, r);
const number = (n: 3 | 5, x: number, y: number, k: number, c: string): string => group(ln(n === 5 ? [[106, 4, 26], [22, 8, 28], [14, 86, 27], [70, 82, 26], [112, 124, 30], [92, 186, 30], [8, 196, 20]] : [[8, 14, 20], [70, 0, 28], [104, 40, 30], [52, 88, 26], [114, 124, 30], [92, 190, 30], [4, 196, 20]], c, 3, 1.4, 6), x, y, k);
/** Fifth floor: somebody's door, a note on it, and her knuckles. */
export function landing5(): string {
  let r = fill(poly([[-10, 318], [570, 310], [570, 420], [-10, 420]]), LOW) + grain([[-10, 20], [240, 20]], [[-10, 300], [240, 298]], 8, '#6a57a4', 5, 3, { gaps: 0.4 }) + number(5, 38, 54, 0.92, '#4a3b84') + ln([[-10, 318, 6], [280, 312, 11], [570, 310, 6]], INK, 5) + grain([[-10, 334], [570, 328]], [[-10, 396], [570, 390]], 5, NAVY, 6, 6, { gaps: 0.3 });
  const d: P2[] = [[214, -20], [508, -24], [514, 330], [210, 334]], panel = (x: number, y: number, w: number, h: number, s: number): string => carve([[x, y], [x + w, y - 1], [x + w + 1, y + h], [x + 1, y + h]], '#7a3e60', 6, s, { soft: false, shade: 9, deep: 20, gap: 6, down: [-0.5, -0.86] }); r += carve(d, '#a8557c', 11, 7, { soft: false, shade: 18, deep: 40, gap: 8, cross: 0.4 }) + ln([[226, -10, 2], [224, 150, 7], [226, 310, 2]], '#e08db0', 4) + panel(246, 214, 104, 96, 8) + panel(376, 212, 104, 96, 9) + panel(376, -20, 104, 190, 10) + panel(246, -20, 104, 190, 11);
  r += carve(Array.from({ length: 10 }, (_, i) => [488 + 15 * Math.cos(i * 0.628), 192 + 15 * Math.sin(i * 0.628)] as P2), BRASS, 6, 12, { shade: 6, deep: 10, gap: 4, width: 2 }) + ln([[480, 186, 1], [486, 181, 4], [492, 182, 1]], '#fff6d0', 2);
  // The note.
  const n: P2[] = [[268, 58], [420, 46], [432, 168], [392, 176], [276, 186]]; r += fill(poly(n.map(([x, y]) => [x + 9, y + 12] as P2)), INK, 'opacity=".6"') + carve(n, '#fff6e4', 6, 13, { soft: false, shade: 10, tone: '#d9c5cf', deep: 20, gap: 6, width: 2.2 }) + [[80, 0], [102, 1], [126, 2], [148, 3]].map(([y, i]) => ln([[288 + i, y + 6, 2], [320, y - 2, 5], [346 + 18 * dice(i, 2), y + 4, 5], [i === 3 ? 350 : 404, y - 4, 2]], '#5a4680', i)).join('') + carve([[322, 38], [370, 34], [372, 58], [324, 62]], '#ffd27a', 4, 14, { soft: false, shade: 0, pen: 0 });
  // Her fist, white as in the case, and what it does.
  const f: P2[] = [[176, 430], [180, 352], [160, 300], [152, 250], [164, 224], [190, 212], [212, 220], [226, 204], [252, 200], [272, 214], [288, 208], [312, 220], [318, 238], [334, 244], [342, 270], [330, 310], [302, 346], [290, 430]], line2 = (p: P3[], i: number): string => ln(p, INK, i), soft2 = (p: P3[], i: number): string => ln(p, '#9d86b8', i); r += carve(f, '#efe6f0', 10, 15, { shade: 22, tone: '#b9a3cc', deep: 50, gap: 8, cross: 0.4 }) + line2([[212, 220, 3], [220, 246, 7], [218, 276, 2]], 5) + line2([[272, 214, 3], [274, 242, 7], [268, 274, 2]], 6) + line2([[318, 238, 3], [314, 262, 6], [304, 286, 2]], 7) + soft2([[170, 244, 1], [188, 232, 4], [204, 242, 1]], 8) + soft2([[228, 230, 1], [246, 222, 4], [264, 232, 1]], 9) + soft2([[284, 236, 1], [298, 230, 4], [310, 242, 1]], 10) + soft2([[216, 292, 1], [214, 320, 3], [220, 344, 1]], 11) + soft2([[262, 290, 1], [256, 318, 3], [258, 342, 1]], 12);
  r += carve([[204, 372], [170, 352], [140, 318], [126, 276], [136, 246], [160, 248], [172, 280], [196, 312], [222, 330]], '#efe6f0', 9, 17, { shade: 10, tone: '#b9a3cc', deep: 22, gap: 7, cross: 0.4 }) + carve([[128, 258], [146, 244], [160, 254], [158, 276], [140, 284], [128, 276]], '#ff3d8b', 5, 18, { shade: 5, pen: 0 }) + carve([[128, 384], [150, 364], [176, 374], [204, 360], [232, 374], [258, 360], [284, 374], [312, 366], [320, 432], [118, 432]], '#ffffff', 8, 16, { shade: 12, tone: '#c9b9dc', deep: 24, gap: 6 }) + [164, 208, 252, 292].map((x, i) => ln([[x, 376, 1], [x + 3, 396, 4], [x + 1, 412, 1]], '#9d86b8', i)).join('');
  r += [[118, 214, -2.5], [146, 178, -2], [196, 166, -1.6]].map(([x, y, a], i) => ln([[x, y, 2], [x + Math.cos(a) * 20, y + Math.sin(a) * 20, 9], [x + Math.cos(a) * 40, y + Math.sin(a) * 40, 2]], '#ffc861', i)).join(''); return shot(r + thumb(508, 392, -24, 0.96), WALL);
}
/** Third floor: a good step, seen from where she sits, with her boots on the next one. */
export function landing3(): string {
  let r = ''; for (let i = 0; i < 5; i++) { const y = 330 - i * 84 + i * i * 4, h = 84 - i * 8, x = 20 + i * 26, p: P2[] = [[x - 30, y], [POW - x + 30, y - 4], [POW - x + 22, y + h], [x - 24, y + h]]; r = carve(p, i % 2 ? '#4a3b84' : '#8b79c6', 8, i + 2, { soft: false, shade: i % 2 ? 0 : 10, deep: 26, gap: 7, cross: 0.3, down: [0, 1] }) + r; }
  r = grain([[-10, 10], [570, 8]], [[-10, 60], [570, 58]], 5, '#2c2160', 6, 3) + number(3, 40, 26, 0.4, '#5a48aa') + r;
  // Seen from above the toes point away. The boot is the same one that stands on your mat.
  const b = (x: number, y: number, a: number, s: number): string => `<g transform="translate(${x} ${y}) rotate(${a}) scale(.62)">${group(boot(s).replace(/^(<path[^>]*>)/, ''), -100, -120)}</g>`; r += cast(170, 206, 260, 40, 4) + b(214, 270, 172, 3) + b(340, 272, 189, 5);
  // The hem of her dress, black, with its frill.
  const hem = [[-10, 430], [-10, 382], [60, 356], [150, 340], [280, 334], [410, 340], [500, 356], [570, 380], [570, 430]] as P2[]; r += Array.from({ length: 15 }, (_, i) => { const x = 4 + i * 40, y = 372 - 40 * Math.sin((x / 560) * Math.PI); return carve([[x - 26, y + 24], [x - 22, y - 14], [x, y - 24 + 4 * wob(i, 2)], [x + 22, y - 14], [x + 26, y + 24]], '#ffffff', 6, i, { shade: 6, tone: '#c9b9dc', deep: 12, gap: 5, width: 2 }); }).join('') + fill(poly(hem.map(([x, y]) => [x, y + 6] as P2)), INK) + ln([[90, 392, 1], [170, 374, 6], [260, 370, 1]], '#6a5aae', 4) + ln([[330, 374, 1], [420, 382, 5], [500, 400, 1]], '#6a5aae', 5); return shot(r + thumb(526, 34, 204, 0.92), '#1f1748');
}
/** Outside: a bus stop, a bench, and the moon, which sits there as if it were waiting too. The sky already turns. */
export function street(): string {
  let r = '<g>' + [[0, '#46306f'], [90, '#6d3f86'], [170, '#a85590'], [236, '#e58aa0']].map(([y, c], i) => dry([[-60, Number(y) + 40, 60], [280, Number(y) + 30, 92], [640, Number(y) + 44, 60]], String(c), i + 2, 13)).join('') + '</g>';
  // Roofs on the other side.
  const roof = (p: P2[], c: string, s: number): string => carve(p, c, 8, s, { soft: false, shade: 12, deep: 40, gap: 8, cross: 0.3 }), lit = (x: number, y: number, on: boolean, s: number): string => carve([[x, y], [x + 26, y - 1], [x + 26, y + 34], [x, y + 35]], on ? '#ffd27a' : '#1a1034', 5, s, { soft: false, shade: 0, pen: 0 }) + ln([[x + 13, y, 3], [x + 13, y + 34, 3]], INK, s); r += roof([[-20, 300], [-20, 110], [40, 62], [96, 108], [98, 300]], '#33245e', 3) + roof([[98, 300], [98, 150], [186, 146], [188, 300]], '#443072', 4) + roof([[120, 148], [122, 112], [146, 112], [146, 148]], '#33245e', 5) + roof([[424, 300], [424, 118], [500, 60], [580, 112], [580, 300]], '#33245e', 6) + roof([[456, 92], [456, 44], [482, 44], [482, 74]], '#443072', 7) + [[14, 132, 1], [52, 134, 0], [14, 194, 0], [52, 192, 0], [122, 176, 0], [156, 176, 1], [122, 232, 0], [450, 146, 0], [492, 144, 1], [534, 146, 0], [450, 206, 1], [492, 206, 0]].map(([x, y, on], i) => lit(x, y, !!on, i)).join('');
  r += fill(poly([[-10, 292], [570, 286], [570, 420], [-10, 420]]), '#241a4a') + grain([[-10, 304], [570, 298]], [[-10, 396], [570, 392]], 8, '#120b2a', 7, 6, { gaps: 0.3 }) + ln([[-10, 292, 6], [280, 287, 11], [570, 286, 6]], INK, 6);
  // The moon on the bench.
  const m: P2[] = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.2832; return [318 + Math.cos(a) * 82 * (1 + 0.02 * wob(i, 3)), 180 + Math.sin(a) * 82 * (1 + 0.02 * wob(i, 5))] as P2; }); r += carve(m, '#fff3cf', 8, 8, { shade: 18, tone: '#e3cf9c', deep: 40, gap: 8, cross: 0.3, c: '#7a5a50' }) + within(m, spot(290, 156, 14, '#e8d9a8') + spot(346, 206, 11, '#e8d9a8') + spot(338, 146, 7, '#e8d9a8')) + ln([[260, 150, 1], [268, 128, 7], [290, 112, 1]], '#ffffff', 4);
  r += carve([[222, 250], [416, 246], [420, 264], [220, 268]], '#b9713f', 7, 9, { soft: false, shade: 6, deep: 12, gap: 5 }) + carve([[238, 268], [252, 268], [250, 318], [238, 318]], '#3a2c70', 6, 10, { soft: false, shade: 4, pen: 0 }) + carve([[388, 266], [402, 266], [402, 316], [390, 316]], '#3a2c70', 6, 11, { soft: false, shade: 4, pen: 0 }) + cast(216, 312, 230, 20, 5);
  // The sign, with a bus on it that never comes.
  r += ln([[196, 326, 11], [195, 200, 10], [196, 72, 9]], INK, 10) + ln([[193, 310, 2], [192, 200, 4], [193, 84, 2]], '#8d7cc0', 11) + carve([[150, 40], [240, 34], [244, 100], [154, 106]], '#ffc861', 7, 12, { soft: false, shade: 9, deep: 18, gap: 5 }) + carve([[170, 58], [222, 54], [224, 82], [172, 86]], '#4b2a86', 5, 13, { soft: false, shade: 0, pen: 0 }) + ln([[178, 66, 4], [198, 65, 6], [216, 63, 4]], '#fff3dc', 3) + spot(182, 88, 7, INK) + spot(212, 86, 7, INK);
  // Everything once more in the wet road.
  r += [[318, 334, 92, 13], [312, 352, 64, 10], [326, 370, 76, 8], [316, 388, 40, 6]].map(([x, y, w, q], i) => ln([[x - w, y + 2, 1], [x, y - 2, q], [x + w, y + 1, 1]], '#fff3cf', i)).join('') + ln([[160, 344, 1], [196, 342, 6], [226, 346, 1]], '#ffc861', 5); return shot(r + thumb(504, 382, -30, 0.9), '#33246a') ;
}

export interface Lift { el: HTMLElement; /** `cab`: -1 above, 0 here, 1 below. `gate`: 1 shut, 0.24 open. `spill`: light on the floor. `dial`: degrees. */ set(o: { cab?: number; gate?: number; spill?: number; dial?: number }): void }
/** Everything of the lift in one box, as big as the panel that shows it. */
export async function lift(): Promise<Lift> {
  const [a, b, c, d, e] = await Promise.all([bake(data(shaft()), LIW, LIH), bake(data(cabin()), O.w, O.h, 1.2), bake(data(gate()), O.w, O.h, 1.2), bake(data(liftWall()), LIW, LIH, 1.2), bake(data(spill()), LIW, 130)]), needle = h('i', { html: hand11() }), at = (n: HTMLElement, x: number, y: number): void => { n.style.left = `${x}px`; n.style.top = `${y}px`; }; at(b, O.x, O.y); at(c, O.x, O.y); at(e, 0, 728); at(needle, O.x + O.w / 2 - 20, 38); c.style.transformOrigin = '100% 50%'; needle.style.transformOrigin = '20px 86px';
  return { el: h('div.en-lift', null, a, b, c, d, e, needle), set(o) { if (o.cab !== undefined) b.style.transform = `translateY(${o.cab * (O.h + 40)}px)`; if (o.gate !== undefined) c.style.transform = `scaleX(${o.gate})`; if (o.spill !== undefined) e.style.opacity = String(o.spill); if (o.dial !== undefined) needle.style.transform = `rotate(${o.dial}deg)`; } };
}
/** The staircase one floor down, with her shadow on the wall. `step(n)` is where she stands: 8 is the top step, 0 the last one, below 0 she is on the landing. */
export const FLW = 1100, FLH = 620;
export async function flight(g: Game): Promise<{ el: HTMLElement; step(n: number, hop?: number): void }> {
  const K = 0.62, X = 146, wall = await bake(data(stairwell(true)), 1920 * K, 1097 * K, 1.2), dark = shadow11(g), p = (x: number, y: number): string => `${((x - X) * K).toFixed(1)}px ${(y * K).toFixed(1)}px`, box = h('div.en-shadow', null, dark); wall.style.left = `${-X * K}px`; box.style.clipPath = `polygon(${[p(100, -20), p(1960, -20), p(1938, 32), p(1290, 734), p(1290, 744), p(100, 736)].join(',')})`;
  return { el: h('div.en-flight', null, wall, box), step(n, hop = 0) { const x = 1326 + 72 * Math.max(0, n) + 104 * Math.min(0, n), y = 734 - 78 * Math.max(0, n); dark.style.transform = `translate(${(x - X) * K - 250}px, ${y * K - 352 - hop}px) rotate(${(hop * 0.12).toFixed(2)}deg)`; dark.style.opacity = String(Math.max(0, Math.min(0.92, 0.92 + (n + 6) * 0.3))); } };
}
