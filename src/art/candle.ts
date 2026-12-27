import { stroke, type P2, type P3 } from './brush.ts';
import { clamp, lerp, smooth } from '../engine/ease.ts';

/** Pink wax with white stripes, on a saucer. She takes the 9 for the 9 bus. */
export const CANDLE = { w: 220, h: 330, /** The middle of the saucer. */ x: 110, y: 320 } as const;
const ring = (x: number, y: number, rx: number, ry: number, w: number, a0 = 0): P3[] => Array.from({ length: 13 }, (_, i) => { const a = a0 + (i / 12) * Math.PI * 2; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry, w] as P3; });
/**
 * A candle that is a number, and how far it has burned down (0 to 1). The wax goes from the top. The head of the 9 sinks together until it is the small flag of a 1, and the upper half of the 8 runs down into the lower one, which is a 0.
 * `wick` is where the flame sits.
 */
export function numberCandle(n: 8 | 9, burn = 0): { canvas: HTMLCanvasElement; wick: P2 } {
  const e = document.createElement('canvas'); e.width = CANDLE.w; e.height = CANDLE.h; const c = e.getContext('2d')!, b = clamp(burn), q = smooth(0.1, 1, b), dx = lerp(0, -30, q);
  // The strokes of the number, for the outline and for the wax.
  const nine = (w: number): P3[][] => { const rx = lerp(40, 15, q), ry = lerp(42, 5, q), foot = 146, y = foot - ry, thin = w * lerp(1, 0.82, q); return [ring(150 - rx + dx + 4 * q, y + 16 * q, rx, ry, thin), [[150 + dx, y - 6 * q, w], [lerp(151, 149, q) + dx, lerp(150, 176, q), w], [lerp(140, 148, q) + dx, lerp(204, 214, q), w], [lerp(112, 146, q) + dx, lerp(244, 242, q), w], [lerp(84, 145, q) + dx, lerp(258, 262, q), w * 0.96]]]; };
  const eight = (w: number): P3[][] => { const ry = lerp(34, 0, q), low = ring(110, 194 + 6 * q, lerp(45, 38, q), lerp(50, 47, q), w, -1.6); return ry < 5 ? [low] : [ring(110, 126 - ry, lerp(33, 26, q), ry, w * lerp(1, 0.8, q), 1.5), low]; };
  const lines = (w: number): P3[][] => (n === 9 ? nine(w) : eight(w)), top = n === 9 ? lerp(62, 116, q) : lerp(58, 138, q), wx = n === 9 ? lerp(112, 119, q) : 110, wick: P2 = [wx + 6, top - lerp(46, 40, q)];
  stroke(c, [[20, 296, 10], [60, 312, 26], [110, 316, 30], [160, 312, 26], [200, 296, 10]], '#07050b', 0.4, 2); stroke(c, [[32, 296, 5], [70, 306, 15], [110, 309, 18], [150, 306, 15], [188, 296, 5]], '#dfe5c8', 0.4, 3);
  if (b > 0.12) { const l = 22 + 46 * b; stroke(c, [[108 - l, 300, 9], [110, 302, 16 + 9 * b], [112 + l, 299, 8]], '#07050b', 0.6, 12); stroke(c, [[110 - l, 299, 3], [110, 301, 8 + 8 * b], [110 + l, 298, 2.5]], '#ff8dbb', 0.6, 13); } // what has run down
  stroke(c, [[110, 250, 13], [111, 300, 13]], '#07050b', 0.3, 4); stroke(c, [[wx - 1, top - 6, 6], [wx + 4, top - 28, 5], [wick[0], wick[1], 3]], '#07050b', 0.4, 5); for (const p of lines(58)) stroke(c, p, '#07050b', 0.5, 6);
  const m = document.createElement('canvas'); m.width = CANDLE.w; m.height = CANDLE.h; const d = m.getContext('2d')!; for (const p of lines(34)) stroke(d, p, '#fff', 0.35, 7); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#ff6ba6'; d.fillRect(0, 0, 220, 330); d.globalCompositeOperation = 'source-atop'; d.fillStyle = '#fff3dc'; for (let i = -1; i < 9; i++) { const y = i * 58; d.beginPath(); d.moveTo(-10, y + 46); d.lineTo(230, y - 44); d.lineTo(230, y - 20); d.lineTo(-10, y + 70); d.fill(); }
  // Warm wax loses its stripes first.
  if (b > 0.05) { const g = d.createLinearGradient(0, top - 20, 0, top + 74); g.addColorStop(0, `rgba(255,150,190,${0.95 * smooth(0.05, 0.3, b)})`); g.addColorStop(1, 'rgba(255,150,190,0)'); d.fillStyle = g; d.fillRect(0, 0, 220, 330); } c.drawImage(m, 0, 0);
  if (b > 0.18) { const k = smooth(0.18, 0.9, b), side = n === 9 ? [[134 + dx, 12, 58], [163 + dx, -4, 84], [118 + dx, 20, 30]] : [[76, 26, 62], [142, 20, 74]]; side.forEach(([x, y, l], i) => { const y0 = top + 22 + y, y1 = y0 + 14 + l * k; stroke(c, [[x, y0, 6], [x + 1, (y0 + y1) / 2, 9], [x, y1, 14]], '#07050b', 0.3, 20 + i); stroke(c, [[x, y0 - 4, 3], [x + 1, (y0 + y1) / 2, 5], [x, y1 - 1, 9]], '#ffb0d0', 0.3, 30 + i); }); }
  if (b < 0.5) stroke(c, [[84, 74 + 60 * q, 3], [98, 62 + 60 * q, 7], [116, 58 + 60 * q, 4]], '#ffffff', 0.4, 8); return { canvas: e, wick };
}
