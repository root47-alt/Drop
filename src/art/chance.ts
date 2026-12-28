/** Chance that repeats itself: the same numbers in, the same number out. So a crooked line stays the same crooked line however often it is drawn. */

/** Looks like a throw of a die between 0 and 1. */
export function scramble(x: number): number {
  const farAway = Math.sin(x) * 43758.5453;
  return farAway - Math.floor(farAway);
}

/** Between 0 and 1, and another one for every n. */
export const chance = (n: number): number => scramble(n * 127.1 + 311.7);

/** The same for every place `i` of a drawing. `seed` makes another drawing of it. */
export const dice = (i: number, seed: number): number => chance(i * 1.7 + seed * 13.13);

/** The same between -1 and 1. */
export const wob = (i: number, seed: number): number => dice(i, seed) * 2 - 1;

/** A slow wobble between -1 and 1: one soft bend for every whole step of x. */
export function drift(x: number, seed: number): number {
  const step = Math.floor(x);
  const part = x - step;
  const soft = part * part * (3 - 2 * part);
  return wob(step, seed) * (1 - soft) + wob(step + 1, seed) * soft;
}
