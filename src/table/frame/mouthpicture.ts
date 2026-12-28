/** Her mouth on a paper of its own: one that you have drawn, or her lipstick. */
import { reach, type Drawn } from '../../art/drawnmouth.ts';
import { drawMouth } from '../../art/face.ts';
import { h } from '../../engine/dom.ts';

/** Her painted smile, in units of her drawing. */
const LIPS = { across: { size: 78, middle: 563 }, down: { size: 31, middle: 453 } };
/** Pixels of the picture for one of the paper. */
const SHARP = 2;

export interface MouthFrame {
  width: number;
  height: number;
  /** Here lies the middle of the mouth. */
  middle: { x: number; y: number };
  /** So large it is drawn at most. */
  room: { width: number; height: number };
}

/** It fills the room that it has, however small it was drawn. Null: her own lipstick. */
export function mouthPicture(mouth: Drawn | null, { width, height, middle, room }: MouthFrame): HTMLElement {
  const [across, down] = mouth ? [reach(mouth, 0), reach(mouth, 1)] : [LIPS.across, LIPS.down];
  const scale = Math.min(room.width / Math.max(20, across.size), room.height / Math.max(10, down.size));
  const canvas = h('canvas', { width: width * SHARP, height: height * SHARP }) as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(SHARP, SHARP);
  ctx.translate(middle.x, middle.y);
  ctx.scale(scale, scale);
  ctx.translate(-across.middle, -down.middle);
  drawMouth(ctx, { shape: 'smile', talk: 0, drawn: mouth, seed: 1 });
  return canvas;
}
