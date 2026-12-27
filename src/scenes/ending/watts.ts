import type { BulbId } from '../../content/types.ts';
import { INK, bend, data, dice, fill, group, ink, outline, poly, spot, svg, wob, type P2, type P3 } from '../../ui/scrap.ts';
import { curve, stroke } from '../../art/brush.ts';
import { lamp } from '../phone/gifts.ts';
import { ln, ring } from '../phone/draw.ts';
import { kiss } from '../phone/things.ts';
import { carve, cast, dry, engrave, grain, shade, within } from './ink.ts';
import { bake } from './stage.ts';

/**
 * THREADBARE happens in Watt's lamp shop. The goods on his shelves are cut out of the painted bedroom, so they are real ink; the shelves, the hooks and the lamps are drawn around them.
 * The lamps are the ones he sells in the evening.
 */
const W = 1920, H = 1097, WOOD = '#8f5b6c', DARK = '#5a3650', BRASS = '#d9a146';
const board = (p: P2[], c: string, s: number, w = 6): string => carve(p, c, w, s, { soft: false, shade: 6, deep: 14, gap: 5, width: 2.2 });
/** What stands in the compartments: x, y, width and height in the painting (counted as 1600 wide), and whether it is turned around. */
const GOODS: readonly (readonly [number, number, number, number, number])[] = [[212, 338, 170, 92, 0], [272, 452, 166, 91, 0], [212, 546, 170, 94, 1], [1202, 452, 166, 92, 0], [30, 160, 168, 98, 0], [210, 452, 166, 91, 1], [326, 648, 120, 82, 0], [1286, 452, 140, 90, 1], [1040, 398, 112, 90, 0], [1046, 520, 98, 80, 1]];
/** The two cabinets. Every compartment: x, y, w, h, and which goods; -1 is a box of his own. */
const SHELF: readonly (readonly [number, number, number, number, number])[] = (() => {
  const o: [number, number, number, number, number][] = [], rows = [[-24, 136], [128, 140], [284, 142], [442, 146], [604, 150], [770, 150]], a = [[7, 1], [4, 0], [-2, 5], [2, 8], [-1, 3], [9, 6]], b = [[2, 4], [3, 9], [0, -1], [6, 5], [1, -2], [7, 4]];
  rows.forEach(([y, h], i) => { o.push([-14, y, 234, h, a[i][0]], [236, y, 226, h, a[i][1]], [1458, y, 226, h, b[i][0]], [1700, y, 234, h, b[i][1]]); }); return o;
})();
/** The lamps on their hooks: x and y of the hook, size, colour, and whether it burns. */
const LAMPS: readonly (readonly [number, number, number, BulbId, boolean])[] = [
  [142, 124, 0.4, 'warm', true], [352, 124, 0.38, 'rose', true], [274, 280, 0.5, 'warm', true], [414, 280, 0.36, 'mint', true], [92, 440, 0.46, 'violet', true], [332, 440, 0.44, 'warm', true], [200, 602, 0.36, 'warm', false], [330, 602, 0.42, 'gold', true],
  [1530, 124, 0.38, 'warm', true], [1652, 124, 0.34, 'mint', true], [1810, 124, 0.42, 'warm', true], [1580, 280, 0.5, 'night', true], [1762, 280, 0.4, 'warm', true], [1880, 280, 0.34, 'rose', true], [1500, 440, 0.42, 'warm', true], [1674, 440, 0.44, 'warm', false], [1846, 440, 0.44, 'violet', true], [1590, 602, 0.44, 'rose', true], [1770, 602, 0.46, 'warm', true],
  [520, 250, 0.5, 'warm', true], [626, 214, 0.44, 'rose', true], [1296, 214, 0.46, 'warm', true], [1404, 252, 0.48, 'mint', true], [506, 520, 0.44, 'warm', true], [1420, 520, 0.44, 'warm', true], [760, 206, 0.42, 'warm', true], [1170, 206, 0.42, 'violet', true],
];
const LIGHT: Record<BulbId, string> = { warm: '255,190,90', rose: '255,120,170', mint: '140,235,180', violet: '170,130,255', night: '120,170,255', gold: '255,205,90', moon: '220,225,255' };
/** A carton with a lamp in it, seen from the front, a little open. */
const carton = (x: number, y: number, w: number, h: number, c: string, s: number): string => { const p: P2[] = [[x, y - h], [x + w * 0.76, y - h - 3], [x + w * 0.77, y], [x + 2, y + 2]], q: P2[] = [[x + w * 0.76, y - h - 3], [x + w, y - h - 12], [x + w - 1, y - 9], [x + w * 0.77, y]]; return carve(q, c, 4, s + 1, { soft: false, shade: 0, deep: 30, gap: 5, from: -1, width: 2.2 }) + carve(p, c, 5, s, { soft: false, shade: 7, deep: 16, gap: 5, width: 2.2 }) + ln([[x + w * 0.3, y - h * 0.7, 2], [x + w * 0.22, y - h * 0.46, 4], [x + w * 0.32, y - h * 0.26, 4], [x + w * 0.46, y - h * 0.26, 4], [x + w * 0.55, y - h * 0.46, 4], [x + w * 0.46, y - h * 0.7, 2]], INK, s) + ln([[x + w * 0.32, y - h * 0.18, 3], [x + w * 0.46, y - h * 0.18, 3]], INK, s + 3); };
/** The one that is not for sale: burnt out, with a kiss on the glass, on a saucer of its own. */
const kept = (x: number, y: number): string => cast(x - 70, y - 6, 190, 14, 4) + carve([[x - 56, y - 12], [x, y - 17], [x + 58, y - 12], [x + 40, y + 2], [x - 38, y + 3]], '#cfc6dc', 5, 3, { shade: 6, deep: 10, gap: 4, width: 2 }) + `<g transform="translate(${x} ${y - 8}) rotate(180) scale(.36)">${group(lamp('warm', false), -200, 0)}</g>` + group(kiss('#d9155a', 3), x - 4, y - 82, 0.42, -14, 'opacity=".9"') + ln([[x + 18, y - 34, 2], [x + 44, y - 40, 2.4], [x + 60, y - 30, 2]], '#f3e2bb', 3) + carve([[x + 58, y - 44], [x + 108, y - 50], [x + 112, y - 20], [x + 62, y - 14]], '#fff3dc', 4, 5, { soft: false, shade: 4, deep: 8, gap: 4, width: 1.6 }) + ln([[x + 68, y - 34, 1.4], [x + 86, y - 38, 3], [x + 102, y - 38, 1.4]], '#b3123f', 2) + ln([[x + 70, y - 24, 1.2], [x + 84, y - 27, 2.4], [x + 98, y - 28, 1.2]], '#b3123f', 5);
/** The wall behind her, light and all. */
export async function lampWall(): Promise<HTMLCanvasElement> {
  const e = document.createElement('canvas'); e.width = 2304; e.height = 1317; const c = e.getContext('2d')!, z = e.width / W; c.scale(z, z); const room = new Image(); room.src = 'art/room/noon.webp'; await room.decode().catch(() => {});
  // Between the cabinets: old boards, hardly lit.
  let r = fill(poly([[-10, -10], [W + 10, -10], [W + 10, H + 10], [-10, H + 10]]), '#4d3650'); for (let i = 0; i < 11; i++) { const x = 470 + i * 98; r += ln([[x, -10, 5], [x + 5 * wob(i, 1), 300, 8], [x + 5 * wob(i, 2), 640, 6], [x, 1100, 8]], '#1c1022', i) + (i < 10 ? grain([[x + 14, -10], [x + 12, 540], [x + 14, 1100]], [[x + 86, -10], [x + 88, 540], [x + 84, 1100]], 4, '#2c1a31', 4, i, { gaps: 0.5 }) + ln([[x + 9, 40 + 60 * dice(i, 3), 1], [x + 11, 260 + 90 * dice(i, 4), 5], [x + 9, 520, 1]], '#7a5673', i + 7) : ''); }
  const wall = await bake(data(svg(W, H, r)), W, H, z); c.drawImage(wall, 0, 0, W, H);
  if (room.width) { const u = room.width / 1600; for (const [x, y, w, h, i] of SHELF) { if (i < 0) { c.fillStyle = '#1a0f22'; c.fillRect(x, y, w, h); continue; } const [a, b, p, q, turn] = GOODS[i], k = Math.max(w / p, h / q), sw = w / k, shh = h / k; c.save(); c.translate(x + w / 2, y + h / 2); if (turn) c.scale(-1, 1); c.drawImage(room, (a + (p - sw) / 2) * u, (b + q - shh) * u, sw * u, shh * u, -w / 2, -h / 2, w, h); c.restore(); } }
  // Old varnish over everything that is painted: the shop is lit from the hooks, not from the window.
  c.globalCompositeOperation = 'multiply'; c.fillStyle = '#b08fa6'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  let s = ''; for (const [x, y, w, h, i] of SHELF) {
    s += fill(poly([[x, y], [x + w, y], [x + w, y + 16], [x + w * 0.7, y + 26], [x + w * 0.4, y + 18], [x + 16, y + 34], [x, y + h * 0.7]]), INK, 'opacity=".78"') + grain([[x + 4, y + 20], [x + w - 4, y + 18]], [[x + 4, y + 52], [x + w - 4, y + 44]], 5, INK, 4, Math.round(x + y), { gaps: 0.2 });
    if (i === -1) s += carton(x + 22, y + h - 4, 84, 74, '#e8b45a', 3) + carton(x + 112, y + h - 4, 82, 66, '#c9799b', 5) + carton(x + 40, y + h - 80, 76, 46, '#a792cf', 8); if (i === -2) s += kept(x + w * 0.4, y + h - 6);
  }
  const side = (x0: number, x1: number, m: number, n: number): string => [[-24, 136], [128, 140], [284, 142], [442, 146], [604, 150], [770, 150]].map(([y, h], i) => board([[x0, y + h], [x1, y + h - 3], [x1, y + h + 14], [x0, y + h + 17]], WOOD, n + i) + ln([[x0 + 20, y + h + 4, 1], [x0 + 200, y + h + 2, 3.4], [x1 - 60, y + h + 3, 1]], '#d9a0ab', n + i) + cast(x0, y + h + 18, x1 - x0, 15, n + i, INK, 0)).join('') + [x0, m, x1 - 16].map((x, i) => board([[x, -20], [x + 17, -20], [x + 16, 960], [x, 960]], i === 1 ? DARK : WOOD, n + 9 + i)).join('');
  s += side(-14, 480, 219, 1) + side(1440, 1934, 1682, 20);
  // Two rails for the hooks behind her, and the wire that feeds everything.
  s += board([[480, 196], [1440, 190], [1440, 212], [480, 219]], WOOD, 40) + board([[480, 498], [1440, 494], [1440, 515], [480, 520]], WOOD, 41);
  c.drawImage(await bake(data(svg(W, H, s)), W, H, z), 0, 0, W, H);
  // The light of every lamp lies on what is around it. The lamps come last, so that they stay ink.
  c.globalCompositeOperation = 'lighter'; for (const [x, y, k, kind, on] of LAMPS) { if (!on) continue; const cy = y + 250 * k; for (const [R, a] of [[300 * k + 90, 0.3], [150 * k + 40, 0.36]]) { const q = c.createRadialGradient(x, cy, 0, x, cy, R); q.addColorStop(0, `rgba(${LIGHT[kind]},${a})`); q.addColorStop(0.45, `rgba(${LIGHT[kind]},${a * 0.36})`); q.addColorStop(1, `rgba(${LIGHT[kind]},0)`); c.fillStyle = q; c.fillRect(x - R, cy - R, R * 2, R * 2); } } c.globalCompositeOperation = 'source-over';
  const l = LAMPS.map(([x, y, k, kind, on], i) => ln([[x, y - 8, 4], [x + 5, y + 2, 5], [x, y + 10, 4]], INK, i) + `<g transform="translate(${x} ${y - 2}) rotate(${(7 * wob(i, 4)).toFixed(1)}) scale(${k})">${group(lamp(kind, on), -200, 0)}</g>`).join('');
  c.drawImage(await bake(data(svg(W, H, l)), W, H, z), 0, 0, W, H); return e;
}

/** The counter, the same size as the table. Lighter wood, a straight edge, and a brass strip that many elbows have polished. */
export const COUNTER = [2060, 320] as const;
export function counterTop(): string {
  const [w, h] = COUNTER, top: P2[] = [[-10, 16], [500, 11], [1030, 9], [1560, 11], [2070, 16], [2070, 330], [-10, 330]]; let r = fill(poly(top), '#a5697c');
  r += [74, 150, 236].map((y, i) => ln([[-10, y + 3, 3], [480, y - 2, 6], [1030, y - 4, 4], [1580, y - 2, 6], [2070, y + 3, 3]], '#4a2540', i)).join('') + grain([[-10, 40], [1030, 32], [2070, 40]], [[-10, 310], [1030, 310], [2070, 310]], 17, '#7d4560', 5, 3, { gaps: 0.3 }) + grain([[-10, 44], [1030, 36], [2070, 44]], [[-10, 306], [1030, 304], [2070, 306]], 9, '#c98f9b', 4, 8, { gaps: 0.6 });
  r += fill(poly([[-10, 14], [1030, 7], [2070, 14], [2070, 33], [1030, 27], [-10, 33]]), BRASS) + ln([[-10, 19, 2], [700, 13, 6], [1500, 13, 5], [2070, 19, 2]], '#fff0b8', 2) + ln([[-10, 31, 5], [1030, 25, 8], [2070, 31, 5]], INK, 4) + ln([[-10, 13, 7], [500, 8, 10], [1030, 6, 8], [1560, 8, 10], [2070, 13, 7]], INK, 5) + Array.from({ length: 14 }, (_, i) => spot(70 + i * 148, 22 - 7 * Math.sin(((70 + i * 148) / w) * Math.PI), 4.4, INK, i)).join(''); return svg(w, h, r);
}
/** An old till. It stands at three hundred and four. */
export const TILLW = 430, TILLH = 420;
export function till(): string {
  const body: P2[] = [[48, 306], [58, 214], [86, 150], [122, 118], [300, 114], [338, 146], [366, 212], [374, 302]], roof: P2[] = [[120, 120], [126, 40], [150, 24], [276, 22], [298, 38], [304, 116]], red = '#a43a5e';
  let r = cast(24, 372, 420, 34, 3) + carve([[372, 236], [404, 232], [406, 250], [374, 254]], '#b9b0cf', 5, 9, { soft: false, shade: 5, deep: 8, gap: 4, width: 2 }) + carve([[396, 176], [414, 172], [418, 246], [400, 250]], '#b9b0cf', 5, 10, { soft: false, shade: 5, deep: 10, gap: 4, width: 2 }) + carve([[392, 146], [404, 134], [420, 140], [424, 160], [412, 176], [396, 170]], INK, 4, 11, { pen: 0 }) + ln([[400, 146, 2], [406, 142, 4], [412, 144, 2]], '#fff', 2);
  r += carve(roof, red, 8, 2, { shade: 16, deep: 34, gap: 6, cross: 0.4 }) + carve([[138, 46], [288, 42], [286, 94], [140, 98]], '#1b1226', 5, 3, { soft: false, pen: 0, shade: 0 }) + carve([[150, 54], [196, 53], [196, 90], [150, 91]], '#fff3dc', 3, 4, { soft: false, pen: 0, shade: 4 }) + carve([[202, 53], [238, 52], [238, 89], [202, 90]], '#fff3dc', 3, 5, { soft: false, pen: 0, shade: 4 }) + carve([[243, 52], [278, 51], [277, 88], [243, 89]], '#fff3dc', 3, 6, { soft: false, pen: 0, shade: 4 });
  r += ln([[162, 60, 3], [182, 61, 5], [173, 71, 4], [185, 76, 5], [176, 86, 5], [161, 83, 2]], INK, 2, 0.4, 3) + ln(ring(220, 71, 9, 13, 4.4, 3, 6.4), INK, 3) + ln([[256, 58, 4], [252, 74, 5], [270, 73, 4]], INK, 4, 0.4, 2) + ln([[266, 60, 4], [266, 86, 5]], INK, 5) + ln([[146, 50, 1], [170, 47, 4], [204, 46, 1]], '#ffb3cf', 2);
  r += carve(body, red, 9, 6, { shade: 20, deep: 60, gap: 7, cross: 0.5 }) + ln([[74, 226, 2], [96, 168, 7], [118, 142, 2]], '#f08ab0', 3) + within(body, carve([[96, 150], [324, 146], [344, 250], [82, 254]], '#5a2440', 5, 7, { shade: 0, deep: 22, gap: 6, down: [0.2, -0.98] }));
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = 116 + i * 38 - j * 3 + (j * i) * 1.6, y = 172 + j * 31; r += ln([[x + 2, y + 6, 5], [x + 3, y + 19, 6]], INK, i) + carve(Array.from({ length: 8 }, (_, q) => [x + 14 * Math.cos(q * 0.785), y + 10 * Math.sin(q * 0.785)] as P2), (i + j) % 5 === 0 ? '#ff7fae' : i === 5 ? '#ffc861' : '#fff3dc', 4, i + j * 6, { pen: 0, shade: 4 }) + ln([[x - 4, y + 2, 1.5], [x + 1, y - 3, 2.6], [x + 4, y + 3, 1.5]], INK, i + j); }
  const curl = (x: number, f: number, s: number): string => ln([[x, 290, 2], [x + f * 26, 270, 5], [x + f * 44, 282, 5], [x + f * 34, 296, 4], [x + f * 24, 288, 2]], BRASS, s) + ln([[x + f * 30, 270, 1], [x + f * 58, 262, 4], [x + f * 84, 274, 1]], BRASS, s + 1); r += curl(200, -1, 2) + curl(222, 1, 4) + spot(211, 280, 6, BRASS, 2);
  const dr: P2[] = [[18, 302], [396, 298], [404, 376], [12, 380]]; r += carve(dr, '#7a3550', 8, 8, { soft: false, shade: 12, deep: 30, gap: 6, cross: 0.5 }) + within(dr, grain([[20, 312], [400, 308]], [[20, 372], [400, 368]], 5, INK, 3, 4, { gaps: 0.4 }), false) + ln([[34, 313, 1], [160, 308, 5], [330, 309, 1]], '#d98ba6', 3) + carve([[176, 332], [240, 330], [232, 352], [184, 354]], BRASS, 5, 9, { shade: 6, deep: 10, gap: 4, width: 2 }) + spot(60, 342, 7, INK, 3) + spot(352, 338, 7, INK, 4);
  return svg(TILLW, TILLH, r);
}
/** The bell that rang when you came in. */
export const DINGW = 170, DINGH = 130;
export const ding = (): string => { const d: P2[] = [[26, 92], [34, 58], [58, 36], [86, 30], [112, 36], [136, 58], [144, 90]]; return svg(DINGW, DINGH, cast(10, 104, 168, 20, 2) + carve([[14, 96], [86, 88], [156, 94], [150, 114], [84, 118], [20, 114]], '#4a2f5e', 6, 3, { shade: 8, deep: 14, gap: 5 }) + carve(d, BRASS, 7, 4, { shade: 16, deep: 30, gap: 6, cross: 0.5 }) + ln([[44, 76, 2], [52, 56, 7], [70, 44, 2]], '#fff6d0', 3) + carve([[74, 30], [78, 12], [94, 11], [98, 29]], '#e9d9a0', 5, 5, { shade: 5, deep: 8, gap: 4, width: 2 })); };
/** All the dust you ever sold him, or a jar of it. */
export const DUSTW = 210, DUSTH = 270;
export function dustJar(full = 0.72, seed = 1, label = true, lid = '#6a48b5'): string {
  const g: P2[] = [[34, 66], [22, 96], [20, 226], [34, 246], [106, 252], [178, 245], [190, 226], [188, 94], [176, 64]], y = 236 - 150 * full; let r = cast(16, 232, 216, 26, seed + 2) + fill(poly([[24, 90], [188, 90], [188, 230], [170, 246], [40, 246], [22, 230]]), '#cfe4f0', 'opacity=".2"');
  r += within(g, carve([[10, y + 6], [50, y - 4], [96, y + 5], [140, y - 7], [204, y + 3], [210, 260], [4, 260]], '#cfe0a6', 3, seed, { shade: 18, tone: '#8fae78', deep: 70, gap: 7, c: '#4c6a4a', cross: 0.3 }) + Array.from({ length: 16 }, (_, i) => { const x = 34 + 146 * dice(i, seed), v = y + 14 + (226 - y) * dice(i, seed + 3), q = 4 + 7 * dice(i, seed + 5); return fill(poly([[x, v - q], [x + q * 0.24, v - q * 0.24], [x + q, v], [x + q * 0.24, v + q * 0.24], [x, v + q], [x - q * 0.24, v + q * 0.24], [x - q, v], [x - q * 0.24, v - q * 0.24]]), i % 3 ? '#fffef0' : '#f7a8c4'); }).join(''));
  r += outline(g, 8, INK, seed + 3) + ln([[40, 104, 2], [34, 150, 9], [37, 204, 2]], '#fff', 2) + ln([[176, 110, 1], [180, 150, 5], [177, 190, 1]], '#fff', 4) + carve([[30, 34], [104, 28], [180, 33], [184, 62], [104, 69], [26, 64]], lid, 7, seed + 4, { shade: 10, deep: 18, gap: 5, cross: 0.4 }) + ln([[42, 42, 1], [80, 38, 5], [120, 38, 1]], '#ffffff', 5).replace('/>', ' opacity=".55"/>');
  if (label) r += carve([[58, 132], [152, 126], [156, 204], [62, 210]], '#fff3dc', 5, seed + 6, { soft: false, shade: 6, deep: 14, gap: 5, width: 2 }) + `<g transform="translate(107 168) rotate(-3)">${carve([[-3, 4], [-32, -26], [-40, -2], [-26, 14], [-4, 12]], '#c9b9e6', 4, 1, { shade: 5, deep: 8, gap: 4, width: 1.6 }) + carve([[3, 4], [32, -26], [40, -2], [26, 14], [4, 12]], '#c9b9e6', 4, 2, { shade: 5, deep: 10, gap: 4, width: 1.6 }) + ln([[0, -10, 3], [0, 6, 9], [0, 24, 3]], INK, 3) + ln([[-1, -10, 2], [-10, -26, 2.6]], INK, 4) + ln([[1, -10, 2], [10, -26, 2.6]], INK, 5)}</g>`;
  return svg(DUSTW, DUSTH, r);
}

/**
 * The cardigan. Her clothes are painted once, in flat black, and that is what makes this possible: wherever a patch of black cloth is big enough, wool is laid into it, and what is left of the black around it is the outline.
 * Hair, cuffs, bow and hands lie in front of the wool because they were never black.
 */
const AW = 2162, AH = 1604, WOOLY: P2[] = [[590, 950], [880, 906], [1010, 1000], [1070, 1090], [1160, 1000], [1290, 906], [1590, 950], [1680, 1120], [1720, 1330], [1690, 1520], [1610, 1610], [530, 1610], [470, 1490], [430, 1310], [490, 1110]];
function wool(c: string, deep: string, light: string): string {
  let r = fill(poly(WOOLY), c); const V = (x: number, y: number, a: number, s: number, w = 5): string => { const q = (u: number, v: number): [number, number] => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v]; const [x0, y0] = q(-13, -8), [x1, y1] = q(0, 7), [x2, y2] = q(13, -8); return ink([[x0, y0, 1.4], [x1, y1, w], [x2, y2, 1.4]], s, 0.4, 2); };
  // Stitches run across the sleeve, so that they turn with the arm at the elbow. Where the sleeve turns away they sit closer.
  let d = '', dim = ''; const row = (at: (t: number) => [number, number, number], n: number, s: number, lit: (t: number) => number): void => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, q = lit(t); if (dice(i, s) < q * 0.75) continue; const [x, y, a] = at(t), v = V(x + 5 * wob(i, s + 1), y + 5 * wob(i, s + 2), a + 0.16 * wob(i, s + 3), s * 40 + i, 5.6 - 3 * q); if (q > 0.45) dim += v; else d += v; } };
  for (let j = 0; j < 17; j++) { const u = (j + 0.5) / 17; row((t) => [470 + u * 540, 1312 + t * 270 - 26 * Math.sin(u * 3.14), Math.PI / 2 + 0.1 * (0.5 - u)], 9, j + 2, (t) => 1.05 - 1.5 * t + 0.3 * bend(j * 0.6, 3)); row((t) => [1690 - u * 540, 1312 + t * 270 - 26 * Math.sin(u * 3.14), Math.PI / 2 - 0.1 * (0.5 - u)], 9, j + 40, (t) => 1.05 - 1.5 * t + 0.3 * bend(j * 0.6, 5)); }
  for (let j = 0; j < 12; j++) { const u = (j + 0.5) / 12; row((t) => [520 + t * 300 - 60 * (1 - u) * (t - 0.5), 930 + u * 370 + 30 * Math.sin(t * 3.14), 0.16 * (t - 0.5)], 10, j + 80, (t) => 0.9 - 1.2 * t + 0.3 * bend(j * 0.7, 7)); row((t) => [1640 - t * 300 + 60 * (1 - u) * (t - 0.5), 930 + u * 370 + 30 * Math.sin(t * 3.14), -0.16 * (t - 0.5)], 10, j + 120, (t) => 0.9 - 1.2 * t + 0.3 * bend(j * 0.7, 9)); }
  const under = (p: P2[], s: number): string => fill(poly(p), deep) + engrave(p, { soft: false, gap: 12, deep: 40, width: 5, seed: s, from: -1 });
  r += under([[440, 1500], [620, 1524], [900, 1500], [1000, 1470], [1000, 1610], [460, 1610]], 3) + under([[1720, 1500], [1540, 1524], [1260, 1500], [1160, 1470], [1160, 1610], [1700, 1610]], 5) + under([[640, 1296], [760, 1304], [900, 1316], [1010, 1320], [1010, 1346], [820, 1338], [650, 1326]], 7) + under([[1150, 1320], [1290, 1312], [1430, 1300], [1520, 1292], [1520, 1320], [1330, 1336], [1150, 1346]], 9);
  r += fill(dim, deep) + fill(d, INK) + ln([[560, 1010, 2], [520, 1130, 12], [520, 1230, 3]], light, 3) + ln([[560, 1360, 2], [700, 1346, 11], [860, 1358, 2]], light, 4) + ln([[1590, 1362, 2], [1450, 1346, 11], [1300, 1358, 2]], light, 5) + ln([[1560, 1000, 2], [1600, 1110, 9], [1606, 1200, 2]], light, 6);
  // Folds at the elbows, brushed along the arm.
  return r + dry([[474, 1300, 5], [560, 1340, 20], [700, 1326, 4]], INK, 3, 6) + dry([[470, 1420, 5], [600, 1452, 22], [800, 1430, 4]], INK, 4, 7) + dry([[1690, 1300, 5], [1600, 1340, 20], [1460, 1326, 4]], INK, 5, 6) + dry([[1694, 1420, 5], [1560, 1452, 22], [1360, 1430, 4]], INK, 6, 7);
}
/** Both painted pieces of her that show cloth, with the wool in them: the figure, and her arms on the table. */
export async function cardigan(c = '#e0a03c', deep = '#b06a2c', light = '#ffd98a'): Promise<{ arms: HTMLCanvasElement; front: HTMLCanvasElement } | null> {
  const get = async (n: string): Promise<HTMLImageElement> => { const i = new Image(); i.src = `art/lumi/${n}.webp`; await i.decode().catch(() => {}); return i; }, [arms, front, yarn] = await Promise.all([get('arms'), get('front'), bake(data(svg(AW, AH, wool(c, deep, light))), AW, AH)]); if (!arms.width || !front.width) return null;
  const dress = (img: HTMLImageElement, ox: number, oy: number): HTMLCanvasElement => {
    const w = img.width >> 1, h = img.height >> 1, m = document.createElement('canvas'); m.width = w; m.height = h; const k = m.getContext('2d', { willReadFrequently: true })!; k.drawImage(img, 0, 0, w, h); const q = k.getImageData(0, 0, w, h), p = q.data, R = 3; let a = new Uint8Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = p[i * 4 + 3] > 200 && Math.max(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]) < 46 ? 1 : 0;
    // The black shrinks by the width of a line. First sideways, then up and down.
    for (const [step, line, n, count] of [[1, w, w, h], [w, 1, h, w]] as const) { const b = new Uint8Array(w * h); for (let u = 0; u < count; u++) { let run = 0; const o = step === 1 ? u * line : u; for (let v = 0; v < n + R; v++) { run = v < n && a[o + v * step] ? run + 1 : 0; if (run > R * 2) b[o + (v - R) * step] = 1; } } a = b; }
    for (let i = 0; i < a.length; i++) p[i * 4 + 3] = a[i] ? 255 : 0; k.putImageData(q, 0, 0);
    const e = document.createElement('canvas'); e.width = img.width; e.height = img.height; const x = e.getContext('2d')!; x.drawImage(yarn, -ox, -oy); x.globalCompositeOperation = 'destination-in'; x.imageSmoothingQuality = 'high'; x.drawImage(m, 0, 0, e.width, e.height); x.globalCompositeOperation = 'destination-over'; x.drawImage(img, 0, 0); return e;
  };
  // Her arms on the table are a copy of the lower part of the figure.
  return { arms: dress(arms, 0, 0), front: dress(front, 444, 1248.5) };
}

/**
 * His bench. A lamp on an arm, jars of dust up to the ceiling, a pot of glue that has run down on all sides, and a cloth with needles where the wing lies.
 */
export const BENW = 1240, BENH = 640;
export function bench(): string {
  let r = fill(poly([[-20, -20], [BENW + 20, -20], [BENW + 20, BENH + 20], [-20, BENH + 20]]), '#2a1836');
  for (let i = 0; i < 9; i++) r += ln([[i * 150 - 20, -20, 4], [i * 150 - 14, 140, 7], [i * 150 - 20, 270, 5]], '#150a1c', i) + grain([[i * 150 + 4, 0], [i * 150 + 6, 270]], [[i * 150 + 120, 0], [i * 150 + 118, 270]], 4, '#1a0e24', 4, i, { gaps: 0.4 });
  // Fourteen years, a jar for each. The last one is only half full.
  const lids = ['#6a48b5', '#a43a5e', '#d9a146', '#6a48b5', '#4f7f8a', '#a43a5e', '#6a48b5'], jar = (x: number, y: number, k: number, full: number, s: number): string => `<g transform="translate(${x} ${y}) rotate(${(2.4 * wob(s, 8)).toFixed(1)}) scale(${k})">${within([[-40, -40], [260, -40], [260, 300], [-40, 300]], dustJar(full, s, false, lids[s % 7]).replace(/^<svg[^>]*>|<\/svg>$/g, ''), false)}</g>`;
  for (let i = 0; i < 8; i++) { const k = 0.36 + 0.07 * dice(i, 4); r += jar(6 + i * 82 + 6 * wob(i, 2), 122 - 250 * k, k, 0.62 + 0.34 * dice(i, 9), i + 1); } r += board([[-20, 122], [690, 116], [690, 136], [-20, 143]], WOOD, 3) + cast(-20, 142, 690, 16, 3, INK, 0);
  // The light of the lamp on its arm, behind everything that lies on the table.
  r += '<g opacity=".36">' + [-0.9, -0.5, -0.1, 0.3, 0.7, 1.05].map((u, i) => dry([[906 + u * 40, 80, 20], [890 + u * 130, 200, 60], [870 + u * 240, 330, 100]], '#f7c56d', i + 3, 12)).join('') + '</g><g opacity=".4">' + [-0.6, -0.1, 0.5].map((u, i) => dry([[906 + u * 40, 80, 20], [890 + u * 130, 200, 50], [870 + u * 230, 330, 80]], '#ffe6a8', i + 13, 12)).join('') + '</g>';
  const top: P2[] = [[-20, 252], [620, 242], [1260, 247], [1260, 670], [-20, 670]]; r += carve(top, '#8d5668', 9, 5, { soft: false, shade: 0, pen: 0 }) + within(top, grain([[-20, 268], [1260, 260]], [[-20, 650], [1260, 640]], 18, '#5a2f49', 5, 6, { gaps: 0.3 }) + ln([[-20, 261, 3], [560, 251, 7], [1260, 256, 3]], '#d497a4', 4), false);
  for (let i = 0; i < 6; i++) { const k = 0.44 + 0.09 * dice(i, 14), x = 14 + i * 102 + 8 * wob(i, 5); r += jar(x, 290 + 6 * wob(i, 6) - 250 * k, k, i === 5 ? 0.34 : 0.6 + 0.34 * dice(i, 19), i + 11); }
  // The cloth under the lamp, never ironed.
  const cloth: P2[] = [[300, 322], [430, 312], [640, 320], [860, 306], [1080, 318], [1150, 312], [1176, 400], [1210, 560], [1226, 640], [1060, 634], [840, 652], [600, 638], [380, 650], [206, 640], [236, 520], [270, 400]]; r += cast(196, 624, 1040, 30, 8) + carve(cloth, '#efe3ea', 7, 7, { soft: false, shade: 22, tone: '#b7a3c9', deep: 44, gap: 8, cross: 0.4 }) + within(cloth, [[[330, 330], [300, 460], [250, 620]], [[1100, 324], [1130, 440], [1190, 610]], [[560, 330], [540, 380], [560, 430]], [[930, 640], [950, 590], [920, 540]]].map((q, i) => ln([[q[0][0], q[0][1], 1], [q[1][0], q[1][1], 6], [q[2][0], q[2][1], 1]], '#8f7aa6', i + 2) + ln([[q[0][0] + 10, q[0][1] + 8, 1], [q[1][0] + 11, q[1][1] + 6, 3], [q[2][0] + 14, q[2][1] - 12, 1]], '#ffffff', i + 7)).join('') + hatch2(250, 570, 180, 60) + hatch2(980, 560, 200, 70), false);
  // Glue: a brown pot, and what ran over.
  const at = (p: P2[]): P2[] => p.map(([x, y]) => [x - 36, y + 4]), pot = at([[92, 470], [80, 506], [84, 588], [108, 612], [196, 616], [252, 606], [270, 584], [268, 500], [252, 466]]), pale = { tone: '#d9cfa8' };
  r += cast(38, 600, 270, 34, 6) + carve(pot, '#8a5a3c', 8, 8, { shade: 24, deep: 54, gap: 7, cross: 0.5 }) + carve(at([[84, 462], [120, 448], [220, 446], [262, 458], [240, 474], [180, 480], [110, 476]]), '#fffbe0', 7, 9, { ...pale, shade: 6, deep: 10, gap: 4, width: 2 }) + carve(at([[104, 474], [150, 480], [156, 540], [146, 556], [134, 540], [130, 510], [118, 520], [108, 506]]), '#fffbe0', 5, 10, { ...pale, shade: 5, pen: 0 }) + carve(at([[214, 478], [244, 470], [246, 506], [236, 520], [224, 506]]), '#fffbe0', 5, 11, { ...pale, shade: 5, pen: 0 }) + ln([[64, 524, 2], [62, 560, 8], [70, 594, 2]], '#c98f62', 4) + ln([[76, 462, 1], [124, 457, 5], [184, 457, 1]], '#fff', 5);
  // The lamp itself.
  const cone: P2[] = [[846, 20], [860, -6], [940, -10], [958, 16], [996, 82], [810, 88]]; r += ln([[1260, -50, 12], [1140, 6, 13], [1040, -20, 12], [944, 4, 10]], INK, 3) + ln([[1250, -50, 3], [1140, 0, 4], [1046, -24, 3], [950, -2, 2]], '#8a7ab0', 4) + carve(cone, '#6a48b5', 8, 12, { soft: false, shade: 20, deep: 40, gap: 7, cross: 0.5 }) + ln([[866, 18, 2], [848, 50, 7], [836, 74, 2]], '#b79cf0', 5) + carve([[812, 86], [900, 78], [994, 81], [906, 100]], '#fffbe6', 5, 13, { pen: 0, shade: 0 });
  return svg(BENW, BENH, r);
}
const hatch2 = (x: number, y: number, w: number, h: number): string => { let d = ''; for (let i = 0; i < 14; i++) { const u = x + (i / 14) * w; d += ink([[u, y + h, 3], [u + 16, y + h * 0.4 * (0.6 + dice(i, 3)), 2.4], [u + 26, y, 0.4]], i, 0.4, 2); } return fill(d, '#6d5686'); };

const outlineOf = (p: P2[]): string => poly(curve(p, 7, true));
/** Watt's right hand. All one sees of him: big knuckles, a rolled-up sleeve, and a brush that is much too small for them. The tip of the brush is at (44, 520). */
export const WATW = 1100, WATH = 600;
export function wattHand(): string {
  const skin = '#e3b99c', dark = '#a8705f', pale = '#f6dcc6', o = { tone: dark, c: INK };
  const limb = (p: P2[], s: number, d = 22, sh2 = 12): string => carve(p, skin, 7, s, { ...o, shade: sh2, deep: d, gap: 6, width: 2.4, cross: 0.35 }), loose = (p: P2[], s: number, d: number, sh2: number): string => fill(outlineOf(p), skin) + within(p, shade(p, sh2, dark, s) + engrave(p, { seed: s, deep: d, gap: 6, width: 2.4, cross: 0.35 })) + ln(p.map(([x, y], i) => { const n = p.length - 1, u = i / n; return [x, y, i === 0 || i === n ? 0.8 : u < 0.45 ? 6 : 10] as P3; }), INK, s), crease = (x: number, y: number, a: number, l: number, s: number, w = 3.4): string => { const c = Math.cos(a), q = Math.sin(a); return ln([[x - c * l, y - q * l, 0.8], [x - q * l * 0.16, y + c * l * 0.16, w], [x + c * l, y + q * l, 0.8]], INK, s); };
  const nail = (x: number, y: number, a: number, k: number, s: number): string => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${carve([[-15, -10], [8, -12], [17, -2], [10, 11], [-14, 11], [-19, 0]], pale, 4, s, { shade: 4, tone: '#d9a68c', pen: 0 })}</g>`;
  // Little finger and ring finger, folded away.
  let r = limb([[560, 96], [470, 70], [404, 78], [362, 112], [368, 150], [404, 160], [452, 142], [540, 160]], 3) + crease(410, 92, 1.2, 16, 4) + crease(426, 88, 1.2, 14, 5) + limb([[540, 140], [450, 110], [378, 122], [322, 168], [300, 214], [318, 240], [352, 232], [388, 192], [470, 186], [560, 210]], 6) + crease(388, 134, 1.1, 20, 7) + crease(404, 130, 1.1, 17, 8);
  // Middle finger, behind the brush.
  r += limb([[540, 190], [446, 166], [368, 180], [302, 232], [246, 312], [226, 356], [244, 380], [276, 370], [330, 296], [384, 250], [470, 250], [560, 270]], 9, 24) + crease(372, 196, 0.9, 24, 10) + crease(390, 190, 0.95, 21, 11) + crease(296, 268, 0.75, 16, 12) + nail(250, 350, 122, 0.95, 13);
  // The back of the hand, with veins.
  const back: P2[] = [[760, 60], [660, 44], [580, 58], [506, 106], [462, 176], [456, 246], [486, 306], [560, 356], [660, 380], [770, 366], [850, 300], [860, 140]]; r += carve(back, skin, 8, 14, { ...o, shade: 26, deep: 70, gap: 7, width: 2.8, cross: 0.4 }) + within(back, ln([[700, 90, 1.5], [620, 118, 5], [560, 160, 4], [520, 206, 1]], dark, 3) + ln([[620, 118, 3], [576, 104, 4], [540, 118, 1]], dark, 4) + ln([[740, 190, 1.5], [650, 200, 5], [590, 236, 4], [540, 250, 1]], dark, 5) + ln([[690, 84, 1], [616, 110, 2.4], [560, 150, 1]], pale, 6) + ln([[730, 182, 1], [650, 192, 2.4], [596, 226, 1]], pale, 7));
  for (const [x, y, s] of [[506, 128, 1], [476, 188, 2], [474, 254, 3]] as const) r += ln([[x + 22, y - 22, 1], [x - 2, y - 6, 4], [x + 6, y + 22, 1]], INK, s) + crease(x + 26, y + 2, 1.5, 12, s + 5, 2.6) + ln([[x + 14, y - 10, 1], [x + 8, y + 4, 4], [x + 14, y + 14, 1]], pale, s + 3);
  for (const [x, y] of [[640, 270], [700, 250], [668, 310], [600, 290]]) r += spot(x, y, 5, dark, x);
  // Thumb from below, then the brush, and the first finger on top of it.
  r += loose([[690, 322], [590, 332], [480, 368], [394, 392], [330, 384], [282, 390], [262, 414], [284, 440], [350, 452], [430, 452], [530, 438], [640, 420], [744, 382]], 20, 30, 16) + crease(410, 404, 1.45, 24, 21) + crease(430, 402, 1.45, 22, 22) + crease(392, 406, 1.45, 18, 23) + nail(296, 410, 172, 1.15, 24);
  const wood: P2[] = [[214, 428], [420, 330], [648, 226], [660, 236], [656, 248], [430, 356], [226, 444]]; r += carve(wood, '#c98f52', 5, 25, { soft: false, shade: 6, deep: 10, gap: 4, width: 2 }) + ln([[240, 424, 1], [420, 338, 4], [620, 248, 1]], '#f6d79a', 26) + carve([[150, 456], [214, 426], [228, 446], [164, 478]], '#b9b0cf', 5, 27, { soft: false, shade: 6, deep: 10, gap: 4, width: 2 }) + ln([[176, 446, 3], [186, 464, 3]], INK, 28) + ln([[196, 437, 3], [206, 455, 3]], INK, 29) + carve([[152, 456], [168, 478], [122, 506], [44, 522], [84, 484]], '#4a2f3c', 5, 30, { shade: 5, deep: 12, gap: 4, width: 2 }) + carve([[92, 486], [104, 508], [44, 524], [70, 500]], '#fffbe0', 4, 31, { pen: 0, shade: 4, tone: '#d9cfa8' });
  r += loose([[574, 204], [500, 200], [430, 222], [356, 268], [296, 332], [252, 384], [240, 412], [258, 432], [290, 424], [338, 376], [402, 322], [476, 296], [566, 286]], 32, 26, 12) + crease(416, 246, 0.95, 26, 33) + crease(436, 240, 1, 24, 34) + crease(398, 256, 0.9, 20, 35) + crease(312, 336, 0.8, 16, 36) + nail(268, 398, 130, 1.1, 37);
  // The sleeve, rolled up twice, and a band that keeps it there.
  const cuff: P2[] = [[770, 18], [742, 90], [736, 210], [752, 330], [790, 420], [846, 408], [838, 200], [850, 20]], arm: P2[] = [[826, -20], [812, 100], [806, 220], [820, 360], [850, 440], [980, 480], [1130, 500], [1130, -20]]; const stripe = (p: P2[], x: number, s: number): string => within(p, Array.from({ length: 9 }, (_, i) => ln([[x, 20 + i * 48, 3], [x + 60, 14 + i * 50, 4], [x + 180, 4 + i * 54, 4], [x + 330, -8 + i * 60, 3]], '#8f7aa6', i + s)).join(''));
  r += carve(arm, '#fff3dc', 8, 40, { shade: 14, tone: '#c9b2c4', deep: 40, gap: 7, cross: 0.4 }) + stripe(arm, 800, 3) + carve(cuff, '#fff3dc', 9, 41, { shade: 20, tone: '#c9b2c4', deep: 44, gap: 7, cross: 0.4 }) + stripe(cuff, 736, 6) + ln([[790, 30, 2], [772, 120, 6], [770, 230, 5], [786, 350, 2]], INK, 8) + ln([[752, 120, 2], [748, 200, 9], [758, 290, 2]], '#fff', 9);
  return svg(WATW, WATH, r);
}
/** What Watt has made of all the dust you sold him: her own painted wing, broken into pieces and glued. One piece is not in yet. */
export const GLUW = 860, GLUH = 500;
export async function gluedWing(): Promise<HTMLCanvasElement> {
  const cv = (): [HTMLCanvasElement, CanvasRenderingContext2D] => { const e = document.createElement('canvas'); e.width = GLUW; e.height = GLUH; return [e, e.getContext('2d')!]; }, [out, r] = cv(), img = new Image(); img.src = 'art/lumi/wing0.webp'; await img.decode().catch(() => {}); if (!img.width) return out;
  // Only the upper wing, lying on its side: its root is at (60, 200). Units of the drawing: 400 x 533.
  const [one, o] = cv(); o.translate(60, 200); o.rotate(0.55); o.scale(1.72, 1.72); o.translate(-20, -270); o.beginPath(); for (const [x, y] of [[-8, 254], [-8, 220], [120, 90], [225, 10], [300, -10], [380, -10], [390, 60], [356, 170], [334, 226], [292, 266], [240, 296], [180, 303], [110, 300], [48, 295], [38, 276]]) o.lineTo(x, y); o.clip(); o.drawImage(img, 0, 0, 400, 533);
  const LOST = 9, S: P2[] = [[130, 200], [250, 124], [262, 276], [404, 104], [412, 236], [380, 372], [546, 104], [570, 226], [690, 128], [536, 352], [700, 236]], cell = (i: number): P2[] => { let P: P2[] = [[-20, -20], [GLUW + 20, -20], [GLUW + 20, GLUH + 20], [-20, GLUH + 20]]; S.forEach(([x, y], q) => { if (q === i) return; const [a, b] = S[i], nx = x - a, ny = y - b, m = (nx * (x + a) + ny * (y + b)) / 2, side = ([u, v]: P2): number => nx * u + ny * v - m; const out: P2[] = []; P.forEach((p, n) => { const r = P[(n + 1) % P.length], d = side(p), f = side(r); if (d <= 0) out.push(p); if (d <= 0 !== f <= 0) { const t = d / (d - f); out.push([p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]); } }); P = out; }); return P; };
  const [e, c] = cv(), piece = (i: number, x: number, y: number, r: number): void => { const P = cell(i), [a, b] = S[i]; c.save(); c.translate(a + x, b + y); c.rotate(r); c.translate(-a, -b); c.beginPath(); P.forEach(([u, v], n) => { const [p, q] = P[(n + 1) % P.length]; c.lineTo(u, v); c.lineTo((u + p) / 2 + wob(n, i) * 9, (v + q) / 2 + wob(n, i + 20) * 9); }); c.closePath(); c.clip(); c.drawImage(one, 0, 0); c.restore(); };
  S.forEach((_, i) => { if (i !== LOST) piece(i, wob(i, 3) * 6, wob(i, 4) * 6, wob(i, 5) * 0.045); });
  // Glue in every crack, a little too much of it, and where cracks meet it stands in drops.
  c.globalCompositeOperation = 'source-atop'; S.forEach((_, i) => { if (i === LOST) return; cell(i).forEach(([u, v], n, P) => { const [p, q] = P[(n + 1) % P.length], mx = (u + p) / 2 + wob(n, i) * 7, my = (v + q) / 2 + wob(n, i + 20) * 7; stroke(c, [[u, v, 12], [(u + mx) / 2, (v + my) / 2, 5 + 6 * dice(n, i)], [mx, my, 9 + 8 * dice(n + 3, i)], [(p + mx) / 2, (q + my) / 2, 5 + 6 * dice(n + 5, i)], [p, q, 12]], '#fffbe0', 2.4, i + n); stroke(c, [[u + 3, v + 4, 1], [mx + 3, my + 5, 3.6], [p + 3, q + 4, 1]], '#a58fae', 1, i + n + 3); }); }); c.globalCompositeOperation = 'source-over'; piece(LOST, 214, 60, 0.5);
  // A line around all of it: the same picture in black, a few pixels to every side and a little more to the lower right.
  const [ink2, k] = cv(); k.drawImage(e, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = INK; k.fillRect(0, 0, GLUW, GLUH); for (let a = 0; a < 12; a++) r.drawImage(ink2, Math.cos(a * 0.5236) * 4.4 + 1.4, Math.sin(a * 0.5236) * 4.4 + 2.2); r.drawImage(e, 0, 0); return out;
}
/** A safety pin, for a badge that is made of paper. */
export const needle = (): string => svg(90, 40, ln([[14, 22, 3], [40, 15, 5], [74, 14, 4], [80, 22, 5], [72, 28, 4], [18, 27, 5], [10, 21, 5], [18, 15, 3]], INK, 2, 0.4, 5) + ln([[16, 21, 1.4], [42, 14, 2], [74, 15, 1.6]], '#d8d2ea', 3));
