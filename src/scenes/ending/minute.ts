import { h } from '../../engine/dom.ts';
import { INK, data, dice, fill, group, poly, spot, svg, type P2, type P3 } from '../../ui/scrap.ts';
import { ln } from '../phone/draw.ts';
import { carve, cast, dry, grain, shade, within } from './ink.ts';
import { bake } from './stage.ts';

/**
 * 3:04: the clock that stops, the coffee that stays hot, and the bus that keeps arriving.
 */
const oval = (x: number, y: number, rx: number, ry: number, n = 14, a0 = 0): P2[] => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * 6.2832; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry] as P2; });

// ---------------------------------------------------------------- the clock
export const RAW = 440, RAH = 270;
/** Seven strokes that every number is made of, in a box of 54 x 92. */
const STROKES: Record<string, P2[]> = { a: [[8, 0], [48, 0]], b: [[54, 7], [54, 40]], c: [[54, 52], [54, 85]], d: [[8, 92], [48, 92]], e: [[0, 52], [0, 85]], f: [[0, 7], [0, 40]], g: [[8, 46], [48, 46]] }, SHOWS: Record<string, string> = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' };
/** Numbers of light. The strokes that are off can still be seen, as in every cheap clock. `day`: the sun makes them pale. */
export function led(time: string, day = false): string {
  let x = 0, off = '', halo = '', on = '', core = ''; const lean = (px: number, y: number): number => x + px + (46 - y) * 0.07;
  [...time].forEach((ch, i) => {
    if (ch === ':') { for (const y of [28, 64]) { halo += spot(lean(5, y), y, 15, '#5a123c', i); on += spot(lean(5, y), y, 8.5, day ? '#e0668f' : '#ff3d8b', i + y); core += spot(lean(4, y), y - 1, 3.4, '#ffd3e4', i); } x += 32; return; }
    Object.entries(STROKES).forEach(([k, [a, b]], j) => { const lit = SHOWS[ch]?.includes(k), s = i * 9 + j, p = (w0: number, w1: number): P3[] => [[lean(a[0], a[1]), a[1], w0], [lean((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), (a[1] + b[1]) / 2, w1], [lean(b[0], b[1]), b[1], w0]]; if (!lit) { off += ln(p(5, 9), '#2b1233', s); return; } halo += ln(p(22, 29), '#5a123c', s); on += ln(p(7, 14.5), day ? '#e0668f' : '#ff3d8b', s); core += ln(p(1.5, 4.4), '#ffd3e4', s); });
    x += 54 + 20;
  }); return svg(x + 20, 132, group(off + (day ? '' : halo) + on + (day ? '' : core), 20, 20));
}
/** A bedside clock as they are sold in station shops: too heavy, with a bar for five more minutes. It stands on the lower edge. */
export function radio(): string {
  const front: P2[] = [[22, 78], [420, 68], [426, 224], [24, 236]], top: P2[] = [[22, 78], [66, 34], [380, 26], [420, 68]], glass: P2[] = [[46, 100], [324, 93], [328, 204], [50, 212]];
  let r = cast(286, 218, 150, 40, 3) + [[64, 226], [366, 220]].map(([x, y], i) => carve([[x, y], [x + 34, y - 1], [x + 28, y + 26], [x + 5, y + 27]], '#241640', 6, i + 2, { soft: false, shade: 0, pen: 0 })).join('');
  r += carve(top, '#8f6cd0', 9, 3, { soft: false, shade: 0, pen: 0 }) + grain([[60, 40], [384, 32]], [[40, 72], [410, 64]], 4, '#6c4bb0', 4, 4, { gaps: 0.4 }) + carve(front, '#5d3a9e', 10, 4, { soft: false, shade: 15, deep: 34, gap: 7, cross: 0.4 }) + ln([[34, 92, 1], [150, 86, 6], [300, 83, 4], [404, 80, 1]], '#a98ae6', 5);
  // The bar that everybody hits in the dark. It is worn where she hits it.
  r += carve([[134, 22], [142, 8], [266, 4], [276, 17], [272, 42], [138, 46]], '#ff3d8b', 7, 6, { soft: false, shade: 8, deep: 15, gap: 5, cross: 0.4 }) + ln([[152, 14, 1], [190, 11, 6], [226, 12, 1]], '#ffc4da', 6);
  r += carve(glass, '#0d0716', 8, 7, { soft: false, shade: 0, pen: 0 }) + ln([[60, 114, 1], [62, 150, 4], [61, 176, 1]], '#3c2a5e', 4) + ln([[72, 108, 1], [120, 105, 4], [150, 105, 1]], '#3c2a5e', 5);
  // Loudspeaker and wheel.
  for (let i = 0; i < 5; i++) r += ln([[346, 112 + i * 13, 3], [372, 110 + i * 13, 6], [402, 111 + i * 13, 3]], INK, i) + ln([[348, 116 + i * 13, 1], [376, 115 + i * 13, 2.4], [400, 115 + i * 13, 1]], '#a98ae6', i + 5);
  return svg(RAW, RAH, r + carve(oval(376, 194, 17, 16), '#ffc861', 6, 8, { shade: 6, deep: 12, gap: 4 }) + ln([[376, 192, 4], [384, 182, 4]], INK, 2));
}

// ---------------------------------------------------------------- the coffee
/** The teacup from the cards, taken off the card: the paper between the handles is cut out, and the steam is a piece of its own, so that it can move. */
export async function coffee(): Promise<HTMLElement> {
  const box = h('div.en-coffee'), i = new Image(); await new Promise<void>((res) => { i.onload = i.onerror = () => res(); i.src = 'art/cards/teacup.webp'; }); if (!i.naturalWidth) return box; const W = i.naturalWidth, H = i.naturalHeight, rim = Math.round(H * 0.468), top = Math.round(H * 0.45), c = document.createElement('canvas'), a = document.createElement('canvas'); c.width = a.width = W; c.height = a.height = H;
  const k = c.getContext('2d', { willReadFrequently: true })!, q = a.getContext('2d')!; k.drawImage(i, 0, 0); q.drawImage(i, 0, 0, W, top, 0, 0, W, top); k.clearRect(0, 0, W, rim); const d = k.getImageData(0, 0, W, H), p = d.data;
  // White paper inside the handles, from two points outwards until the ink stops it.
  for (const [sx, sy] of [[0.115, 0.69], [0.855, 0.66]]) { const todo = [Math.round(sy * H) * W + Math.round(sx * W)], done = new Set(todo); while (todo.length) { const n = todo.pop()!, o = n * 4; if (p[o] + p[o + 1] + p[o + 2] < 500 || p[o + 3] < 20) { p[o + 3] = Math.min(p[o + 3], 255); continue; } p[o + 3] = 0; const x = n % W; for (const m of [x > 0 ? n - 1 : -1, x < W - 1 ? n + 1 : -1, n - W, n + W]) if (m >= 0 && m < W * H && !done.has(m)) { done.add(m); todo.push(m); } } }
  // The thin white edge that the scissors left. On a dark table it would look like a sticker.
  { const todo: number[] = [], done = new Uint8Array(W * H), go = (n: number): void => { if (done[n]) return; const o = n * 4; if (p[o + 3] > 0 && p[o] + p[o + 1] + p[o + 2] < 420) return; done[n] = 1; todo.push(n); }; for (let x = 0; x < W; x++) { go(x); go((H - 1) * W + x); } for (let y = 0; y < H; y++) { go(y * W); go(y * W + W - 1); } while (todo.length) { const n = todo.pop()!, x = n % W; p[n * 4 + 3] = 0; if (x > 0) go(n - 1); if (x < W - 1) go(n + 1); if (n >= W) go(n - W); if (n < W * (H - 1)) go(n + W); } }
  k.putImageData(d, 0, 0); a.className = 'steam'; box.append(c, a); return box;
}

// ---------------------------------------------------------------- the 9
export const STW = 760, STH = 440, BUW = 780, BUH = 400;
/** The street in front of your house, from above the bushes. */
export function street9(): string {
  let r = fill(poly([[-10, -10], [STW + 10, -10], [STW + 10, STH + 10], [-10, STH + 10]]), '#2b1d56') + dry([[-40, 30, 70], [300, 60, 90], [800, 20, 60]], '#3a2770', 3, 13) + dry([[-40, 130, 60], [380, 110, 80], [800, 140, 50]], '#3a2770', 6, 11);
  // Houses on the other side. In one of them somebody else cannot sleep.
  const house = (p: P2[], c: string, s: number): string => carve(p, c, 8, s, { soft: false, shade: 13, deep: 34, gap: 8, cross: 0.3 }), win = (x: number, y: number, on: boolean, s: number): string => carve([[x, y], [x + 36, y - 2], [x + 37, y + 46], [x + 1, y + 47]], on ? '#ffd27a' : '#170f30', 6, s, { soft: false, shade: on ? 6 : 0, pen: 0 }) + ln([[x + 18, y, 4], [x + 19, y + 46, 4]], INK, s) + ln([[x, y + 21, 3], [x + 36, y + 20, 3]], INK, s + 1);
  r += house([[-30, 300], [-30, 76], [70, 20], [168, 70], [172, 300]], '#443072', 2) + house([[172, 300], [170, 112], [356, 106], [360, 300]], '#372663', 3) + house([[360, 300], [360, 60], [470, 8], [560, 56], [562, 300]], '#4b357c', 4) + house([[562, 300], [562, 96], [800, 90], [800, 300]], '#372663', 5) + [[22, 116, 0], [96, 112, 0], [22, 196, 0], [96, 194, 0], [204, 146, 0], [288, 142, 0], [396, 104, 0], [482, 100, 1], [396, 186, 0], [604, 132, 0], [690, 130, 0]].map(([x, y, on], i) => win(x, y, !!on, i + 3)).join('');
  // Wet road and kerb.
  r += fill(poly([[-10, 292], [STW + 10, 284], [STW + 10, STH + 10], [-10, STH + 10]]), '#1c1338') + grain([[-10, 306], [STW + 10, 300]], [[-10, 430], [STW + 10, 426]], 13, '#0e0820', 8, 5, { gaps: 0.25 }) + ln([[-10, 292, 7], [380, 286, 13], [STW + 10, 284, 7]], INK, 6) + ln([[-10, 303, 1], [260, 297, 4], [500, 296, 1]], '#6d5a9e', 7);
  return svg(STW, STH, r + [[90, 372, 90], [420, 392, 130], [640, 356, 80], [250, 418, 70]].map(([x, y, w], i) => ln([[x, y, 1], [x + w * 0.5, y - 2, 6], [x + w, y + 1, 1]], '#4d3a86', i)).join(''));
}
/** In front of the bus: the stop with its sign, and the rain. */
export function stop9(): string {
  let r = ''; for (let i = 0; i < 46; i++) { const x = dice(i, 3) * 820 - 20, y = dice(i, 5) * 430 - 20, l = 26 + 40 * dice(i, 7); r += ln([[x, y, 0.6], [x - l * 0.16, y + l * 0.6, 3.2], [x - l * 0.24, y + l, 0.8]], i % 3 ? '#8f7fcc' : '#d5cbf4', i); }
  const x = 676; r += cast(x - 6, 408, 90, 18, 4) + ln([[x + 3, 418, 17], [x, 250, 15], [x + 2, 60, 15]], INK, 6) + ln([[x - 1, 410, 7], [x - 3, 250, 7], [x - 1, 66, 7]], '#7b68b4', 7) + ln([[x - 3, 400, 1], [x - 5, 250, 2.6], [x - 3, 90, 1]], '#cdbff2', 8);
  r += carve(oval(x, 74, 56, 55, 16, 0.2), '#ff3d8b', 9, 9, { shade: 12, deep: 24, gap: 6, cross: 0.4 }) + carve(oval(x - 1, 73, 38, 37, 14, 0.5), '#fff6e4', 6, 10, { shade: 0, pen: 0 }) + ln([[x + 13, 56, 4], [x - 6, 50, 8], [x - 15, 64, 8], [x - 2, 77, 8], [x + 12, 66, 8], [x + 11, 80, 9], [x - 2, 100, 5]], INK, 3) + ln([[x - 44, 58, 1], [x - 32, 36, 6], [x - 10, 26, 1]], '#ffc4da', 5);
  return svg(STW, STH, r + carve([[x - 34, 150], [x + 36, 148], [x + 37, 224], [x - 33, 226]], '#fff6e4', 6, 12, { soft: false, shade: 7, deep: 14, gap: 5 }) + [0, 1, 2, 3].map((i) => ln([[x - 24, 166 + i * 14, 2], [x + 2, 164 + i * 14, 4], [x + 24 - 14 * dice(i, 4), 165 + i * 14, 1.4]], '#5a4680', i)).join(''));
}
/** The bus itself, from the side, with its nose to the right. Two people sit in it, and one of them has missed his stop long ago. `bare`: only the strokes, for a small drawing. */
export function bus9(bare = false): string {
  const glow = '#fff0be', body: P2[] = [[-60, 344], [-60, 74], [-20, 52], [500, 36], [590, 48], [640, 118], [688, 214], [698, 300], [690, 340], [600, 346]]; let r = '';
  // Its lights, on the wet road.
  r += dry([[676, 280, 26], [730, 306, 54], [800, 348, 96]], '#ffe39a', 3, 9) + cast(-60, 338, 760, 40, 4);
  r += carve(body, '#ffc861', 13, 2, { soft: false, shade: 26, tone: '#dd8f3d', deep: 58, gap: 10, cross: 0.4 }) + ln([[-50, 66, 3], [200, 54, 10], [480, 48, 3]], '#fff0be', 4);
  const pane = (x: number, w: number, s: number, inner = ''): string => { const p: P2[] = [[x, 98], [x + w, 94], [x + w + 1, 200], [x + 1, 203]]; return carve(p, glow, 9, s, { soft: false, shade: 0, pen: 0 }) + within(p, inner + ln([[x + 14, 178, 2], [x + 40, 140, 9], [x + 62, 104, 3]], '#ffffff', s) + shade(p, 10, '#efc777', s, false), false) + ln([[x + 4, 124, 3], [x + w * 0.5, 121, 5], [x + w - 2, 121, 3]], INK, s + 2); };
  // One leans against the glass and sleeps, the other one holds on and reads.
  const sleeper = carve([[196, 214], [186, 176], [212, 160], [250, 172], [262, 214]], '#5d3a9e', 7, 3, { shade: 8, pen: 0 }) + carve(oval(212, 146, 24, 25), '#e9c9b4', 7, 4, { shade: 6, pen: 0 }) + carve([[186, 144], [194, 114], [222, 112], [242, 132], [232, 142], [210, 132], [200, 150]], '#3a2458', 6, 5, { shade: 0, pen: 0 }) + ln([[196, 150, 1], [203, 154, 4], [210, 151, 1]], INK, 5), reader = carve([[344, 214], [352, 166], [380, 154], [408, 168], [416, 214]], '#c2417c', 7, 6, { shade: 8, pen: 0 }) + carve(oval(382, 138, 23, 25), '#e9c9b4', 7, 7, { shade: 6, pen: 0 }) + carve([[356, 142], [360, 110], [388, 104], [408, 118], [406, 134], [380, 124]], '#1f1440', 6, 8, { shade: 0, pen: 0 }) + carve([[396, 166], [436, 158], [442, 194], [402, 202]], '#fff6e4', 6, 9, { soft: false, shade: 5, pen: 0 });
  r += pane(-40, 116, 3) + pane(100, 176, 4, sleeper) + pane(300, 164, 5, reader);
  // Door, and the windscreen with the driver's mirror.
  r += carve([[486, 92], [540, 92], [546, 330], [488, 332]], '#c9723a', 9, 6, { soft: false, shade: 10, deep: 20, gap: 7 }) + carve([[497, 108], [530, 108], [534, 236], [498, 238]], glow, 6, 7, { soft: false, shade: 6, pen: 0 }) + ln([[515, 108, 5], [517, 326, 5]], INK, 4);
  const front: P2[] = [[562, 92], [602, 92], [634, 142], [654, 206], [566, 208]]; r += carve(front, glow, 10, 8, { soft: false, shade: 0, pen: 0 }) + within(front, ln([[576, 190, 2], [596, 150, 9], [600, 106, 3]], '#fff', 4) + carve([[588, 214], [592, 176], [616, 166], [640, 180], [650, 214]], '#2b1d56', 7, 3, { shade: 0, pen: 0 }) + carve(oval(618, 152, 18, 19), '#e9c9b4', 6, 4, { shade: 5, pen: 0 }) + carve([[596, 146], [600, 130], [622, 126], [642, 140], [646, 146]], '#d9155a', 6, 5, { shade: 0, pen: 0 }), false) + ln([[640, 120, 6], [668, 116, 7], [672, 130, 5]], INK, 3) + carve([[662, 128], [682, 126], [684, 166], [664, 168]], '#3a2458', 6, 6, { soft: false, shade: 0, pen: 0 });
  // The sign over the windscreen, a pink stripe, a big 9.
  r += carve([[536, 18], [628, 26], [624, 76], [534, 72]], '#120a22', 8, 9, { soft: false, shade: 0, pen: 0 }) + ln([[592, 36, 4], [578, 33, 7], [572, 43, 7], [582, 51, 7], [592, 44, 7], [591, 54, 7], [583, 66, 4]], '#ffb347', 3) + ln([[-56, 230, 9], [200, 226, 17], [470, 226, 9]], '#ff3d8b', 6) + ln([[560, 230, 7], [630, 230, 15], [684, 232, 7]], '#ff3d8b', 7) + ln([[-56, 246, 3], [200, 243, 6], [470, 242, 3]], INK, 8);
  r += carve(oval(384, 276, 38, 38), '#fff6e4', 7, 11, { shade: 6, deep: 14, gap: 5 }) + ln([[397, 260, 4], [380, 253, 8], [371, 267, 8], [383, 279, 8], [397, 268, 8], [396, 283, 9], [383, 301, 5]], INK, 3) + carve(oval(668, 276, 20, 23), '#fffbe0', 8, 12, { shade: 5, pen: 0 }) + ln([[-50, 318, 4], [200, 322, 9], [600, 318, 4]], INK, 6);
  // Wheels.
  for (const x of [96, 600]) r += fill(poly(oval(x, 330, 68, 64)), INK) + carve(oval(x, 336, 54, 52), '#2b1d44', 10, x, { shade: 10, deep: 26, gap: 7, c: '#8f7fcc' }) + carve(oval(x, 336, 25, 24), '#cdbff2', 7, x + 1, { shade: 7, deep: 13, gap: 4 }) + [0, 1, 2, 3, 4].map((i) => spot(x + Math.cos(i * 1.257) * 13, 336 + Math.sin(i * 1.257) * 13, 3.4, INK, i)).join('');
  return bare ? r : svg(BUW, BUH, r);
}
/** All of it as one picture that lives: the bus comes closer and closer, by less and less. */
export async function arriving(): Promise<{ el: HTMLElement; bus: HTMLElement }> {
  const [a, b, c] = await Promise.all([bake(data(street9()), STW, STH, 1.1), bake(data(bus9()), BUW, BUH, 1.1), bake(data(stop9()), STW, STH, 1.1)]); b.className = 'bus'; return { el: h('div.en-nine', null, a, b, c), bus: b };
}
