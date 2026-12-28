/**
 * Lumi's face in the units of the master drawing (1152 x 896). Lids, lashes, rings and mouths are the real ink of her paintings, traced into shapes (faceink.ts),
 * so that a hand-made line can still blink, look around and talk.
 * Her eyes are ink. Her mouth is the only thing on her face that is painted on, with a brush and black lipstick: a clue in plain sight.
 */
import { INK } from './brush.ts';
import { drawCheeks } from './face/cheeks.ts';
import { drawEye } from './face/eye.ts';
import { ink } from './face/ink.ts';
import type { FaceLook } from './face/look.ts';
import { MOUTH_INK } from './faceink.ts';

export { scribble } from './face/cheeks.ts';
export { EYE_AT } from './face/eye.ts';
export { MOODS, type EyeName, type FaceLook } from './face/look.ts';
export { drawMouth, LIP, lips, lipstick } from './face/mouth.ts';

type Pen = CanvasRenderingContext2D;

/** This part of the master drawing is painted again when something in her face moves. */
export const FACE_BOX = { x: 400, y: 288, w: 320, h: 208 };

/** Everything but the mouth. */
export function drawEyes(pen: Pen, look: FaceLook): void {
  drawCheeks(pen, look);
  drawEye(pen, 0, look);
  drawEye(pen, 1, look.peek && look.eyes === 'closed' ? peeking(look, look.peek) : look);
  drawNose(pen);
  drawMole(pen);
}

/** One of her closed eyes is not quite closed. */
const peeking = (look: FaceLook, peek: number): FaceLook => ({
  ...look,
  eyes: 'calm',
  blink: 1 - 0.72 * peek,
});

export function drawNose(pen: Pen): void {
  ink(pen, MOUTH_INK.nose, INK, 1);
}

function drawMole(pen: Pen): void {
  pen.beginPath();
  pen.ellipse(618.4, 419.6, 1.2, 1.5, 0.3, 0, 7);
  pen.fillStyle = INK;
  pen.fill();
}
