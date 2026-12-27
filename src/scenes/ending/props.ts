import { lips, type Lip } from '../../art/face.ts';
import { carve } from './ink.ts';
import { curve, stroke } from '../../art/brush.ts';
import { BLUSH, CREAM, INK, LILAC, MINT, NIGHT, PINK, VIOLET, WARM, area, bend, blob, clip, dice, doodle, fill, form, group, hatch, line, outline, poly, round, sheet, spot, svg, wob, type P2, type P3 } from '../../ui/scrap.ts';

/**
 * Things that the endings need on the table, on the glass and in front of your nose. All of them are drawn here, as SVG text with ink lines, flat colour and solid black.
 * Sizes are stage pixels. What a painter should replace one day has the word PAINT in its comment.
 */
const DEEP = '#2b1c55', EDGE = '#3f2d78', FAINT = '#4b3a88';
const L = (p: P3[], c = INK, s = 1): string => line(p, c, s);

// ---------------------------------------------------------------- bzzt
/** A lamp that is no lamp. `on` lights the tubes. */
export const zapper = (on = true): string => { const blue = on ? '#8fd4ff' : '#33406e', core = on ? '#eaf8ff' : '#4a5a8e'; let bars = ''; for (let i = 0; i < 7; i++) bars += L([[56 + i * 32, 214, 6], [54 + i * 32, 340, 7], [58 + i * 31, 470, 6]], INK, i); return svg(310, 560, L([[152, -20, 8], [158, 70, 9], [154, 130, 9]], INK, 2) + form([[118, 116], [192, 112], [206, 150], [104, 154]], '#5a4d8c', 8, 3, false) + form([[58, 148], [252, 142], [280, 206], [30, 212]], '#3c3170', 10, 4, false) + area([[46, 212], [264, 208], [262, 470], [48, 474]], on ? '#1d4e94' : '#141030', false) + [96, 154, 212].map((x, i) => L([[x, 228, 20], [x + 2, 340, 24], [x, 456, 20]], blue, i) + L([[x - 1, 240, 6], [x + 1, 340, 9], [x - 1, 444, 6]], core, i + 5)).join('') + bars + form([[34, 468], [276, 462], [258, 520], [54, 526]], '#3c3170', 10, 6, false) + L([[80, 170, 1], [150, 162, 6], [220, 166, 1]], '#8f82c8', 7)); };
/** One leg in the air, for the bit. */
export const leg = (): string => svg(330, 560, form([[92, 570], [88, 430], [112, 300], [136, 196], [206, 196], [214, 310], [226, 440], [232, 570]], '#17111f', 10, 2) + [0, 1, 2].map((i) => L([[92 - i * 1, 520 - i * 58, 5], [160, 532 - i * 58, 20], [228 - i * 2, 518 - i * 58, 5]], PINK, i)).join('') + form([[126, 212], [118, 150], [96, 108], [128, 66], [196, 40], [282, 22], [312, 54], [300, 88], [228, 116], [216, 168], [218, 214]], DEEP, 11, 5) + L([[104, 104, 6], [180, 70, 15], [296, 40, 12], [314, 60, 5]], BLUSH, 6) + L([[132, 196, 3], [172, 206, 9], [216, 194, 3]], INK, 7) + group(area([[50, 50], [14, 20], [8, 50], [16, 80]], PINK) + area([[50, 50], [86, 20], [92, 50], [84, 80]], PINK) + outline([[50, 50], [14, 20], [8, 50], [16, 80]], 5, INK, 1) + outline([[50, 50], [86, 20], [92, 50], [84, 80]], 5, INK, 2) + spot(50, 50, 9, INK), 128, 132, 0.8, -14));

// ---------------------------------------------------------------- moonrise
export const leaf = (): string => svg(260, 190, area([[24, 158], [70, 90], [140, 46], [224, 40], [214, 104], [160, 152], [84, 176]], INK, true, 'opacity=".4"') + form([[16, 150], [62, 82], [132, 36], [226, 26], [210, 94], [154, 142], [78, 168]], '#e58a3c', 9, 3) + area([[70, 100], [132, 52], [208, 40], [150, 84]], '#f7b45c') + L([[2, 178, 5], [60, 132, 8], [130, 86, 6], [208, 40, 2]], INK, 4) + L([[96, 108, 4], [92, 76, 2]], INK, 5) + L([[132, 86, 4], [140, 112, 2]], INK, 6) + L([[158, 70, 3], [160, 48, 1]], INK, 7));
/** Six hooks, five spoons. */
export const spoons = (): string => svg(560, 210, [0, 1, 2, 3, 4, 5].map((i) => { const x = 46 + i * 92, g = i === 3; const bowl = round(x, 56, 25, 1.35, 9, i, 0.03); return g ? outline(bowl, 3.4, '#8b77b0', i) + L([[x, 92, 2], [x + 2, 150, 4], [x, 196, 2]], '#8b77b0', i) : L([[x, 88, 15], [x + 2, 150, 12], [x, 196, 17]], INK, i) + L([[x, 88, 6], [x + 2, 150, 5], [x, 192, 8]], '#e4def2', i) + form(bowl, '#e4def2', 7, i) + area(round(x + 4, 60, 14, 1.4, 9, i + 3), '#b7a9d6') + L([[x - 12, 40, 1], [x - 13, 54, 5], [x - 10, 66, 1]], '#fff', i); }).join(''));

// ---------------------------------------------------------------- threadbare: Watt's counter
export const SHW = 1240, SHH = 380;
/** A tear-off calendar. The words on it are type, so they are put over it. Under the page lie all the other Thursdays. */
export const calendar = (): string => { const pg: P2[] = [[18, 34], [362, 30], [366, 230], [360, 352], [318, 398], [170, 404], [20, 400], [14, 210]], band: P2[] = [[18, 34], [362, 30], [364, 116], [16, 122]]; return svg(380, 430, [[10, 14], [5, 7]].map(([x, y], i) => `<g transform="translate(${x} ${y})">${carve([[18, 34], [362, 30], [366, 230], [362, 396], [170, 404], [20, 400]], i ? '#efe0cd' : '#d9c5bd', 6, i + 4, { soft: false, shade: 0, pen: 0 })}</g>`).join('') + carve(pg, '#fff6e4', 7, 6, { soft: false, shade: 10, tone: '#dccbd0', deep: 34, gap: 7, width: 2.4, cross: 0.4 }) + carve(band, PINK, 6, 7, { soft: false, shade: 12, deep: 20, gap: 6, width: 2.4 }) + L([[40, 46, 1], [150, 42, 5], [250, 43, 1]], '#ffb3cf', 3) + carve([[360, 352], [330, 350], [312, 364], [318, 398]], '#e8d6cf', 5, 9, { soft: false, shade: 6, deep: 14, gap: 5, width: 2 }) + [96, 286].map((x, i) => area(round(x, 62, 11, 0.9, 8, i), INK) + L([[x, 62, 8], [x + 3, 36, 10], [x + 1, 10, 9], [x - 8, 24, 6]], INK, i) + L([[x + 1, 56, 2.4], [x + 4, 34, 4], [x + 1, 14, 2]], '#c9b9e6', i)).join('')); };
/** What a page of hers looks like from far away: neat. `sign` is a tick or a cross. */
export const note = (sign: 'tick' | 'cross'): string => svg(230, 280, sheet(230, 280, { seed: sign === 'tick' ? 3 : 7, line: 5, drop: 9, ruled: 46 }) + (sign === 'tick' ? L([[62, 140, 5], [102, 188, 15], [176, 78, 6]], '#2f7a52', 3) : L([[66, 84, 5], [114, 136, 14], [168, 190, 5]], PINK, 4) + L([[166, 80, 5], [112, 138, 13], [64, 192, 5]], PINK, 6)));
