/** Chance that repeats itself: the same numbers in, the same number out. So a crooked line stays the same crooked line however often it is drawn. */

/** Looks like a throw of a die between 0 and 1. */
export function scramble(x: number): number {
  const farAway = Math.sin(x) * 43758.5453;
  return farAway - Math.floor(farAway);
}
