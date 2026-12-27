import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { kiss } from '../../art/cards.ts';
import { card } from '../../ui/cutin.ts';
import { INK, PINK, data, dice, doodle, fill, group, poly, spot, svg, wob, type P2, type P3 } from '../../ui/scrap.ts';
import { ln } from '../phone/draw.ts';
import { photo } from '../photo.ts';
import { carve, cast, grain, within } from './ink.ts';
import { bake } from './stage.ts';

/**
 * BZZT: a lamp that is no lamp, one leg for the bit, and the card that she takes back.
 */
export const ZAW = 330, ZAH = 610;
/** Hangs from the ceiling. The mosquito on its label is crossed out, and one can read it as you like. */
export function zapper(on = true): string {
  const tube = on ? '#59b8ff' : '#33406e', core = on ? '#f0fbff' : '#5a6a9e', bar = (p: P3[], s: number): string => ln(p.map(([x, y, w]) => [x + 2, y, w + 5] as P3), INK, s) + ln(p, '#7f8fc0', s) + ln(p.map(([x, y, w]) => [x - 1.5, y, w * 0.34] as P3), '#e3ebff', s + 1);
  let r = ln([[166, -20, 9], [172, 50, 10], [166, 96, 9]], INK, 2) + ln([[163, -20, 2], [169, 50, 3.4], [163, 92, 2]], '#8b7ab8', 3) + carve([[150, 78], [184, 76], [188, 104], [146, 106]], '#ffc861', 6, 4, { soft: false, shade: 6, deep: 10, gap: 4 });
  const roof: P2[] = [[110, 102], [222, 98], [270, 150], [306, 182], [22, 190], [62, 152]]; r += carve(roof, '#4d3c92', 11, 5, { soft: false, shade: 22, deep: 46, gap: 8, cross: 0.5 }) + ln([[118, 114, 1], [84, 146, 7], [50, 174, 1]], '#a592ea', 6) + grain([[124, 108], [214, 104]], [[60, 176], [280, 172]], 4, '#33266e', 5, 7, { gaps: 0.3 });
  // Dark inside, three tubes, and what they do to the air.
  const box: P2[] = [[52, 188], [276, 182], [272, 486], [58, 492]]; r += fill(poly(box), on ? '#123a7c' : '#120d28'); if (on) r += within(box, [98, 164, 230].map((x, i) => ln([[x, 200, 50], [x + 2, 340, 60], [x, 480, 50]], '#1f63b8', i)).join(''), false); r += [98, 164, 230].map((x, i) => ln([[x, 206, 20], [x + 2, 340, 26], [x, 474, 20]], INK, i) + ln([[x, 208, 14], [x + 2, 340, 19], [x, 472, 14]], tube, i) + ln([[x - 2, 220, 3], [x, 340, 8.5], [x - 2, 460, 3]], core, i + 5)).join('');
  r += [66, 98, 131, 164, 197, 230, 263].map((x, i) => bar([[x, 184, 5], [x + 1.5 * wob(i, 3), 336, 6], [x, 490, 5]], i)).join('') + [252, 336, 420].map((y, i) => bar([[48, y + 2, 5], [164, y + 11, 7], [280, y, 5]], i + 9)).join('');
  r += carve([[28, 486], [300, 480], [282, 534], [230, 558], [98, 562], [44, 538]], '#4d3c92', 11, 8, { soft: false, shade: 20, deep: 40, gap: 8, cross: 0.5 }) + ln([[44, 500, 1], [150, 496, 6], [280, 492, 1]], '#a592ea', 9);
  // The label.
  const tag: P2[] = [[214, 500], [290, 492], [298, 566], [220, 576]]; r += carve(tag, '#fff6e4', 6, 10, { soft: false, shade: 7, deep: 12, gap: 5, width: 2 }) + ln([[256, 520, 3], [257, 536, 7], [256, 552, 2]], INK, 3) + ln([[256, 528, 2], [238, 518, 5], [230, 524, 1]], INK, 4) + ln([[257, 528, 2], [274, 516, 5], [284, 520, 1]], INK, 5) + ln([[256, 540, 1.4], [244, 550, 2.4], [238, 560, 0.8]], INK, 6) + ln([[257, 540, 1.4], [270, 548, 2.4], [278, 556, 0.8]], INK, 7) + ln([[257, 520, 1.6], [260, 510, 2], [264, 504, 0.8]], INK, 8) + ln([[228, 562, 5], [256, 534, 8], [286, 506, 5]], '#d9155a', 9); return svg(ZAW, ZAH, r);
}
export const LEW = 350, LEH = 580;
/** One leg in the air, for the bit. The boots are the ones from the hall. */
export function leg(): string {
  const sock: P2[] = [[96, 600], [92, 480], [106, 350], [126, 250], [216, 250], [230, 350], [246, 480], [248, 600]]; let r = carve(sock, '#251b40', 11, 2, { shade: 0, pen: 0 }) + within(sock, [576, 516, 456, 396, 336, 284].map((y, i) => ln([[70, y - 4, 12], [170, y + 13 - i, 23 - i * 1.6], [270, y - 6, 12]], '#ff5b98', i)).join('') + ln([[112, 580, 1], [110, 440, 8], [134, 290, 1]], '#6a58a8', 4) + grain([[222, 270], [236, 380], [244, 600]], [[196, 270], [204, 380], [206, 600]], 4, INK, 4, 6, { gaps: 0.14 }));
  const sole: P2[] = [[82, 100], [78, 46], [92, 34], [134, 30], [146, 62], [186, 64], [244, 36], [296, 10], [330, 20], [340, 52], [330, 82], [290, 70], [180, 106], [128, 110]], boot: P2[] = [[116, 280], [108, 214], [104, 166], [88, 126], [92, 94], [132, 82], [180, 86], [242, 62], [294, 40], [326, 58], [330, 96], [306, 126], [258, 146], [232, 174], [228, 220], [230, 280]];
  r += carve(sole, '#2c1b58', 11, 3, { soft: false, shade: 10, deep: 22, gap: 6 }) + ln([[92, 44, 2], [112, 40, 6], [130, 40, 2]], '#8d74cf', 4) + ln([[196, 70, 2], [250, 46, 6], [306, 24, 2]], '#8d74cf', 5) + carve(boot, '#5a48aa', 12, 6, { shade: 30, deep: 62, gap: 8, cross: 0.6 }) + ln([[104, 128, 2], [122, 104, 9], [160, 100, 2]], '#a99cf0', 7) + ln([[122, 190, 1], [126, 226, 7], [130, 262, 1]], '#a99cf0', 8);
  // Laces up the front, the edge of the shaft, and the bow.
  r += [[254, 152], [240, 178], [234, 206]].map(([x, y], i) => ln([[x - 44, y + 2, 3], [x - 20, y + 9, 8], [x - 1, y - 4, 4]], '#ff9fc8', i)).join('') + ln([[112, 264, 8], [170, 276, 15], [232, 264, 8]], INK, 9) + ln([[114, 258, 4], [170, 268, 9], [230, 257, 4]], '#ff9fc8', 10);
  const bow = (d: number, s: number): string => carve([[0, 0], [d * 34, -36], [d * 64, -26], [d * 62, 18], [d * 36, 32]], PINK, 9, s, { shade: 10, deep: 18, gap: 6 }); return svg(LEW, LEH, r + group(ln([[-6, 10, 6], [-18, 44, 11], [-28, 70, 3]], PINK, 3) + ln([[6, 10, 6], [20, 42, 11], [32, 62, 3]], PINK, 4) + bow(-1, 11) + bow(1, 12) + carve([[-15, -15], [15, -16], [17, 16], [-14, 18]], PINK, 8, 13, { shade: 6, pen: 0 }), 156, 196, 0.9, -8));
}
/** Sparks, for the moment in which it does what it was built for. */
export const sparks = (): string => svg(460, 460, Array.from({ length: 13 }, (_, i) => { const a = i * 0.4833 + 0.1 * wob(i, 2), q = 118 + 20 * wob(i, 3), l = 62 + 46 * (i % 2), c = Math.cos(a), s = Math.sin(a), x = 230 + c * q, y = 230 + s * q; return ln([[x, y, 4], [x + c * l * 0.36 - s * 13, y + s * l * 0.36 + c * 13, 11], [x + c * l * 0.5 + s * 9, y + s * l * 0.5 - c * 9, 10], [x + c * l, y + s * l, 1]], INK, i, 0.4, 2) + ln([[x, y, 2], [x + c * l * 0.36 - s * 13, y + s * l * 0.36 + c * 13, 6], [x + c * l * 0.5 + s * 9, y + s * l * 0.5 - c * 9, 5.4], [x + c * l * 0.92, y + s * l * 0.92, 0.8]], i % 3 ? '#bfe8ff' : '#ffffff', i, 0.4, 2); }).join(''));

export const NBW = 430, NBH = 250;
/** Your notebook, shut, with the band around it. Her card used to stick in it. */
export const notebook = (): string => svg(NBW, NBH, cast(330, 176, 96, 46, 3) + carve([[92, 194], [398, 150], [402, 178], [98, 226]], '#fff1dc', 7, 2, { soft: false, shade: 0, pen: 0 }) + [0, 1, 2].map((i) => ln([[98, 203 + i * 6, 1], [240, 183 + i * 6, 2.6], [396, 160 + i * 6, 1]], '#a98f9e', i)).join('') + carve([[56, 62], [326, 30], [400, 150], [92, 196]], '#3f2a80', 9, 4, { soft: false, shade: 15, deep: 34, gap: 7, cross: 0.4 }) + ln([[72, 70, 1], [180, 55, 6], [300, 42, 1]], '#8f78d4', 5) + ln([[274, 34, 8], [306, 92, 13], [344, 160, 9]], INK, 6) + ln([[272, 34, 5], [304, 92, 9], [342, 160, 6]], '#ff5b98', 7) + carve([[116, 92], [214, 80], [232, 118], [130, 132]], '#fff6e4', 5, 8, { soft: false, shade: 5, pen: 0 }) + ln([[134, 106, 2], [170, 98, 5], [204, 98, 1.4]], '#5a4680', 9) + ln([[142, 119, 2], [172, 112, 4], [198, 111, 1.4]], '#5a4680', 10));

export const IDW = 330, IDH = 216;
/** Her ID the way one sees it from a distance: a photo, some lines, a kiss. For everything that has to be read there is the big one. */
export function idcard(g: Game, flat = false): HTMLElement {
  const p: P2[] = [[12, 14], [316, 8], [320, 196], [16, 204]], face = photo(g, { pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' }, zoom: 1.75, y: 60 }, 104, 120), row = (y: number, x1: number, s: number): string => ln([[152, y + 1, 2], [152 + (x1 - 152) * 0.4, y - 3, 5.6], [x1, y, 1.4]], '#8a4a66', s);
  return h(`div.en-id${flat ? '.flat' : ''}`, null, h('i', { html: svg(IDW + 30, IDH + 24, fill(poly(p.map(([x, y]) => [x + 9, y + 12] as P2)), INK, 'opacity=".75"') + carve(p, '#ffd9e6', 8, 5, { soft: false, shade: 11, tone: '#e6a9c2', deep: 24, gap: 6, width: 2.4, cross: 0.4 }) + ln([[150, 42, 6], [214, 38, 13], [270, 40, 6]], '#d9155a', 6) + row(72, 292, 7) + row(98, 262, 8) + row(124, 284, 9) + spot(300, 30, 6, '#d9155a', 2)) }), h('b', null, face), h('i', { html: svg(IDW, IDH, [[24, 38], [134, 34], [136, 160], [26, 164]].map((q, i, a) => { const z = a[(i + 1) % 4]; return ln([[q[0], q[1], 6], [(q[0] + z[0]) / 2, (q[1] + z[1]) / 2, 8], [z[0], z[1], 6]], INK, i); }).join('')) }), h('img', { src: kiss().toDataURL(), alt: '' }));
}

export interface Zapper { el: HTMLElement; /** It lights, or it does not. It never makes a sound. */ lit(on: boolean): void; /** What one believes to have seen. */ zap(): void }
export async function hangs(): Promise<Zapper> {
  const [off, on] = await Promise.all([bake(data(zapper(false)), ZAW, ZAH), bake(data(zapper(true)), ZAW, ZAH)]), fire = h('i.fire', { html: sparks() }), el = h('div.en-zap', null, h('i.halo'), off, on, fire);
  return { el, lit: (v) => { el.classList.toggle('lit', v); }, zap: () => { fire.animate([{ opacity: 1, transform: 'rotate(-8deg) scale(.7)' }, { opacity: 1, transform: 'rotate(5deg) scale(1.08)', offset: 0.45 }, { opacity: 0, transform: 'rotate(9deg) scale(1.2)' }], { duration: 380, easing: 'steps(6)' }); } };
}

/** The same card held up to your nose, with everything that one can read on it. The words and the photo are those of the first night. */
export function idheld(g: Game): HTMLElement {
  const e = card(g, h('img', { src: 'art/cut/id.webp', alt: '' })), p: P2[] = [[10, 16], [330, 7], [652, 14], [648, 210], [655, 420], [320, 424], [7, 415], [13, 220]], c = '#f3b3cc', wave = (y: number, i: number): string => ln(Array.from({ length: 9 }, (_, q) => [24 + q * 78, y + 13 * Math.sin(q * 1.15 + i * 0.7) + 3 * wob(q, i), q % 2 ? 4 : 2] as P3), c, i);
  // A pattern that is meant to be hard to copy, and a moth that has been stamped over it. Then forty years of trouser pocket in one month.
  const face = Array.from({ length: 12 }, (_, i) => wave(34 + i * 35, i)).join('') + group(doodle('moth', '#fff3f7', 4), 500, 52, 0.78, 9) + ln([[30, 30, 3], [320, 22, 11], [628, 30, 3]], '#d9155a', 4) + ln([[36, 40, 1], [300, 35, 3], [560, 38, 1]], '#ffffff', 5) + ln([[418, 424, 1], [470, 330, 3], [560, 262, 2], [655, 236, 1]], '#c98aa6', 6) + ln([[424, 424, 1], [474, 336, 2], [562, 268, 1.4], [655, 243, 0.6]], '#ffffff', 7) + ln([[20, 330, 1], [54, 366, 3], [72, 420, 1]], '#c98aa6', 8), ear: P2[] = [[592, 13], [655, 14], [652, 74]];
  const sheet = svg(690, 460, `<path d="${poly(p.map(([x, y]) => [x + 15, y + 19]))}" fill="${INK}" opacity=".72"/>` + carve(p, '#ffd9e6', 9, 3, { soft: false, shade: 11, tone: '#eab0c8', deep: 27, gap: 7, width: 2.4, cross: 0.3 }) + within(p, face, false) + carve([[592, 13], [612, 58], [652, 74]], '#fff3f7', 7, 6, { soft: false, shade: 6, tone: '#e0a8bf', deep: 16, gap: 5, width: 2.2 }) + ln([[588, 10, 5], [610, 58, 9], [656, 77, 5]], INK, 9) + `<path d="${poly(ear)}" fill="none"/>` + ln([[10, 16, 4], [330, 7, 8], [590, 12, 6]], INK, 10) + ln([[655, 78, 7], [649, 210, 13], [656, 420, 9]], INK, 11) + ln([[656, 421, 9], [330, 426, 14], [7, 416, 6]], INK, 12));
  const q: P2[] = [[9, 10], [252, 6], [255, 302], [6, 306]], frame = svg(262, 316, q.map((a, i) => { const z = q[(i + 1) % 4], big = i === 1 || i === 2; return ln([[a[0], a[1], big ? 9 : 5], [(a[0] + z[0]) / 2 + 2 * wob(i, 3), (a[1] + z[1]) / 2 + 2 * wob(i, 5), big ? 13 : 7], [z[0], z[1], big ? 9 : 5]], INK, i + 3); }).join('') + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ln([[247, 296 - i * 11, 3], [228 - i * 2.4, 299 - i * 12, 1.8], [214 - i * 3 + 9 * dice(i, 3), 301 - i * 12, 0.6]], INK, i)).join('') + ln([[106, 2, 5], [128, 0, 8], [150, 3, 5]], '#8f86a8', 8) + ln([[108, 1, 1], [128, -1, 2.4], [148, 1, 1]], '#ffffff', 9));
  e.classList.add('en-idheld'); e.style.backgroundImage = ''; e.prepend(h('i', { html: sheet })); e.querySelector('.ci-photo')!.append(h('i', { html: frame })); return e;
}
