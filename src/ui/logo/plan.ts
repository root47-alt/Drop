/** Where everything of the logo is, in units of the drawing. */
import type { P2 } from '../../art/places.ts';

/** Everything else is arranged around the bulb: its middle and its radius. */
export const BULB = { x: 716, y: 340, r: 98 };

/** Size of the drawing and where the bulb hangs in it, for everything that is attached to the logo. */
export const LOGO = {
  w: 1360,
  h: 600,
  bulb: [BULB.x, BULB.y, BULB.r] as [x: number, y: number, radius: number],
  /** The cord comes out from behind the wing here. */
  cord: [1172, 316] as P2,
};

/** The right wing is 1 and the left one is -1. */
export type Side = 1 | -1;

/** Points of a wing are written down for the right one, counted from the bulb. The left one is its mirror image, a little longer. */
export const onSide =
  (side: Side) =>
  ([x, y]: readonly number[]): P2 =>
    side > 0 ? [BULB.x + x, y] : [BULB.x - x * 1.1, y + 5];
