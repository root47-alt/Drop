/**
 * How cards lie in a hand: they turn round one point below the fingers, and each one covers the right side of the one before.
 * What one sees of a card is the strip that the next card leaves free. All angles are radians.
 */
import { clamp } from '../engine/ease.ts';

/** What the hand has to know about a card to give it enough room. */
export interface FanCard {
  /** So many tags hang on it. */
  readonly tags: number;
  /** It lies open: one wants to see what it is. */
  readonly open: boolean;
  /** You look at it. */
  readonly chosen: boolean;
}

/** So wide is a strip on which everything can be read. */
const STRIP = { oneTag: 0.29, moreTags: 0.49, open: 0.24, chosen: 0.07 } as const;
/** Cards on which nothing hangs can lie closer together, but never closer than this. */
const NARROWEST = 0.1;

/** The strip that a card needs, or 0 if it takes what is left. */
export function stripFor({ tags, open, chosen }: FanCard): number {
  const forTags = tags > 1 ? STRIP.moreTags : tags === 1 ? STRIP.oneTag : 0;
  const needed = Math.max(forTags, open ? STRIP.open : 0);
  return chosen ? Math.max(needed, STRIP.open) + STRIP.chosen : needed;
}

/**
 * How far every card is turned, from left to right and the same to both sides.
 * `needs` are the strips from `stripFor`; the other cards share the rest, and get `step` at most.
 * From the first to the last card the hand opens as far as `widest`. Nothing covers the last card, so it needs no strip.
 */
export function turnsOf(needs: readonly number[], step: number, widest: number): number[] {
  const covered = needs.slice(0, -1);
  const plain = covered.filter((need) => need === 0).length;
  const share = clamp((widest - sum(covered)) / Math.max(1, plain), NARROWEST, step);
  const strips = covered.map((need) => need || share);
  const squeeze = Math.min(1, widest / Math.max(widest, sum(strips)));
  let turn = (-sum(strips) * squeeze) / 2;
  return needs.map((_, card) => {
    const here = turn;
    turn += (strips[card] ?? 0) * squeeze;
    return here;
  });
}

const sum = (numbers: readonly number[]): number => numbers.reduce((all, one) => all + one, 0);

/** Where a tag hangs: its middle, seen from the upper left corner of the card, and its size. */
export interface TagPlace {
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

/** One tag alone is large. Several are smaller and hang side by side, a third one below them. */
export function tagPlace(nth: number, all: number): TagPlace {
  if (all < 2) return { x: 48, y: 71, size: 0.6 };
  const isRight = nth % 2;
  const row = Math.floor(nth / 2);
  return { x: 43 + 73 * isRight, y: 60 + 4 * isRight + 92 * row, size: 0.5 };
}
