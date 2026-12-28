/**
 * Lamps, letters, dust and numbers fly over the table all the time, and none of them may pass in front of her eyes or
 * her mouth. Whatever flies asks here for the way around her.
 */
export type Place = readonly [x: number, y: number];

/** The back of the hand that is nearer to you. */
export const HER_HAND: Place = [1132, 806];
/** The backs of her cards. */
export const HER_FAN: Place = [960, 706];

/** Her face, and so much around it that a lamp can fly past. */
const FACE = { left: 780, right: 1140, top: 360, bottom: 640 };
/** From your side to her hands: low over the table. */
const OVER_THE_TABLE: Place = [1500, 742];
/** From one side of the room to the other. */
const OVER_HER_HEAD: Place = [960, 44];
const STEPS = 24;

/** The place that something passes in the middle of its flight. It rises a little, if her face is not in the way. */
export function wayAround(from: Place, to: Place): Place {
  const bow: Place = [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - 70];
  if (!crossesHerFace(from, bow) && !crossesHerFace(bow, to)) return bow;
  return to[1] > FACE.bottom && from[0] > FACE.right ? OVER_THE_TABLE : OVER_HER_HEAD;
}

function crossesHerFace([fromX, fromY]: Place, [toX, toY]: Place): boolean {
  return Array.from({ length: STEPS + 1 }, (_, step) => step / STEPS).some((part) =>
    isOnHerFace(fromX + (toX - fromX) * part, fromY + (toY - fromY) * part),
  );
}

export const isOnHerFace = (x: number, y: number): boolean =>
  x > FACE.left && x < FACE.right && y > FACE.top && y < FACE.bottom;
