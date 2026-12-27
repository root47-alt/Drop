/**
 * Chance (sfc32). The state is four plain numbers and part of the run,
 * so the same seed and the same moves always give the same run.
 */
export type RandomState = [number, number, number, number];

export function randomFrom(seed: number): RandomState {
  let mixed = seed >>> 0;
  const scramble = (): number => {
    mixed = (mixed + 0x9e3779b9) >>> 0;
    let t = mixed ^ (mixed >>> 16);
    t = Math.imul(t, 0x21f0aaad);
    t ^= t >>> 15;
    t = Math.imul(t, 0x735a2d97);
    return (t ^ (t >>> 15)) >>> 0;
  };
  const state: RandomState = [scramble(), scramble(), scramble(), 1];
  for (let warmUp = 0; warmUp < 12; warmUp++) roll(state);
  return state;
}

/** A number from 0 up to, but not including, 1. */
export function roll(state: RandomState): number {
  const sum = (((state[0] + state[1]) | 0) + state[3]) | 0;
  state[3] = (state[3] + 1) | 0;
  state[0] = state[1] ^ (state[1] >>> 9);
  state[1] = (state[2] + (state[2] << 3)) | 0;
  state[2] = (state[2] << 21) | (state[2] >>> 11);
  state[2] = (state[2] + sum) | 0;
  return (sum >>> 0) / 4294967296;
}

/** A whole number from 0 up to, but not including, `below`. */
export const rollBelow = (state: RandomState, below: number): number => Math.floor(roll(state) * below);

export const pickOne = <T>(state: RandomState, from: readonly T[]): T => from[rollBelow(state, from.length)];

/** Shuffles the list itself and returns it. */
export function shuffle<T>(state: RandomState, list: T[]): T[] {
  for (let last = list.length - 1; last > 0; last--) {
    const other = rollBelow(state, last + 1);
    [list[last], list[other]] = [list[other], list[last]];
  }
  return list;
}

/** `count` different ones, in random order. */
export const pickSome = <T>(state: RandomState, from: readonly T[], count: number): T[] =>
  shuffle(state, [...from]).slice(0, count);
