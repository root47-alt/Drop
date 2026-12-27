import { smooth } from '../engine/ease.ts';
import type { Tex } from '../engine/gfx.ts';
import type { Piece } from './lumi.ts';

/**
 * What her hands do when they do not hold cards: painted pictures that take the place of her folded arms.
 * A gesture belongs to one moment. It ends with the next `pose` that says nothing about her hands, so nobody has to clear it away.
 */
/** hush = both hands over her mouth, her eyes look over them. hide = both hands in front of her whole face. */
export const GESTURES = ['write', 'chin', 'cheek', 'hush', 'hide', 'hold', 'wave', 'heart', 'kiss', 'cheer', 'point'] as const;
export type Gesture = (typeof GESTURES)[number];
export const isGesture = (h: string): h is Gesture => (GESTURES as readonly string[]).includes(h);

/** `low` is everything below her chin with the new arms in it, `front` the part that lies on the table, `over` hands in front of her face or hair. */
export interface GesturePieces { low: Piece; front?: Piece; over?: Piece; /** Where a thing between her fingers is held, in units of the drawing, and how it is turned. */ item?: [x: number, y: number, r: number] }
export interface GestureTex { low: Tex; front?: Tex; over?: Tex }

/** Rows of the big mesh above her chin: the folded-arms picture is drawn down to here and `low` takes over. */
export const CUT_ROW = 15;

/** The small life in a gesture: where, how far round it, how it moves. `s` = seconds since it began, `talk` 0..1 while she speaks. */
interface Life { x: number; y: number; r: number; move: (s: number, talk: number) => [dx: number, dy: number, turn: number] }
export const LIFE: Partial<Record<Gesture, Life>> = {
  write: { x: 585, y: 840, r: 92, move: (s) => { const k = s < 1.7 ? 1 : 0; return [Math.sin(s * 9.5) * 7 * k + (s < 1.7 ? s * 6 - 5 : 5), Math.cos(s * 12.3) * 2.6 * k, 0]; } },
  hide: { x: 566, y: 470, r: 190, move: (s) => [Math.sin(s * 31) * 1.6 * smooth(1.1, 0.2, s), Math.sin(s * 1.9) * 2.4, 0] },
  wave: { x: 800, y: 560, r: 120, move: (s) => [0, 0, Math.sin(s * 8.2) * 0.17 * smooth(3.2, 2.2, s) + Math.sin(s * 1.3) * 0.02] },
  hold: { x: 340, y: 560, r: 130, move: (s) => [0, Math.sin(s * 2.1) * 3, Math.sin(s * 1.7) * 0.025] },
  point: { x: 800, y: 560, r: 120, move: (s, talk) => [0, Math.sin(s * 9) * 5 * talk, Math.sin(s * 4.5) * 0.05 * talk] },
  cheer: { x: 566, y: 380, r: 420, move: (s) => [0, Math.abs(Math.sin(s * 9)) * -12 * smooth(1.6, 0.9, s), 0] },
};
/** Moves a point of the drawing by the life of the gesture, less and less with the distance. */
export function live(h: Gesture, s: number, talk: number, x: number, y: number, o: { x: number; y: number }): void {
  const L = LIFE[h]; if (!L) return; const dx = x - L.x, dy = y - L.y, k = Math.exp(-(dx * dx + dy * dy) / (2 * L.r * L.r)); if (k < 0.004) return; const [mx, my, turn] = L.move(s, talk), a = turn * k, c = Math.cos(a), n = Math.sin(a); o.x += mx * k + dx * (c - 1) - dy * n; o.y += my * k + dx * n + dy * (c - 1);
}
