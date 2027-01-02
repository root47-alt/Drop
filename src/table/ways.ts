/**
 * Lamps, letters, dust and numbers fly over the table all the time, and none of them may pass in front of her eyes or
 * her mouth. Whatever flies asks here for the way around her.
 */
import type { Part } from '../rules/model.ts';

export type Place = readonly [x: number, y: number];

/** The back of the hand that is nearer to you. */
export const HER_HAND: Place = [1132, 806];
/** The backs of her cards. */
export const HER_FAN: Place = [960, 706];
/** The table below her sleeves: there is no face and no hand that large letters could hide. What flies there goes round her arms. */
export const ON_THE_TABLE: Place = [960, 1004];

/** The two pictures of a pair, side by side in front of her. */
export const THE_PAIR: Place = [960, 740];

/** So high stands a word that belongs to a part of her: two of them never cover each other, and none covers what jumps out of a lamp or is covered by a jackpot. */
const AS_HIGH_AS: Record<Part, number> = { antennae: 408, wings: 488, eyes: 568, mouth: 648 };
/** And so far from the middle of her face, to either side. */
const BESIDE = 370;
/** Where a word stands that belongs to a part of her: beside her face, as high as that part. */
export const besideHer = (part: Part, side: 'left' | 'right'): Place => [
  960 + (side === 'left' ? -BESIDE : BESIDE),
  AS_HIGH_AS[part],
];
/** So wide it can be there, between her face and the volts. */
export const ROOM_BESIDE_HER = 330;

/** Her face, and so much around it that a lamp can fly past. */
const FACE = { left: 780, right: 1140, top: 360, bottom: 640 };
/** From one side of the room to the other. */
const OVER_HER_HEAD: Place = [960, 44];
/** From your side to her hands: low over the table. */
const OVER_THE_TABLE: Place = [1500, 742];
/** From the table to the tube over her head. */
const BESIDE_HER: Place = [1360, 600];
/** The table on both sides of her sleeves. */
const LEFT_OF_HER_ARMS: Place = [470, 950];
const RIGHT_OF_HER_ARMS: Place = [1450, 950];
const STEPS = 24;

/** The place that something passes in the middle of its flight. It rises a little, if her face is not in the way. */
export function wayAround(from: Place, to: Place): Place {
  if (to === ON_THE_TABLE) return from[0] < ON_THE_TABLE[0] ? LEFT_OF_HER_ARMS : RIGHT_OF_HER_ARMS;
  if (from === THE_PAIR) return OVER_THE_TABLE; // Below the word that stands beside her face just then.
  const bow: Place = [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - 70];
  const isFree = (middle: Place): boolean => !crossesHerFace(from, middle) && !crossesHerFace(middle, to);
  if (isFree(bow)) return bow;
  const length = (middle: Place): number => distance(from, middle) + distance(middle, to);
  const detours = [OVER_HER_HEAD, OVER_THE_TABLE, BESIDE_HER].filter(isFree);
  return detours.sort((a, b) => length(a) - length(b))[0] ?? OVER_HER_HEAD;
}

const distance = (a: Place, b: Place): number => Math.hypot(b[0] - a[0], b[1] - a[1]);

function crossesHerFace([fromX, fromY]: Place, [toX, toY]: Place): boolean {
  return Array.from({ length: STEPS + 1 }, (_, step) => step / STEPS).some((part) =>
    isOnHerFace(fromX + (toX - fromX) * part, fromY + (toY - fromY) * part),
  );
}

export const isOnHerFace = (x: number, y: number): boolean =>
  x > FACE.left && x < FACE.right && y > FACE.top && y < FACE.bottom;
