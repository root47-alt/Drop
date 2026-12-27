import { INK, shape, stroke, type P2, type P3 } from '../art/brush.ts';
import { lerp } from '../engine/ease.ts';
import { face } from '../ui/loud.ts';

/** Papers that stand upright beside her instead of lying on the table: the back of your electricity bill with the rules of the house on it, and the door of your fridge. Drawn once a night each, with the brush. */
type C = CanvasRenderingContext2D;
const dice = (i: number, s: number): number => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
/** One edge, as somebody draws it who is in no hurry. */
const edge = (c: C, x0: number, y0: number, x1: number, y1: number, w: number, s: number): void => stroke(c, Array.from({ length: 8 }, (_, i) => [lerp(x0, x1, i / 7) + 3 * (dice(i, s) - 0.5), lerp(y0, y1, i / 7) + 3 * (dice(i, s + 1) - 0.5), w * (0.65 + 0.6 * dice(i, s + 2))] as P3), INK, 0.8, s);

/** The print of the other side shines through: a flash of lightning, a table, a bar code, all of it the wrong way round. The upper end is folded over to the front, so older rules go up there and out of sight. */
export function bill(c: C, w: number, h: number): void {
  const L = 26, R = w - 30, T = 44, B = h - 14, sheet = (dx: number, dy: number): P2[] => [[L + 4, T], [R - 2, T - 6], [R + 3, h * 0.4], [R - 3, h * 0.72], [R + 5, B - 4], [L - 6, B], [L + 2, h * 0.66], [L - 4, h * 0.34]].map(([x, y]) => [x + dx, y + dy] as P2);
  shape(c, sheet(13, 11), INK, false); shape(c, sheet(0, 0), '#efe3d2', false); c.save(); c.beginPath(); sheet(0, 0).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip();
  c.save(); c.translate(w, 0); c.scale(-1, 1); c.globalAlpha = 0.3; c.fillStyle = '#9a86b4'; shape(c, [[120, 96], [196, 90], [158, 176], [214, 170], [104, 300], [134, 206], [84, 212]], '#9a86b4', false); c.font = `92px ${face('num')}`; c.fillText('312 kWh', 250, 196); c.fillRect(84, 330, w - 190, 9);
  for (let i = 0; i < 6; i++) { c.fillRect(84, 372 + i * 46, 190 + 120 * dice(i, 2), 12); c.fillRect(w - 260, 372 + i * 46, 90 + 60 * dice(i, 5), 12); } for (let i = 0, x = 90; i < 34; i++) { const q = 3 + 8 * dice(i, 9); if (i % 2) c.fillRect(x, h - 92, q, 60); x += q + 3; } c.restore();
  for (const y of [0.36, 0.69]) { c.fillStyle = 'rgba(120,96,130,.16)'; c.fillRect(0, h * y, w, 20); stroke(c, [[L, h * y, 1.5], [w * 0.4, h * y + 3, 4], [R, h * y - 2, 1.5]], 'rgba(120,96,130,.55)', 1, 3); stroke(c, [[L, h * y - 4, 1], [w * 0.6, h * y - 2, 3], [R, h * y - 6, 1]], 'rgba(255,252,244,.8)', 1, 4); }
  c.fillStyle = 'rgba(120,96,130,.13)'; c.beginPath(); c.moveTo(R - 46, T); c.lineTo(R + 10, T); c.lineTo(R + 10, B); c.lineTo(R - 20, B); c.fill(); c.restore();
  const flap: P2[] = [[L - 4, T - 26], [w * 0.45, T - 31], [R + 4, T - 30], [R - 6, T + 23], [w * 0.5, T + 17], [L + 8, T + 21]]; shape(c, flap.map(([x, y]) => [x + 3, y + 10] as P2), 'rgba(60,40,70,.5)', false); shape(c, flap, '#fbf3e4', false); shape(c, [[L + 6, T - 8], [w * 0.6, T - 12], [w * 0.6, T + 8], [L + 12, T + 11]], '#8d63b8', false); c.fillStyle = '#c9b8d6'; c.fillRect(w * 0.66, T - 10, w * 0.2, 9); c.fillRect(w * 0.66, T + 4, w * 0.13, 7);
  edge(c, L - 4, T - 26, R + 4, T - 30, 8, 1); edge(c, L + 8, T + 21, R - 6, T + 23, 6, 4); edge(c, L - 4, T - 26, L + 8, T + 21, 7, 7); edge(c, R + 4, T - 30, R - 6, T + 23, 7, 9); edge(c, L + 6, T + 20, L - 4, h * 0.36, 8, 11); edge(c, L - 4, h * 0.36, L + 2, h * 0.69, 7, 13); edge(c, L + 2, h * 0.69, L - 6, B, 8, 15); edge(c, R - 5, T + 22, R + 3, h * 0.36, 8, 17); edge(c, R + 3, h * 0.36, R - 3, h * 0.69, 7, 19); edge(c, R - 3, h * 0.69, R + 5, B - 4, 8, 21); edge(c, L - 6, B, R + 5, B - 4, 8, 23);
}

/** A piece of your fridge as a small picture of its own, shut, with a note under a magnet. */
export function door(c: C, w: number, h: number): void {
  const ragged = (m: number, s: number): P2[] => { const out: P2[] = [], n = 9, q = (i: number): number => m + 7 * (dice(i, s) - 0.5); for (let i = 0; i < n; i++) out.push([lerp(m, w - m, i / n), q(i)]); for (let i = 0; i < n; i++) out.push([w - q(i + 20), lerp(m, h - m, i / n)]); for (let i = 0; i < n; i++) out.push([lerp(w - m, m, i / n), h - q(i + 40)]); for (let i = 0; i < n; i++) out.push([q(i + 60), lerp(h - m, m, i / n)]); return out; };
  shape(c, ragged(9, 2), INK, false); c.save(); c.beginPath(); ragged(27, 5).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip(); c.fillStyle = '#76879a'; c.fillRect(0, 0, w, h); shape(c, [[w * 0.8, 0], [w, 0], [w, h], [w * 0.88, h]], '#5d6b7f', false); shape(c, [[0, 0], [46, 0], [38, h], [0, h]], '#97a8b8', false);
  // The seam to the freezer, the handle, and the scratches of six years.
  c.fillStyle = '#3b4557'; c.fillRect(0, 66, w, 13); stroke(c, [[0, 64, 6], [w * 0.5, 67, 9], [w, 63, 6]], INK, 0.7, 2); stroke(c, [[0, 82, 2], [w * 0.4, 84, 4], [w, 81, 2]], '#a9b9c6', 0.7, 3); shape(c, [[70, 128], [104, 122], [110, 330], [74, 336]], INK, false); shape(c, [[74, 134], [92, 131], [96, 322], [79, 326]], '#b9c6d0', false); shape(c, [[92, 131], [102, 130], [106, 322], [96, 322]], '#4a5568', false);
  for (let i = 0; i < 9; i++) { const x = 140 + (w - 220) * dice(i, 4), y = 110 + (h - 160) * dice(i, 8), l = 20 + 44 * dice(i, 12); stroke(c, [[x, y, 0.6], [x + l * 0.6, y + l * 0.2, 2.4], [x + l, y + l * 0.5, 0.6]], i % 3 ? 'rgba(46,56,74,.6)' : 'rgba(180,196,208,.7)', 0.7, i); } c.restore();
  c.save(); c.translate(w / 2 + 14, h / 2 + 22); c.rotate(-0.035); const a = w * 0.325, b = h * 0.3, note = (dx: number, dy: number): P2[] => [[-a + dx, -b + dy], [a + dx, -b - 5 + dy], [a + 5 + dx, b * 0.5 + dy], [a - 34 + dx, b + 8 + dy], [-a - 5 + dx, b + 3 + dy]]; shape(c, note(9, 12), 'rgba(16,12,28,.55)', false); shape(c, note(0, 0), '#ffe7a6', false); shape(c, [[a + 5, b * 0.5], [a - 34, b + 8], [a - 42, b * 0.62]], '#e6c67c', false);
  edge(c, -a, -b, a, -b - 5, 6, 1); edge(c, a, -b - 5, a + 5, b * 0.5, 6, 3); edge(c, a + 5, b * 0.5, a - 34, b + 8, 5, 5); edge(c, a - 34, b + 8, -a - 5, b + 3, 7, 7); edge(c, -a - 5, b + 3, -a, -b, 6, 9); edge(c, a - 34, b + 8, a - 42, b * 0.62, 3, 11); edge(c, a - 42, b * 0.62, a + 5, b * 0.5, 3, 12);
  // The magnet is a light bulb. Of course it is.
  c.translate(0, -b + 2); c.fillStyle = INK; c.beginPath(); c.arc(0, -4, 33, 0, 7); c.fill(); c.fillRect(-17, 18, 34, 30); c.fillStyle = '#ffcf4a'; c.beginPath(); c.arc(0, -5, 26, 0, 7); c.fill(); c.fillStyle = '#fff3c0'; c.beginPath(); c.ellipse(-9, -14, 8, 6, -0.6, 0, 7); c.fill(); c.fillStyle = '#b7a7c2'; c.fillRect(-12, 21, 24, 8); c.fillRect(-10, 33, 20, 7); c.restore();
}
