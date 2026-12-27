import { apply, type Mat } from '../engine/gfx.ts';

/**
 * Her big hands above the table (`public/art/cards/{palm,inner,finger}.webp`): the fingers hang down, then come a lace
 * cuff and, at the top, the round end of a black sleeve. All places are in pixels of the picture.
 */
export interface BigHand {
  /** The size of the picture. */
  w: number;
  h: number;
  /** What the hand is placed by: the middle of its back, or the tip of the pointing finger. */
  middle: readonly [x: number, y: number];
  /** The middle of the painted sleeve, a little above the lace, and how wide the sleeve is there. */
  sleeve: readonly [x: number, y: number];
  sleeveWidth: number;
}

/** The open hand, from the back (`palm`) and from the inside (`inner`). */
export const OPEN_HAND: BigHand = {
  w: 518,
  h: 1064,
  middle: [272, 669],
  sleeve: [276, 112],
  sleeveWidth: 288,
};

/** The hand with one finger out (`finger`). */
export const POINTING_HAND: BigHand = {
  w: 330,
  h: 819,
  middle: [165, 819],
  sleeve: [160, 86],
  sleeveWidth: 222,
};

/** Where the painted sleeve of a hand ends on the stage. */
export interface SleeveEnd {
  x: number;
  y: number;
  width: number;
  /** The way from the hand to the arm, one pixel long. */
  back: [x: number, y: number];
}

/** The end of the sleeve when the picture of the hand is drawn with this matrix. */
export function sleeveEnd(mat: Mat, hand: BigHand): SleeveEnd {
  const [px, py] = hand.sleeve;
  const [x, y] = apply(mat, px, py);
  const [upX, upY] = apply(mat, px, py - 100);
  const [sideX, sideY] = apply(mat, px + 100, py);
  const long = Math.hypot(upX - x, upY - y) || 1;
  return {
    x,
    y,
    width: (hand.sleeveWidth * Math.hypot(sideX - x, sideY - y)) / 100,
    back: [(upX - x) / long, (upY - y) / long],
  };
}
