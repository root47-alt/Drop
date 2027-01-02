import { smooth } from '../engine/ease.ts';
import type { Tex } from '../engine/gfx.ts';
import type { Piece } from './lumi.ts';

/**
 * What her hands do when they do not hold cards: painted pictures that take the place of her folded arms.
 * A gesture belongs to one moment. It ends with the next `pose` that says nothing about her hands,
 * so nobody has to clear it away.
 *
 * hush = a hand over her mouth, her eyes look over it. hide = both hands on her eyes. ears = a finger in each ear.
 * hold = thumb and finger close together, so little it was. dangle = a lamp hangs from her fingers by its cord.
 * point = a raised finger. pinky = a promise.
 */
export const GESTURES = [
  'chin',
  'cheek',
  'hush',
  'hide',
  'ears',
  'hold',
  'dangle',
  'wave',
  'heart',
  'kiss',
  'cheer',
  'point',
  'pinky',
] as const;
export type Gesture = (typeof GESTURES)[number];

/** Most gestures need one arm. This is the picture of the other one: it rests on the table, on the left or on the right as you see her. */
export const RESTS: Partial<Record<Gesture, 'liesL' | 'liesR'>> = {
  cheek: 'liesL',
  wave: 'liesL',
  point: 'liesL',
  pinky: 'liesL',
  hush: 'liesR',
  hold: 'liesR',
  dangle: 'liesR',
  heart: 'liesR',
  kiss: 'liesR',
};

export function isGesture(hands: string): hands is Gesture {
  return (GESTURES as readonly string[]).includes(hands);
}

/** This gesture takes her arm on the right, or both of them: whatever that hand lies on, it lets go. */
export function needsTheRightArm(hands: string): boolean {
  return isGesture(hands) && RESTS[hands] !== 'liesR';
}

/** The pictures of a gesture. A raised arm is drawn whole, from the fingers to the elbow, in `over` and `front`. */
export interface GesturePieces {
  /** Everything below her chin, without the raised arm. */
  low: Piece;
  /** The part of a raised arm that lies on the table. */
  front?: Piece;
  /** The raised arm, in front of her face and her hair. */
  over?: Piece;
  /** Her thumb once more: it lies on the cord between her fingers. */
  grip?: Piece;
  /** Where she holds that cord, in units of the drawing. */
  item?: [x: number, y: number];
}

export interface GestureTex {
  low: Tex;
  front?: Tex;
  over?: Tex;
  grip?: Tex;
}

/** Rows of the big mesh above her chin: the folded-arms picture is drawn down to here and `low` takes over. */
export const CUT_ROW = 15;

/** A raised arm that moves: how far it shifts, and how far it turns about the elbow. */
type Move = [dx: number, dy: number, turn: number];

interface Life {
  /** The elbow keeps its place, and what is near it hardly moves. */
  elbow: readonly [x: number, y: number];
  /** `talk` is 0 to 1 while she speaks. */
  move: (seconds: number, talk: number) => Move;
}

/** Her elbows on the table, seen from your chair. */
const LEFT = [298, 772] as const;
const RIGHT = [840, 772] as const;

/** 1 when a gesture begins, 0 after some seconds. */
const calmingDown = (seconds: number, from: number, to: number): number => smooth(to, from, seconds);

/** The small life in a gesture. */
export const LIFE: Partial<Record<Gesture, Life>> = {
  // It got away from her. When she speaks, it mumbles into the hand.
  hush: {
    elbow: LEFT,
    move: (s, talk) => [
      Math.sin(s * 27) * 1.4 * calmingDown(s, 0.2, 0.9),
      Math.sin(s * 1.9) * 1.8 + Math.sin(s * 10) * 2.4 * talk,
      Math.sin(s * 1.3) * 0.007,
    ],
  },
  hide: {
    elbow: LEFT,
    move: (s) => [Math.sin(s * 31) * 1.6 * calmingDown(s, 0.2, 1.1), Math.sin(s * 1.9) * 2.4, 0],
  },
  // She sings so that she hears even less, and sways to it.
  ears: { elbow: LEFT, move: (s) => [Math.sin(s * 4.2) * 2.2, Math.sin(s * 8.4) * 1.4, 0] },
  // "Bye!": three quick waves, then the hand only sways.
  wave: {
    elbow: RIGHT,
    move: (s) => [0, 0, Math.sin(s * 8.6) * 0.1 * calmingDown(s, 1.5, 2.6) + Math.sin(s * 1.5) * 0.012],
  },
  // Between thumb and finger she shows how little it was.
  hold: {
    elbow: LEFT,
    move: (s, talk) => [
      0,
      Math.sin(s * 2.1) * 2,
      Math.sin(s * 1.7) * 0.007 + Math.sin(s * 7.4) * 0.02 * talk,
    ],
  },
  dangle: {
    elbow: [336, 772],
    move: (s, talk) => [
      0,
      Math.sin(s * 2.1) * 2,
      Math.sin(s * 1.7) * 0.008 + Math.sin(s * 7.4) * 0.016 * talk,
    ],
  },
  heart: { elbow: [262, 838], move: (s, talk) => [0, Math.sin(s * 8.5) * 1.6 * talk, 0] },
  // The open hand waits under her lips, then it tips towards you and sends the kiss over.
  kiss: {
    elbow: LEFT,
    move: (s) => {
      const sent = smooth(0.7, 1, s);
      return [0, Math.sin(s * 1.9) * 1.6 * sent, sent * 0.045];
    },
  },
  // A raised finger that counts along while she lectures.
  point: {
    elbow: RIGHT,
    move: (s, talk) => [
      0,
      Math.sin(s * 2.1) * 2,
      Math.sin(s * 1.6) * 0.007 + Math.sin(s * 7.4) * 0.024 * talk,
    ],
  },
  // Pinky promise: it comes a little nearer and waits for yours.
  pinky: {
    elbow: RIGHT,
    move: (s) => {
      const near = smooth(0.2, 0.6, s);
      return [-4 * near, 5 * near + Math.sin(s * 2.4) * 2, (Math.sin(s * 2.4) - 1) * 0.013];
    },
  },
  cheer: {
    elbow: [292, 742],
    move: (s) => [0, Math.abs(Math.sin(s * 9)) * -13 * calmingDown(s, 0.9, 1.6) + Math.sin(s * 2) * 1.5, 0],
  },
};

/** So far above her elbow the arm moves with the hand. */
const FOREARM = 200;

/** Moves a point of a raised arm by the life of the gesture. */
export function live(
  gesture: Gesture,
  seconds: number,
  talk: number,
  x: number,
  y: number,
  to: { x: number; y: number },
): void {
  const life = LIFE[gesture];
  if (!life) return;
  const [dx, dy, turn] = life.move(seconds, talk);
  const [elbowX, elbowY] = life.elbow;
  const share = smooth(elbowY, elbowY - FOREARM, y);
  const awayX = x - elbowX;
  const awayY = y - elbowY;
  const cos = Math.cos(turn * share);
  const sin = Math.sin(turn * share);
  to.x += dx * share + awayX * (cos - 1) - awayY * sin;
  to.y += dy * share + awayX * sin + awayY * (cos - 1);
}
