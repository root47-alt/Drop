import { smooth } from '../engine/ease.ts';
import type { Tex } from '../engine/gfx.ts';
import type { Piece } from './lumi.ts';

/**
 * What her hands do when they do not hold cards: painted pictures that take the place of her folded arms.
 * A gesture belongs to one moment. It ends with the next `pose` that says nothing about her hands, so nobody has to clear it away.
 */
/** hush = a hand over her mouth, her eyes look over it. hide = both hands in front of her whole face. hold = a thing between thumb and finger. point = a raised finger. pinky = a promise. */
export const GESTURES = ['write', 'chin', 'cheek', 'hush', 'hide', 'hold', 'wave', 'heart', 'kiss', 'cheer', 'point', 'pinky'] as const;
export type Gesture = (typeof GESTURES)[number];
export const isGesture = (h: string): h is Gesture => (GESTURES as readonly string[]).includes(h);

/** `low` is everything below her chin with the new arms in it, `front` the part that lies on the table, `over` hands in front of her face or hair. */
export interface GesturePieces { low: Piece; front?: Piece; over?: Piece; /** The part of `over` that lies in front of a thing between her fingers. */ grip?: Piece; /** Where such a thing is held, in units of the drawing, and how it is turned. */ item?: [x: number, y: number, r: number] }
export interface GestureTex { low: Tex; front?: Tex; over?: Tex; grip?: Tex }

/** Rows of the big mesh above her chin: the folded-arms picture is drawn down to here and `low` takes over. */
export const CUT_ROW = 15;
/** The same place in units of the drawing. The lower picture may only move below it, or her dress comes apart there. */
export const SEAM = 588;

/**
 * The small life in a gesture: what moves is around (x, y), as far as r. `turn` goes round (px, py), usually her wrist; from the row `still` down nothing moves, because there the sleeve lies on the table.
 * `s` = seconds since it began, `talk` 0..1 while she speaks.
 */
interface Life { x: number; y: number; r: number; px?: number; py?: number; still?: number; move: (s: number, talk: number) => [dx: number, dy: number, turn: number] }
export const LIFE: Partial<Record<Gesture, Life>> = {
  write: { x: 585, y: 840, r: 92, move: (s) => { const k = s < 1.7 ? 1 : 0; return [Math.sin(s * 9.5) * 7 * k + (s < 1.7 ? s * 6 - 5 : 5), Math.cos(s * 12.3) * 2.6 * k, 0]; } },
  // It got away from her. When she speaks, it mumbles into the hand.
  hush: { x: 575, y: 470, r: 210, px: 545, py: 625, still: 610, move: (s, talk) => [Math.sin(s * 27) * 1.4 * smooth(0.9, 0.2, s), Math.sin(s * 1.9) * 1.8 + Math.sin(s * 10) * 2.4 * talk, Math.sin(s * 1.3) * 0.012] },
  hide: { x: 566, y: 470, r: 190, move: (s) => [Math.sin(s * 31) * 1.6 * smooth(1.1, 0.2, s), Math.sin(s * 1.9) * 2.4, 0] },
  // "Bye!": three quick waves, then the hand only sways.
  wave: { x: 888, y: 380, r: 240, px: 884, py: 565, still: 585, move: (s) => [0, 0, Math.sin(s * 8.6) * 0.16 * smooth(2.6, 1.5, s) + Math.sin(s * 1.5) * 0.022] },
  // Something small and thin between thumb and finger (src/art/items.ts). Without one she shows how little it was.
  hold: { x: 240, y: 430, r: 190, px: 262, py: 600, still: 640, move: (s, talk) => [0, Math.sin(s * 2.1) * 2, Math.sin(s * 1.7) * 0.014 + Math.sin(s * 7.4) * 0.04 * talk] },
  heart: { x: 540, y: 610, r: 70, move: (s, talk) => [0, Math.sin(s * 8.5) * 1.6 * talk, 0] },
  // The palm frames her lips, then it tips forward and sends it over.
  kiss: { x: 590, y: 500, r: 230, px: 500, py: 612, still: 640, move: (s) => { const go = smooth(0.7, 1, s); return [0, 5 + go * 20 + Math.sin(s * 1.9) * 1.6 * go, -0.12 + go * 0.05]; } },
  // A raised finger that counts along while she lectures.
  point: { x: 900, y: 440, r: 210, px: 882, py: 590, still: 640, move: (s, talk) => [0, Math.sin(s * 2.1) * 2, Math.sin(s * 1.6) * 0.014 + Math.sin(s * 7.4) * 0.05 * talk] },
  // Pinky promise: it comes a little nearer and waits for yours.
  pinky: { x: 910, y: 440, r: 210, px: 882, py: 590, still: 640, move: (s) => [-4 * smooth(0.2, 0.6, s), 5 * smooth(0.2, 0.6, s) + Math.sin(s * 2.4) * 2, Math.sin(s * 2.4) * 0.03 - 0.03] },
  cheer: { x: 566, y: 200, r: 420, still: 588, move: (s) => [0, Math.abs(Math.sin(s * 9)) * -13 * smooth(1.6, 0.9, s) + Math.sin(s * 2) * 1.5, 0] },
};
/** Moves a point of the drawing by the life of the gesture, less and less with the distance. */
export function live(h: Gesture, s: number, talk: number, x: number, y: number, o: { x: number; y: number }): void {
  const L = LIFE[h]; if (!L) return; const ex = x - L.x, ey = y - L.y, k = Math.exp(-(ex * ex + ey * ey) / (2 * L.r * L.r)) * (L.still ? smooth(L.still, L.still - 90, y) : 1); if (k < 0.004) return;
  const [mx, my, turn] = L.move(s, talk), dx = x - (L.px ?? L.x), dy = y - (L.py ?? L.y), a = turn * k, c = Math.cos(a), n = Math.sin(a); o.x += mx * k + dx * (c - 1) - dy * n; o.y += my * k + dx * n + dy * (c - 1);
}
