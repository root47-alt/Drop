import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { INK, bend, data, dice, fill, hatch, ink, poly, spot, svg, wob, type P2, type P3 } from '../../ui/scrap.ts';
import { ln } from '../phone/draw.ts';
import { photo } from '../photo.ts';
import { black, carve, dry, engrave, grain, within } from './ink.ts';

/**
 * SOMEONE ELSE'S WINDOW: the house on the other side of the street and, on its fourth floor, a room with a lamp in it. Every part is painted once on its own canvas; the camera only moves the pile.
 * `LIT` is the window with the light, in the picture of the house.
 */
export const FW = 1500, FH = 1000, LIT = { x: 470, y: 262, w: 600, h: 440 };
const RK = 2.2, HK = 1.5;
const quad = (x: number, y: number, w: number, hh: number, s = 1, k = 3): P2[] => [[x + wob(1, s) * k, y + wob(2, s) * k], [x + w + wob(3, s) * k, y + wob(4, s) * k], [x + w + wob(5, s) * k, y + hh + wob(6, s) * k], [x + wob(7, s) * k, y + hh + wob(8, s) * k]];

/** The shadow under a ledge: strokes that lie along it, close together at the top, then fewer and shorter. */
const below = (x: number, y: number, w: number, d: number, s: number): string => { let r = poly([[x, y - 4], [x + w, y - 4], [x + w + d * 0.12, y + d * 0.24], [x + d * 0.14, y + d * 0.3]]); const n = Math.round(d / 5.4); for (let j = 1; j < n; j++) { const t = j / n, end = x + w + d * 0.34 * t - 26 * t * dice(j, s + 1); let a = x + d * 0.42 * t + 22 * t * dice(j, s); while (a < end - 6) { const l = Math.min(end - a, w * (1.05 - 0.95 * t) * (0.35 + 0.75 * dice(j + a, s + 2))); r += ink([[a, y + j * 5.4, 0.8], [a + l * 0.35, y + j * 5.4 + 1.4 * wob(j, s), 6.6 - 4.4 * t], [a + l, y + j * 5.4, 0.6]], s + j, 0.5, 3); a += l + 3 + 30 * t * dice(a, s + 3); } } return fill(r, INK); };
/** The same beside something that stands. */
const beside = (x: number, y: number, hh: number, d: number, s: number): string => fill(poly([[x - 3, y], [x + d * 0.4, y], [x + d * 0.46, y + hh], [x - 3, y + hh]]), INK) + grain([[x + d * 0.4, y], [x + d * 0.44, y + hh / 2], [x + d * 0.42, y + hh]], [[x + d, y], [x + d * 1.04, y + hh / 2], [x + d, y + hh]], Math.max(2, Math.round(d / 7)), INK, 4, s, { gaps: 0.16 });

// ---------------------------------------------------------------- the house
/** Bricks: only some of them, in patches, and all of them where the light of the window falls on the wall. */
function bricks(): string {
  const { x: X, y: Y, w, h: H } = LIT, by: Record<string, string> = {}, put = (c: string, d: string): void => { by[c] = (by[c] ?? '') + d; };
  for (let r = 0; r < 31; r++) for (let i = 0; i < 18; i++) {
    const s = r * 40 + i, x = -70 + i * 92 + (r % 2) * 46 + wob(s, 1) * 5, y = -12 + r * 34, bw = 84 + wob(s, 2) * 7, dx = Math.max(X - (x + bw), x - (X + w), 0), dy = Math.max(Y - (y + 28), y - (Y + H), 0), near = 1 - Math.hypot(dx, dy) / 210, patch = bend(x * 0.006 + r * 0.31, 3) + 0.6 * bend(y * 0.011, 8);
    if (dice(s, 3) > (near > 0 ? 0.55 + near : 0.34 + patch * 0.6)) continue; const b = quad(x, y, bw, 27, s, 2.4), lit = near + 0.18 * wob(s, 4);
    put(lit > 0.72 ? '#b5704f' : lit > 0.46 ? '#8a4d52' : lit > 0.2 ? '#56335c' : dice(s, 5) > 0.55 ? '#33255f' : '#1d1338', poly(b)); if (lit > 0.5) put('#e79a62', ink([[b[0][0] + 6, b[0][1] + 5, 0.6], [x + bw * 0.5, y + 5, 3.4], [b[1][0] - 8, b[1][1] + 5, 0.6]], s, 0.5, 3));
    put(INK, ink([[b[3][0], b[3][1], 1], [x + bw * 0.5, y + 28 + wob(s, 6), 4.6], [b[2][0], b[2][1], 3.4], [b[1][0], b[1][1] + 4, 1]], s, 0.6, 3)); if (dice(s, 7) > 0.6) put(INK, ink([[x + bw * 0.56, y + 24, 0.6], [x + bw * 0.72, y + 19, 2.6], [x + bw * 0.92, y + 20, 0.6]], s + 9, 0.5, 3)); if (dice(s, 8) > 0.72 && lit < 0.4) put(INK, ink([[b[0][0], b[0][1] + 2, 0.6], [x + bw * 0.4, y, 2.6], [x + bw * 0.8, y + 1, 0.6]], s + 5, 0.5, 3));
  }
  const back = Object.entries(by).filter(([c]) => c !== INK).map(([c, d]) => fill(d, c)).join(''); return back + fill(by[INK], INK);
}
/** A window behind which everybody sleeps. `inside` stands behind the glass. */
function asleep(x: number, y: number, w: number, hh: number, s: number, inside = ''): string {
  const box = quad(x, y, w, hh, s, 3), g = 17, cx = x + w / 2, cy = y + hh * 0.42, glass = (a: number, b: number, c: number, d: number, i: number): string => { const q = quad(a, b, c, d, s + i, 2); return fill(poly(q), '#100920') + within(q, dry([[a + c * 0.1, b + d * 1.1, 10], [a + c * 0.42, b + d * 0.5, 34], [a + c * 0.86, b - d * 0.1, 26]], '#2b1f57', s + i, 9) + dry([[a + c * 0.5, b + d * 1.05, 6], [a + c * 0.74, b + d * 0.62, 13], [a + c * 0.98, b + d * 0.2, 9]], '#4b3a86', s + i + 5, 5), false); };
  let r = fill(poly(quad(x - 14, y - 13, w + 26, hh + 20, s + 3, 4)), INK) + beside(x + w + 8, y - 4, hh + 4, 24, s) + carve(box, '#5a4890', 6, s, { soft: false, pen: 0, shade: 12 });
  r += glass(x + g, y + g, w / 2 - g * 1.4, hh * 0.42 - g * 1.4, 1) + glass(cx + g * 0.4, y + g, w / 2 - g * 1.4, hh * 0.42 - g * 1.4, 2) + glass(x + g, cy + g * 0.3, w / 2 - g * 1.4, hh * 0.58 - g * 1.3, 3) + glass(cx + g * 0.4, cy + g * 0.3, w / 2 - g * 1.4, hh * 0.58 - g * 1.3, 4) + inside;
  r += ln([[x + g, y + g, 7], [x + w * 0.5, y + g - 2, 9], [x + w - g, y + g, 6]], INK, s) + ln([[x + g, y + g, 7], [x + g - 1, y + hh * 0.5, 8], [x + g, y + hh - g, 4]], INK, s + 1) + ln([[x + w - g, y + g, 3], [x + w - g + 1, y + hh * 0.6, 4], [x + w - g, y + hh - g, 3]], INK, s + 2) + ln([[cx - g * 0.45, y + g, 3], [cx - g * 0.4, y + hh * 0.5, 5], [cx - g * 0.45, y + hh - g, 3]], INK, s + 3) + ln([[cx + g * 0.45, y + g, 5], [cx + g * 0.5, y + hh * 0.5, 6], [cx + g * 0.45, y + hh - g, 4]], INK, s + 4) + ln([[x + g, cy - 6, 3], [cx, cy - 7, 4], [x + w - g, cy - 6, 3]], INK, s + 5) + ln([[x + g, cy + 7, 6], [cx, cy + 6, 7], [x + w - g, cy + 7, 5]], INK, s + 6);
  const sill: P2[] = [[x - 28, y + hh + 1], [x + w + 28, y + hh - 2], [x + w + 24, y + hh + 27], [x - 22, y + hh + 29]]; return r + below(x - 18, y + hh + 26, w + 40, 52, s + 7) + carve(sill, '#6a57a4', 7, s + 8, { soft: false, shade: 11, deep: 14, gap: 6 });
}
const plant = (x: number, y: number): string => [[-64, -118, -0.5], [-34, -150, -0.2], [4, -164, 0.1], [44, -142, 0.4], [70, -104, 0.7], [-20, -96, -0.3], [28, -92, 0.4]].map(([dx, dy, a], i) => ln([[x, y - 40, 6], [x + dx * 0.5, y + dy * 0.62 - 10, 4], [x + dx, y + dy, 2]], INK, i) + `<g transform="translate(${x + dx} ${y + dy}) rotate(${Math.round(a * 57)})">` + carve([[0, 16], [-20, 0], [-22, -26], [0, -52], [21, -27], [19, 0]], i % 2 ? '#3f6f66' : '#2f5757', 5, i, { shade: 9, gap: 6, deep: 14, width: 2 }) + ln([[0, 12, 3], [1, -14, 3], [0, -40, 1]], INK, i) + '</g>').join('') + carve([[x - 40, y - 52], [x + 42, y - 54], [x + 32, y + 2], [x - 30, y + 3]], '#9c4d6c', 6, 4, { soft: false, shade: 13, deep: 26, gap: 6, cross: 0.4 }) + carve([[x - 46, y - 66], [x + 48, y - 68], [x + 46, y - 48], [x - 43, y - 46]], '#b8607f', 6, 5, { soft: false, shade: 8, deep: 10 });
const house = (): string => {
  const { x, y, w, h: H } = LIT; let r = fill(poly(quad(-30, -30, FW + 60, FH + 60, 1, 0)), '#271b4b') + bricks();
  r += asleep(96, -150, 270, 330, 2) + asleep(640, -200, 260, 330, 3) + asleep(1160, -150, 270, 330, 4) + asleep(96, 330, 270, 350, 5, within(quad(110, 340, 242, 328, 1, 0), plant(196, 672), false)) + asleep(1160, 330, 270, 350, 6) + asleep(96, 830, 270, 330, 7) + asleep(640, 850, 260, 330, 8) + asleep(1160, 830, 270, 330, 9);
  // Rain pipe.
  const pipe: P2[] = [[408, -30], [438, -30], [441, 480], [437, FH + 30], [406, FH + 30], [409, 480]]; r += beside(436, -30, FH + 60, 34, 5) + carve(pipe, '#6a57a4', 7, 6, { soft: false, shade: 11, deep: 16, gap: 6, down: [0.95, 0.2] }) + [96, 420, 742].map((v, i) => carve(quad(398, v, 52, 22, i, 2), '#8a76c4', 6, i, { soft: false, shade: 7, deep: 10 }) + spot(406, v + 11, 3, INK)).join('');
  // The bricks over the lit window stand on end.
  for (let i = 0; i < 17; i++) { const a = x - 26 + i * 39; r += carve(quad(a, y - 66 + Math.abs(i - 8) * 1.4, 35, 52, i, 2.5), i % 3 ? '#9c5b52' : '#b5704f', 3.6, i, { soft: false, shade: 7, deep: 12, gap: 5, width: 2 }); }
  return svg(FW, FH, r + black(quad(x - 17, y - 17, w + 34, H + 26, 5, 2), 0.01, 3, { soft: false, gap: 60 }));
};
/** What lies in front of the room: frame, curtains, sill. The light comes from inside, so the wood shows its dark side and has a warm edge. */
const frame = (): string => {
  const { x, y, w, h: H } = LIT, wood = '#6d4283', edge = '#ffcf8a', bar = (p: P2[], i: number): string => carve(p, wood, 6, i, { soft: false, shade: 8, deep: 12, gap: 5, width: 2.4 }); let r = '';
  r += bar([[x - 8, y - 9], [x + w + 9, y - 6], [x + w + 8, y + 15], [x - 8, y + 13]], 1) + bar([[x - 9, y - 8], [x + 13, y - 8], [x + 12, y + H + 6], [x - 8, y + H + 6]], 2) + bar([[x + w - 13, y - 6], [x + w + 9, y - 6], [x + w + 8, y + H + 6], [x + w - 12, y + H + 6]], 3) + bar([[x + 10, y + 42], [x + w - 11, y + 40], [x + w - 11, y + 54], [x + 10, y + 57]], 4) + bar([[x + w / 2 - 7, y + 13], [x + w / 2 + 7, y + 13], [x + w / 2 + 7, y + 42], [x + w / 2 - 7, y + 42]], 5);
  r += ln([[x + 18, y + 62, 1], [x + 17, y + H * 0.5, 5], [x + 18, y + H - 6, 2]], edge, 2) + ln([[x + w - 18, y + 62, 1], [x + w - 17, y + H * 0.6, 4], [x + w - 18, y + H - 8, 1]], edge, 3) + ln([[x + 24, y + 62, 1], [x + w * 0.4, y + 61, 4], [x + w - 26, y + 59, 1]], edge, 4);
  const sill: P2[] = [[x - 40, y + H + 2], [x + w + 42, y + H - 1], [x + w + 36, y + H + 34], [x - 34, y + H + 37]]; r += below(x - 28, y + H + 33, w + 62, 74, 7) + carve(sill, '#c9785c', 8, 8, { soft: false, shade: 14, deep: 18, gap: 6, cross: 0.3 }) + fill(poly([[x - 26, y + H + 6], [x + w + 28, y + H + 3], [x + w + 22, y + H + 13], [x - 18, y + H + 17]]), '#ffd596');
  return svg(FW, FH, r);
};
const curtain = (x: number, w: number, s: number): string => { const n = 5, l: P2[] = [[x, -10], [x + 2, 200], [x - 4, 460]], r: P2[] = s % 2 ? [[x + w, -10], [x + w * 0.96, 180], [x + w * 0.6, 292], [x + w * 0.84, 460]] : [[x + w, -10], [x + w, 200], [x + w + 4, 460]], a: P2[] = s % 2 ? l : [[x, -10], [x + w * 0.04, 180], [x + w * 0.4, 292], [x + w * 0.16, 460]]; const p = [...a, ...[...r].reverse()]; let f = ''; for (let i = 1; i < n; i++) { const t = i / n, at = (q: number): P3 => { const A = a[Math.min(a.length - 1, q)], B = r[Math.min(r.length - 1, q)]; return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 3 + 3 * dice(i + q, s)]; }; f += ln(Array.from({ length: Math.max(a.length, r.length) }, (_, q) => at(q)), i % 2 ? '#9c2459' : INK, s + i); } return carve(p, '#e0457f', 6, s, { shade: 16, deep: 30, gap: 7, down: s % 2 ? [0.96, 0.2] : [-0.96, 0.2], tone: '#a82a62' }) + within(p, f); };

// ---------------------------------------------------------------- the room
const room = (): string => {
  const W = LIT.w, H = LIT.h; let r = fill(poly([[-10, -10], [W + 10, -10], [W + 10, H + 10], [-10, H + 10]]), '#f0b45f'), paper = ''; for (let j = 0; j < 9; j++) for (let i = 0; i < 13; i++) { const x = 18 + i * 48 + (j % 2) * 24, y = 96 + j * 40; paper += ink([[x - 9, y - 7, 1], [x, y + 3, 4], [x + 9, y - 8, 1]], i + j * 13, 0.5, 4) + ink([[x, y + 5, 3], [x + 1, y + 13, 0.6]], i + j, 0.4, 2); } r += fill(paper, '#d99244');
  // Night under the ceiling, and the light that keeps it there.
  r += fill(poly([[-10, -10], [W + 10, -10], [W + 10, 84], [430, 96], [300, 70], [150, 98], [-10, 86]]), '#a8565a') + hatch(-10, 60, W + 20, 60, INK, { gap: 13, lean: 0.5, width: 3, seed: 4 }) + [0, 1, 2, 3, 4, 5].map((i) => dry([[20 + i * 118, -14, 30], [40 + i * 112, 60, 26], [30 + i * 116, 122 + 20 * dice(i, 2), 8]], '#a8565a', i, 6)).join('');
  r += fill(poly([[226, 150], [354, 150], [600, 460], [-10, 460]]), '#ffe0a0') + [0, 1, 2, 3].map((i) => dry([[224 - i * 6, 152 + i * 8, 8], [118 - i * 22, 300, 24], [-20 - i * 20, 460, 16]], '#ffe0a0', i, 6) + dry([[358 + i * 6, 152 + i * 8, 8], [470 + i * 22, 300, 24], [606 + i * 16, 460, 16]], '#ffe0a0', i + 7, 6)).join('');
  // A picture that hangs crooked, a door.
  r += '<g transform="translate(66 150) rotate(-5)">' + black([[-28, -36], [50, -38], [52, 60], [-26, 62]], 12, 4, { soft: false, down: [-0.7, -0.7] }) + carve([[-38, -46], [40, -48], [42, 50], [-37, 52]], '#8a3f5f', 6, 2, { soft: false, shade: 10, deep: 12, gap: 5 }) + carve([[-26, -34], [28, -35], [30, 38], [-25, 40]], '#fff3dc', 4, 3, { soft: false, pen: 0, shade: 7 }) + ln([[-12, 22, 3], [-8, -8, 5], [4, -20, 5], [14, -6, 5], [16, 24, 3]], INK, 3) + spot(3, -2, 6, '#ff5c98') + '</g>';
  r += carve([[522, 84], [606, 82], [608, 460], [524, 460]], '#a85f4e', 6, 6, { soft: false, shade: 14, deep: 40, gap: 8 }) + spot(538, 270, 6, INK);
  // The lamp over the table.
  r += ln([[290, -10, 5], [292, 40, 6], [290, 88, 5]], INK, 2) + carve([[272, 82], [312, 81], [358, 150], [222, 152]], '#ff5c98', 7, 5, { soft: false, shade: 18, deep: 34, gap: 6, cross: 0.5 }) + ln([[264, 104, 2], [246, 140, 6], [244, 146, 1]], '#ffd3e2', 3) + carve([[226, 151], [290, 142], [354, 150], [290, 162]], '#fff6cf', 5, 6, { pen: 0, shade: 0 }) + spot(290, 157, 14, '#ffffff');
  return svg(W, H, r + curtain(-14, 92, 1) + curtain(524, 92, 2));
};
/** Somebody in pyjamas. You only see the eyes, the rest is behind cards. */
const person = (): string => {
  const P = '#8d7cc9', S = '#d8ccf4', body: P2[] = [[10, 470], [22, 352], [44, 286], [96, 246], [165, 238], [236, 246], [290, 286], [312, 352], [324, 470]]; let r = carve(body, P, 7, 3, { shade: 24, deep: 50, gap: 7, cross: 0.4 }) + within(body, [-2, -1, 0, 1, 2, 3, 4].map((i) => ln([[70 + i * 42, 230, 9], [58 + i * 46, 330, 12], [46 + i * 52, 470, 12]], S, i, 1) + ln([[78 + i * 42, 230, 1.6], [67 + i * 46, 330, 2.6], [56 + i * 52, 470, 2]], INK, i + 9)).join('') + engrave(body, { deep: 60, gap: 8, seed: 2, cross: 0.5 }));
  r += carve([[118, 236], [165, 262], [212, 236], [226, 254], [176, 292], [165, 276], [152, 292], [104, 254]], S, 5, 4, { shade: 8, deep: 12 });
  const face: P2[] = [[112, 116], [110, 170], [124, 216], [165, 244], [206, 216], [220, 170], [218, 116], [165, 92]]; r += carve([[122, 148], [102, 146], [101, 172], [118, 188]], '#e3a988', 5, 1, { pen: 0, shade: 5 }) + carve([[214, 150], [232, 146], [234, 172], [218, 186]], '#f3c19c', 5, 2, { pen: 0, shade: 5 }) + carve(face, '#f8cda8', 6, 6, { shade: 14, deep: 26, gap: 6, down: [-0.9, 0.42], tone: '#dd9c82' });
  // Wide awake, looking at so much wing.
  r += [[142, 150], [192, 150]].map(([x, y], i) => carve([[x - 15, y], [x - 8, y - 13], [x + 6, y - 14], [x + 15, y - 1], [x + 7, y + 13], [x - 8, y + 13]], '#ffffff', 4.5, i + 3, { pen: 0, shade: 0 }) + spot(x + 7, y + 1, 5.4, INK, i) + spot(x + 9, y - 1.4, 1.7, '#fff')).join('') + ln([[124, 128, 2], [138, 121, 7], [156, 129, 2]], INK, 4) + ln([[180, 128, 2], [196, 120, 7], [212, 127, 2]], INK, 5) + ln([[163, 156, 1], [160, 168, 4], [168, 171, 1]], '#b8705f', 5) + ln([[222, 118, 2], [228, 128, 5], [224, 136, 2]], '#7fc3e8', 2);
  // Hair that has been slept on.
  const hair: P2[] = [[106, 158], [92, 128], [70, 132], [90, 104], [66, 84], [102, 82], [96, 46], [128, 66], [142, 30], [164, 60], [196, 26], [200, 66], [240, 54], [226, 88], [258, 98], [230, 112], [242, 142], [222, 158], [220, 122], [204, 104], [196, 130], [180, 106], [166, 128], [154, 104], [138, 132], [130, 106], [112, 126]]; r += black(hair, 0.01, 1, { soft: false, gap: 60 }) + carve(hair, '#4a3170', 6, 9, { soft: false, shade: 12, deep: 24, gap: 6 }) + [[104, 92, 128, 62], [136, 84, 150, 50], [172, 84, 190, 52], [206, 92, 228, 74]].map(([a, b, c, d], i) => ln([[a, b, 1], [(a + c) / 2 - 4, (b + d) / 2, 5], [c, d, 1]], '#9a78d0', i)).join('');
  return svg(LIT.w, LIT.h, r);
};
/** Fingers around the lower end of the cards, seen from outside. */
const grip = (x: number, y: number, r: number, m: 1 | -1): string => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${m} 1)">` + carve([[-34, 120], [-40, 40], [-30, 8], [20, 2], [36, 30], [30, 120]], '#8d7cc9', 6, 2, { shade: 14, deep: 26, gap: 6 }) + ln([[-34, 48, 3], [0, 40, 8], [34, 44, 3]], '#d8ccf4', 3) + [0, 1, 2, 3].map((i) => carve([[-30 + i * 16, 26 - i * 2], [-32 + i * 16, -8 - i * 3], [-24 + i * 16, -24 - i * 3], [-13 + i * 16, -20 - i * 3], [-11 + i * 16, 4], [-13 + i * 16, 26]], '#f8cda8', 4.6, i + 2, { shade: 6, deep: 10, gap: 4, width: 1.8, tone: '#dd9c82' }) + ln([[-27 + i * 16, 2 - i * 2, 1], [-21 + i * 16, 0 - i * 2, 2.4], [-15 + i * 16, 2 - i * 2, 1]], INK, i)).join('') + '</g>';
const table = (): string => { const W = LIT.w, top: P2[] = [[-20, 352], [W + 20, 346], [W + 20, 378], [-20, 384]], front: P2[] = [[-20, 382], [W + 20, 376], [W + 20, 470], [-20, 470]]; return svg(W, LIT.h, carve(front, '#7c3b58', 7, 2, { soft: false, shade: 12, pen: 0 }) + within(front, grain([[-20, 388], [300, 384], [W + 20, 382]], [[-20, 470], [300, 468], [W + 20, 466]], 7, INK, 3, 3, { gaps: 0.2 }), false) + carve(top, '#d98a6a', 7, 3, { soft: false, shade: 6, pen: 0 }) + ln([[10, 360, 2], [120, 357, 7], [250, 356, 2]], '#ffe0a0', 3) + ln([[290, 361, 2], [330, 359, 5], [380, 358, 1]], '#ffe0a0', 4)); };

// ---------------------------------------------------------------- the pile
const pic = (src: string): Promise<HTMLImageElement | null> => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
const sheet = (w: number, hh: number, k: number): [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(hh * k); c.style.width = `${w}px`; c.style.height = `${hh}px`; const x = c.getContext('2d')!; x.scale(k, k); return [c, x]; };
export interface Across { el: HTMLElement; /** Which point of the house stands in the middle of a picture of `w` x `h`, and how big. */ look: (x: number, y: number, k: number, w: number, h: number) => void; /** The person moves, 0 is at rest. */ them: (x: number, r: number) => void; /** She turns to the lamp. */ answer: (on: boolean) => void; /** They have a dimmer: 1 is bright. */ dim: (k: number) => void; /** They say something. */ speak: () => void }
export async function across(g: Game): Promise<Across> {
  const W = LIT.w, H = LIT.h, [hs, fr, rm, ps, tb, gr, back, cat, cup] = await Promise.all([house(), frame(), room(), person(), table(), svg(W, H, grip(124, 318, -14, 1) + grip(206, 318, 14, -1))].map((s) => pic(data(s))).concat(['back', 'cat', 'teacup'].map((n) => pic(`art/cards/${n}.webp`))));
  const [wall, a] = sheet(FW, FH, HK); if (hs) a.drawImage(hs, 0, 0, FW, FH);
  // The cat of the third window belongs to nobody. In the dark it is only a cat with eyes.
  if (cat) { const [n, x] = sheet(150, 190, HK); x.drawImage(cat, 0, 0, 150, 188); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#8f7fc8'; x.fillRect(0, 0, 150, 190); x.globalCompositeOperation = 'destination-in'; x.drawImage(cat, 0, 0, 150, 188); a.drawImage(n, 1262, 492, 150, 190); }
  a.globalCompositeOperation = 'destination-out'; a.fill(new Path2D(poly([[LIT.x, LIT.y], [LIT.x + W, LIT.y], [LIT.x + W, LIT.y + H], [LIT.x, LIT.y + H]]))); a.globalCompositeOperation = 'source-over'; if (fr) a.drawImage(fr, 0, 0, FW, FH);
  const [inside, b] = sheet(W, H, RK); if (rm) b.drawImage(rm, 0, 0, W, H); const [who, c] = sheet(W, H, RK); if (ps) c.drawImage(ps, 0, 0, W, H);
  // Too many cards.
  const N = 21; for (let i = 0; i < N && back; i++) { const t = -76 + (i * 152) / (N - 1) + wob(i, 3) * 2.4, up = 236 + wob(i, 5) * 7; c.save(); c.translate(165, 398); c.rotate((t * Math.PI) / 180); c.fillStyle = INK; c.fill(new Path2D(poly(quad(-40, -up - 3, 80, 119, i, 1.4)))); c.drawImage(back, -36.5, -up, 73, 112); c.globalAlpha = 0.34; c.fillStyle = INK; c.fillRect(-36.5, -up, 9, 112); c.restore(); } if (gr) c.drawImage(gr, 0, 0, W, H);
  const [desk, d] = sheet(W, H, RK); if (tb) d.drawImage(tb, 0, 0, W, H); if (back) for (const [x, y, r] of [[292, 366, 0.2], [262, 371, -0.4], [318, 372, 0.9]]) { d.save(); d.translate(x, y); d.scale(1, 0.3); d.rotate(r); d.fillStyle = INK; d.fillRect(-22, -31, 44, 66); d.drawImage(back, -19, -28, 38, 55); d.restore(); } if (cup) d.drawImage(cup, 14, 300, 66, 71);
  const o = { pose: { body: 'turn', wings: 'open', ant: 'calm' }, bare: true, zoom: 1, y: 60 } as const, her = photo(g, o, 1160, 900), her2 = photo(g, { ...o, pose: { body: 'turn', wings: 'flap', ant: 'left' } }, 1160, 900); for (const n of [her, her2]) n.className = 'en-hers'; her2.style.visibility = 'hidden';
  const dark = h('i.en-dim'), words = h('i.en-words', { html: svg(120, 110, [[24, 96, 6, 60, 12, 24], [58, 84, 56, 44, 60, 6], [92, 92, 108, 58, 106, 26]].map(([x0, y0, x1, y1, x2, y2], i) => ln([[x0, y0, 6], [x1, y1, 13], [x2, y2, 4]], INK, i) + ln([[x0, y0, 1], [x1, y1, 5], [x2, y2, 1]], '#fff6e4', i + 3)).join('')) }), them = h('div.en-lay', null, who, words), el = h('div.en-across', null, h('div.en-hole', { style: { left: `${LIT.x}px`, top: `${LIT.y}px`, width: `${W}px`, height: `${H}px` } }, inside, them, desk, her, her2, dark), wall);
  return {
    el, look: (x, y, k, w, hh) => { el.style.transform = `translate(${Math.min(0, Math.max(w - FW * k, w / 2 - x * k))}px, ${Math.min(0, Math.max(hh - FH * k, hh / 2 - y * k))}px) scale(${k})`; }, them: (x, r) => { them.style.transform = `translate(${x}px, 0) rotate(${r}deg)`; }, answer: (on) => { her.style.visibility = on ? 'hidden' : ''; her2.style.visibility = on ? '' : 'hidden'; }, dim: (k) => { dark.style.opacity = String((1 - k) * 0.8); },
    speak: () => { words.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.06)', offset: 0.2 }, { opacity: 1, transform: 'none', offset: 0.8 }, { opacity: 0, transform: 'scale(.96)' }], { duration: 1100 }); },
  };
}
