import { INK, clip, dice, group, poly, round, svg, type P2, type P3 } from '../../ui/scrap.ts';
import { dot, ln, ring, sh } from '../phone/draw.ts';
import { black, carve, cast, dry, engrave, grain, within } from './ink.ts';

/** Things that stand on your table at the end of a week. They get the light of the room from outside, with `under`. */
/** The same drawing in another light: every colour is multiplied, ink stays ink. */
export const under = (markup: string, r: number, g: number, b: number): string => markup.replace(/#([0-9a-f]{6})\b/gi, (_, x: string) => `#${[r, g, b].map((k, i) => Math.min(255, Math.round(parseInt(x.slice(i * 2, i * 2 + 2), 16) * k)).toString(16).padStart(2, '0')).join('')}`);
export const MOONLIGHT = [0.63, 0.69, 1] as const;

// ---------------------------------------------------------------- toast
const SLICE: P2[] = [[56, 122], [32, 78], [80, 34], [150, 48], [216, 30], [268, 72], [246, 124], [252, 262], [152, 274], [54, 262]], FACE: P2[] = [[76, 118], [56, 80], [94, 54], [150, 66], [206, 50], [246, 80], [226, 118], [231, 242], [152, 252], [75, 243]];
/** Where the teeth went in, one after the other: from the upper right corner to the burnt one. */
const BITES: [number, number, number][] = [[262, 58, 52], [208, 28, 46], [274, 132, 50], [150, 36, 44], [122, 96, 46], [196, 118, 62], [232, 206, 50], [158, 184, 52], [84, 60, 48]];
/** One slice. `jam` is for the second one, which is nothing like the first. */
export function toast(bites = 0, w = 300, jam = false, seed = 1): string {
  if (bites > 3) { let c = cast(70, 250, 170, 26, 3); for (let i = 0; i < 15; i++) { const x = 60 + dice(i, 2) * 190, y = 224 + dice(i, 3) * 50, r = 3 + dice(i, 4) * 8; c += dot(x + 1.5, y + 2, r + 2.6, INK, i) + dot(x, y, r, i % 3 ? '#e6a95c' : '#8a4f22', i); } return svg(w, w, group(c, 0, 0, w / 300)); }
  const cut = BITES.slice(0, [0, 3, 6, 9][bites]), holes = cut.map(([x, y, r], i) => poly(round(x, y, r, 1, 13, i, 0.07))).join(''), id = `eb${bites}${jam ? 'j' : ''}${seed}${w}`;
  // The thickness of the slice first: the crust that turns away from the light.
  let r = carve(SLICE.map(([x, y]) => [x + 13, y + 5] as P2), '#96531f', 9, 4, { shade: 10, pen: 0 }) + carve(SLICE, '#cf8436', 9, seed + 2, { shade: 16, deep: 26, gap: 7, cross: 0.5 }) + sh(FACE, '#ffd992');
  r += within(FACE, dry([[90, 100, 26], [150, 92, 44], [214, 100, 26]], '#f2b862', seed, 9) + dry([[86, 158, 40], [156, 166, 60], [222, 156, 34]], '#f2b862', seed + 3, 12) + dry([[92, 222, 26], [160, 226, 42], [222, 220, 24]], '#f2b862', seed + 5, 9) + engrave(FACE, { deep: 26, gap: 8, width: 2.4, c: '#a55f22', seed, cross: 0.4 }) + Array.from({ length: 22 }, (_, i) => ln([[82 + dice(i, seed) * 138, 72 + dice(i, seed + 1) * 160, 2.5], [87 + dice(i, seed) * 138, 74 + dice(i, seed + 1) * 160, 4]], '#b8702c', i, 0.8, 2)).join(''));
  r += ln([...FACE.slice(6), ...FACE.slice(0, 3)].map(([x, y], i) => [x, y, 2 + 3 * dice(i, seed)] as P3), '#8a4a1a', seed) + ln([[50, 84, 2], [70, 54, 6], [96, 44, 2]], '#ffe7b4', 4) + ln([[62, 150, 1], [64, 196, 5], [62, 236, 2]], '#f3b56a', 6);
  // One corner is charcoal.
  r += within(SLICE, black([[36, 214], [84, 210], [112, 244], [116, 290], [30, 290]], 34, seed + 4, { c: '#1d0f14', down: [-0.6, 0.8], gap: 7 }));
  if (!jam) { const b: P2[] = [[92, 132], [122, 110], [172, 104], [212, 122], [222, 158], [206, 178], [208, 214], [194, 222], [184, 188], [150, 184], [138, 206], [124, 204], [120, 180], [96, 166]]; r += carve(b, '#fff1b0', 6, 7, { shade: 9, deep: 22, gap: 7, width: 2 }) + carve([[126, 128], [172, 121], [186, 148], [138, 157]], '#fffbe2', 6, 8, { soft: false, shade: 9, pen: 0 }) + ln([[104, 148, 1], [108, 134, 5], [122, 122, 1]], '#ffffff', 9); }
  else { const j: P2[] = [[74, 92], [110, 66], [150, 80], [200, 62], [236, 88], [224, 130], [230, 184], [214, 226], [200, 194], [178, 200], [166, 246], [148, 204], [116, 198], [104, 228], [90, 188], [80, 142]]; r += carve(j, '#e02a6e', 7, 7, { shade: 16, tone: '#97144a', deep: 40, gap: 8, cross: 0.5 }) + ln([[92, 116, 2], [104, 90, 9], [134, 84, 3]], '#ffb3cf', 9) + ln([[176, 92, 2], [200, 84, 7], [214, 96, 2]], '#ffb3cf', 10) + [[126, 134], [170, 122], [196, 158], [140, 168], [110, 158], [178, 176]].map(([x, y], i) => dot(x, y, 7 + 3 * dice(i, 3), '#97144a', i) + dot(x - 2, y - 3, 2.4, '#ffd0e0', i)).join(''); }
  if (cut.length) r = `<mask id="${id}"><rect x="-20" y="-20" width="340" height="340" fill="#ffffff"/><path d="${holes}" fill="#000000"/></mask><g mask="url(#${id})">${r}${clip(poly(SLICE.map(([x, y]) => [x + 6, y + 2])), cut.map(([x, y, q], i) => ln(ring(x, y, q + 7, q + 7, 17, i, 6.6), '#fff0c4', i)).join('') + cut.map(([x, y, q], i) => ln(ring(x, y, q + 1, q + 1, 9, i, 6.6), INK, i)).join(''))}</g>`;
  return svg(w, w, group(r, 0, 0, w / 300));
}
export const PLW = 600, PLH = 200;
/** A plate, with its shadow on the table. */
export const plate = (): string => { const o = round(296, 92, 262, 0.27, 15, 2, 0.012), i = round(296, 86, 178, 0.24, 13, 4, 0.012); return svg(PLW, PLH, cast(120, 128, 470, 58, 3) + sh(o.map(([x, y]) => [x + 10, y + 18] as P2), INK) + carve(o, '#efe4f6', 10, 2, { shade: 18, deep: 44, gap: 8, cross: 0.5, tone: '#a796cc' }) + ln(ring(296, 88, 226, 55, 4, 5, 6.5), '#d9698f', 5) + sh(i, '#dccff0') + engrave(i, { deep: 26, gap: 8, width: 2.6, seed: 5, down: [-0.5, -0.866] }) + ln(ring(296, 86, 178, 43, 5, 6, 6.5), INK, 6) + ln([[52, 86, 1], [84, 58, 8], [160, 38, 3]], '#ffffff', 7)); };
/** Three thin lines that rise from anything warm. */
export const steam = (c = '#cfd6ff'): string => svg(200, 200, [0, 1, 2].map((i) => ln([[40 + i * 56, 196, 2], [58 + i * 54, 150, 7], [34 + i * 56, 104, 8], [56 + i * 54, 56, 6], [44 + i * 55, 10, 1]], c, i + 3, 1, 7)).join(''));

// ---------------------------------------------------------------- the toaster
export const TRW = 520, TRH = 420;
/** What glows in it: it belongs between the back and the slices. */
export const embers = (): string => svg(TRW, TRH, Array.from({ length: 19 }, (_, i) => { const x = 116 + i * 14.4, l = 44 + 78 * dice(i, 3); return ln([[x, 128, 15], [x + (x - 246) * 0.12, 128 - l * 0.5, 11], [x + (x - 246) * 0.3, 128 - l, 1]], i % 3 ? '#ff8a3c' : '#ffc861', i, 0.9, 4); }).join('') + sh([[92, 100], [398, 96], [404, 134], [88, 138]], '#ffb347', false));
/** The front of the toaster. `on` means the lever is down. */
export function toaster(on: boolean): string {
  const body: P2[] = [[58, 186], [70, 128], [120, 106], [250, 100], [378, 104], [426, 126], [440, 186], [446, 330], [420, 356], [250, 362], [80, 358], [50, 332]], M = '#86bfae', top: P2[] = [[84, 124], [120, 108], [376, 104], [414, 124], [396, 140], [250, 144], [104, 142]]; let r = cast(60, 344, 470, 56, 5) + [100, 372].map((x, i) => carve([[x, 350], [x + 42, 349], [x + 36, 378], [x + 6, 379]], '#2a2350', 8, i, { soft: false, shade: 8, pen: 0 })).join('');
  r += carve(body, M, 13, 3, { shade: 34, deep: 92, gap: 10, cross: 0.7 }) + sh(top, on ? '#ffb347' : '#241a3c') + within(top, on ? ln([[96, 124, 3], [250, 118, 9], [404, 122, 3]], '#fff0b8', 3) : grain([[90, 116], [410, 112]], [[100, 140], [400, 138]], 4, '#4a3f78', 4, 3)) + ln([[84, 124, 6], [104, 142, 9], [250, 145, 11], [396, 141, 9], [414, 124, 6]], INK, 5);
  // Its face: two stripes, a dial, and the lever that never comes up on its own.
  r += ln([[68, 232, 3], [250, 240, 13], [428, 230, 4]], '#fff3dc', 6) + ln([[70, 258, 2], [250, 265, 6], [426, 256, 2]], '#fff3dc', 7) + ln([[86, 176, 2], [92, 150, 10], [128, 134, 3]], '#e4fff4', 8) + ln([[76, 200, 1], [74, 214, 6], [75, 224, 1]], '#e4fff4', 9) + carve(round(150, 306, 27, 1, 11, 3), '#fff3dc', 8, 4, { shade: 9, gap: 6, deep: 14, width: 2 }) + ln([[150, 306, 5], [162, 290, 8]], INK, 5) + [0, 1, 2, 3, 4].map((i) => { const a = -2.6 + i * 0.52; return ln([[150 + Math.cos(a) * 38, 306 + Math.sin(a) * 38, 4], [150 + Math.cos(a) * 45, 306 + Math.sin(a) * 45, 3]], INK, i); }).join('');
  const y = on ? 300 : 196; r += ln([[442, 176, 11], [446, 250, 13], [447, 324, 10]], INK, 3) + carve([[438, y], [492, y - 6], [498, y + 24], [440, y + 28]], '#e06a9a', 9, 6, { shade: 9, pen: 0 }) + ln([[450, y + 6, 1], [468, y + 3, 5], [484, y + 4, 1]], '#ffd0e0', 7);
  return svg(TRW, TRH, r + (on ? ln([[92, 154, 2], [250, 160, 8], [408, 152, 2]], '#ffc861', 9) + dry([[110, 172, 12], [250, 176, 22], [392, 170, 10]], '#d9b878', 5, 6) : ''));
}
/** Only the wall towards you, so that the slices can stand behind it. */
export const front = (on: boolean): string => { const m = toaster(on), a = m.indexOf('>') + 1, b = m.lastIndexOf('</svg>'); return m.slice(0, a) + clip(poly([[-20, 128], [84, 128], [104, 143], [250, 147], [396, 142], [416, 126], [560, 126], [560, 440], [-20, 440]]), m.slice(a, b)) + '</svg>'; };
