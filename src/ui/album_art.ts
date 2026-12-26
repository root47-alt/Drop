import type { P2, P3 } from '../art/brush.ts';
import { CREAM, INK, LILAC, PINK, area, at, blob, dice, doodle, hatch, line, pin, poly, edges, spot, wob, type Doodle } from './scrawl.ts';

/** Drawings that only the album needs: index tabs, the lamps of the achievements, the house with eight windows, the receipt. */

/** An index tab. Open on the left, where it disappears behind the page. */
export function tabArt(w: number, h: number, seed: number, fill: string): string {
  const q = ([[0, 13], [w * 0.4, 9], [w - 30, 11], [w - 12, 36], [w - 9, h * 0.52], [w - 14, h - 34], [w - 36, h - 13], [w * 0.5, h - 9], [0, h - 12]] as P2[]).map(([x, y], i) => [x && x + wob(i, seed) * 3, y + wob(i, seed + 4) * 3] as P2);
  return at(poly(q), INK, 'transform="translate(6 10)"') + at(poly(q), fill) + line(q.map(([x, y], i) => [x, y, 4.4 + 2.6 * dice(i, seed)] as P3), INK, seed, 0.5);
}

/** A lamp on the string, 150 x 190, hanging from its socket. Its filament is a small drawing or a number. */
export function lampArt(on: boolean, glyph: Doodle | number | '?', seed = 1): string {
  const G: P2[] = [[60, 56], [44, 72], [25, 98], [25, 130], [48, 158], [76, 165], [106, 157], [126, 130], [125, 97], [107, 72], [91, 56]], c = on ? INK : '#8f7cc4', g = typeof glyph === 'number' || glyph === '?' ? `<text x="75" y="${typeof glyph === 'number' ? 130 : 136}" text-anchor="middle" font-family="'Londrina Solid', sans-serif" font-size="${glyph === '?' ? 78 : 62}" fill="${c}">${glyph}</text>` : `<g transform="translate(45 78) scale(.6)">${doodle(glyph, c, 9, seed)}</g>`;
  return line([[75, -14, 5], [76 + wob(1, seed) * 3, 10, 6], [75, 28, 5]], INK, seed) + (on ? `<path class="gl" d="${blob(G.map(([x, y]) => [75 + (x - 75) * 1.5, 112 + (y - 112) * 1.42] as P2))}" fill="#ff6f7d" opacity=".45"/>` : '') + `<path d="${blob(G)}" fill="${on ? '#ffd261' : '#2a1d50'}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>` + `<path d="${blob(G)}" fill="${on ? '#ffd261' : '#2a1d50'}"/>`
    + area([[118, 88], [126, 112], [118, 142], [92, 160], [76, 162], [104, 146], [114, 120]], on ? '#f39a2e' : '#1a1138', true) + spot(47, 96, 10, on ? '#fff6d8' : '#5b479a', seed, 1.4) + g
    + at(poly([[56, 24], [95, 23], [97, 58], [54, 59]]), on ? '#7d6bb5' : '#43336f') + line([[55, 23, 5], [96, 22, 6]], INK, seed + 1) + line([[53, 35, 4], [98, 33, 6]], INK, seed + 2) + line([[53, 47, 5], [98, 45, 6]], INK, seed + 3) + line([[55, 24, 5], [54, 59, 6]], INK, seed + 4) + line([[96, 23, 6], [97, 59, 7]], INK, seed + 5);
}

/** Lumi as a shadow, 200 x 200. */
export function shadow(eyes: 'open' | 'side' | 'shut' = 'open', c = INK): string {
  const W: P2[] = [[98, 150], [70, 104], [26, 66], [-18, 58], [-34, 82], [-20, 116], [16, 138], [58, 150], [26, 160], [4, 184], [16, 206], [54, 206], [98, 184]], flip = (p: P2[]): P2[] => p.map(([x, y]) => [200 - x, y]), feather = (s: number): string => { const P = (t: number): P2 => [100 - (12 + 52 * t) * s, 44 - 58 * t + 22 * t * t]; return line([[...P(0), 6], [...P(0.5), 6], [...P(1), 3]], c, 3) + [0.2, 0.36, 0.52, 0.68, 0.84].map((t, i) => { const [x, y] = P(t), l = 26 * (1.1 - t * 0.6); return line([[x, y, 5], [x - l * 0.2 * s, y - l, 1.6]], c, i) + line([[x, y, 5], [x - l * s, y + l * 0.5, 1.6]], c, i + 4); }).join(''); };
  const e = (x: number): string => (eyes === 'shut' ? line([[x - 9, 92, 3], [x, 97, 5], [x + 9, 92, 3]], PINK, 2) : spot(x + (eyes === 'side' ? 4 : 0), 92, 10.5, PINK, 2) + spot(x + (eyes === 'side' ? 7 : 2), 88, 3.6, '#fff', 3));
  return `<path d="${blob(W)}" fill="${c}"/><path d="${blob(flip(W))}" fill="${c}"/>` + spot(6, 92, 12, '#6a48b0', 2) + spot(194, 92, 12, '#6a48b0', 3) + `<path d="${blob([[100, 34], [72, 40], [55, 64], [51, 104], [36, 138], [44, 146], [28, 176], [40, 182], [30, 220], [170, 220], [160, 182], [172, 176], [156, 146], [164, 138], [149, 104], [145, 64], [128, 40]])}" fill="${c}"/>` + feather(1) + feather(-1) + e(82) + e(118);
}
/** How she stands behind each of the eight windows. */
const POSE: readonly [number, number, number, number, 'open' | 'side' | 'shut'][] = [[-84, 52, 20, 0.86, 'side'], [0, 58, 0, 0.92, 'open'], [50, 62, -8, 0.92, 'open'], [-52, 60, 7, 0.92, 'side'], [0, 82, 0, 1.2, 'open'], [48, 58, 12, 0.9, 'shut'], [-6, -46, 180, 0.8, 'open'], [0, 66, -3, 1.02, 'side']];
/** One window of the house, 336 x 300. `lamps` are the bulbs as they were at the start of that night. */
export function windowArt(n: number, lit: boolean, lamps: readonly { c: string; on: boolean }[], peek: boolean): string {
  const s = n * 7 + 3, x0 = 34, y0 = 30, x1 = 302, y1 = 246, id = `tmW${n}`, frame: P2[] = [[x0 - 18, y0 - 16], [x1 + 18, y0 - 18], [x1 + 20, y1 + 10], [x0 - 20, y1 + 12]], glass: P2[] = [[x0 + 2, y0], [x1, y0 + 2], [x1 - 2, y1], [x0, y1 - 2]], [dx, dy, r, k, eyes] = POSE[n % 8];
  const inside = lit ? at(poly(glass), '#ffc65a') + at(poly([[x0, y1], [x0, y0 + 120], [x0 + 90, y0], [x1, y0], [x1, y1]]), '#ffd987') + hatch(x0, y1 - 70, 268, 70, '#f2a23a', { gap: 21, lean: 0.7, width: 5, seed: s }) + `<g transform="translate(${168 + dx} ${148 + dy}) rotate(${r}) scale(${k}) translate(-100 -110)">${shadow(eyes)}</g>`
    : at(poly(glass), '#150c2c') + at(poly([[x0 + 30, y0], [x0 + 92, y0], [x0 + 8, y1], [x0, y1], [x0, y1 - 90]]), '#21153f') + (peek ? spot(136, 158, 11, PINK, 2) + spot(196, 156, 11, PINK, 4) + spot(139, 154, 4, '#fff', 3) + spot(199, 152, 4, '#fff', 3) + spot(136, 158, 26, 'rgba(255,61,139,.16)', 5) + spot(196, 156, 26, 'rgba(255,61,139,.16)', 5) : '');
  const string = lit && lamps.length ? line([[x0, y0 + 14, 3], [168, y0 + 32, 4], [x1, y0 + 12, 3]], INK, s) + lamps.map((b, i) => { const x = x0 + 24 + (i * (x1 - x0 - 48)) / Math.max(1, lamps.length - 1), y = y0 + 32 + Math.sin(((x - x0) / (x1 - x0)) * 3.14) * 16; return spot(x, y, 14, INK, i) + spot(x, y, 9.6, b.on ? b.c : '#4a3d66', i + 2) + (b.on ? spot(x - 3, y - 3, 2.8, '#fff', i) : ''); }).join('') : '';
  const wood = lit ? '#8a5fc0' : '#4b2f86', bar = (p: P3[], i: number): string => line(p.map(([x, y, w]) => [x, y, w + 9] as P3), INK, s + i, 0.4) + line(p, wood, s + i, 0.4);
  return at(poly(frame), INK, 'transform="translate(8 12)"') + at(poly(frame), wood) + edges(frame, 7, s) + `<clipPath id="${id}"><path d="${poly(glass)}"/></clipPath><g clip-path="url(#${id})">${inside}${string}</g>` + edges(glass, 6, s + 1, 2) + bar([[168, y0, 9], [169, 140, 11], [167, y1, 9]], 3) + bar([[x0, 146, 8], [168, 143, 10], [x1, 145, 8]], 4)
    + at(poly([[2, y1 + 14], [334, y1 + 11], [330, y1 + 38], [8, y1 + 40]]), lit ? '#a57bd6' : '#5a3b99') + line([[0, y1 + 14, 4], [170, y1 + 10, 6], [336, y1 + 12, 4]], INK, s + 5) + line([[6, y1 + 41, 5], [170, y1 + 43, 9], [332, y1 + 38, 5]], INK, s + 6);
}
/** The wall of the house at night with sky and moon, w x h. */
export function house(w: number, h: number): string {
  let r = at(poly([[0, 0], [w, 0], [w, h], [0, h]]), '#1b1040') + spot(w - 190, 66, 50, '#fff3c9', 4) + spot(w - 172, 54, 9, '#eadba8', 2) + spot(w - 206, 84, 13, '#eadba8', 3); for (let i = 0; i < 26; i++) r += spot(60 + dice(i, 3) * (w - 340), 16 + dice(i, 5) * 80, 1.6 + 2.4 * dice(i, 7), i % 5 ? CREAM : PINK, i);
  const top: P2[] = [[0, 126], [w * 0.3, 118], [w * 0.31, 92], [w * 0.36, 90], [w * 0.365, 119], [w * 0.7, 124], [w, 116]]; r += at(poly([...top, [w, h], [0, h]]), '#37206e') + line(top.map(([x, y], i) => [x, y, 7 + 3 * dice(i, 2)] as P3), INK, 3, 0.7) + line([[w * 0.55, 120, 6], [w * 0.552, 40, 5], [w * 0.549, 22, 3]], INK, 5) + line([[w * 0.53, 46, 3], [w * 0.55, 42, 5], [w * 0.575, 50, 3]], INK, 6) + line([[w * 0.535, 66, 3], [w * 0.55, 62, 5], [w * 0.57, 69, 3]], INK, 7);
  for (let j = 0; j < 14; j++) for (let i = 0; i < 9; i++) if (dice(i + j * 9, 11) > 0.55) { const x = 30 + i * (w / 9) + (j % 2) * 70, y = 150 + j * 62 + wob(i, j) * 6; r += line([[x, y, 1.5], [x + 40, y + 2, 5], [x + 84, y, 1.5]], '#1b1040', i + j) + (dice(i, j + 3) > 0.5 ? line([[x + 84, y, 2], [x + 86, y + 24, 4]], '#1b1040', i) : ''); } return r;
}
/** A receipt from the corner shop, torn at the bottom. */
export function receipt(w: number, h: number): string { const n = Math.round(w / 22), low: P2[] = Array.from({ length: n + 1 }, (_, i) => [w - 8 - (i * (w - 16)) / n, h - (i % 2 ? 6 : 20)]); const p: P2[] = [[8, 8], [w - 8, 6], ...low]; return at(poly(p), INK, 'transform="translate(6 8)"') + at(poly(p), '#fffaf0') + edges(p, 4.4, 3, 3); }
export const sagging = (y: number, w: number, sag: number, seed: number, c = LILAC): string => { const q = (k: number): P3[] => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [26 + (w - 56) * t, y + Math.sin(t * Math.PI) * sag, k * (0.8 + 0.4 * dice(i, seed))] as P3; }); return line(q(10), INK, seed, 0.4) + line(q(4), c, seed + 1, 0.4) + `<g transform="translate(8 ${y - 26})">${pin()}</g><g transform="translate(${w - 50} ${y - 26})">${pin()}</g>`; };
/** The folded corner that turns the page. */
export const cornerArt = (left = false): string => `<g${left ? ' transform="translate(190 0) scale(-1 1)"' : ''}>` + at(poly([[186, 10], [184, 164], [14, 166]]), '#d9cfe6') + line([[188, 6, 3], [100, 84, 7], [10, 168, 3]], INK, 2) + line([[186, 8, 3], [185, 90, 6], [184, 168, 3]], INK, 4) + line([[10, 167, 3], [90, 166, 6], [188, 165, 3]], INK, 5) + line([[96, 128, 4], [128, 124, 9], [160, 122, 7]], PINK, 3) + line([[138, 100, 4], [162, 122, 9], [140, 146, 4]], PINK, 5) + '</g>';
