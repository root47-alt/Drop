/**
 * How cards lie in a hand: they turn round one point below the fingers, and each one covers the right side of the one before.
 * What one sees of a card is the strip that the next card leaves free. All angles are radians.
 */
import { clamp } from '../engine/ease.ts';

/** The point round which her cards turn: just below them, where her hands are. From there it is `radius` to the middle of a card. */
export const FAN = { y: 950, radius: 250, size: 0.85, step: 0.205, angle: 1.34 } as const;
/** So far down a card is out of the picture, even one that stood highest. */
export const BELOW_THE_PICTURE = 700;

/** What the hand has to know about a card to give it enough room. */
export interface FanCard {
  /** So many tags hang on it. */
  readonly tags: number;
  /** It lies open, so its picture stands on the strip once more, as if it were one more tag. */
  readonly open: boolean;
  /** Her bow is tied to it. */
  readonly bow: boolean;
  /** You look at it. */
  readonly chosen: boolean;
}

/** So wide is a strip on which everything can be read. */
const STRIP = { one: 0.29, more: 0.49, chosen: 0.24 } as const;
/** The card you look at has a little more of it. */
const EXTRA = 0.07;
/** Cards on which nothing hangs can lie closer together, but never closer than this. */
const NARROWEST = 0.1;
/** With only a few cards left the hand opens so wide that two of them lie clearly side by side, and three nearly so. */
const LAST_FEW = 0.84;

/** The strip that a card needs, or 0 if it takes what is left. */
export function stripFor({ tags, open, bow, chosen }: FanCard): number {
  const things = tags + (open ? 1 : 0);
  const needed = things > 1 ? STRIP.more : things === 1 || bow ? STRIP.one : 0;
  return chosen ? Math.max(needed, STRIP.chosen) + EXTRA : needed;
}

/**
 * How far every card is turned, from left to right and the same to both sides.
 * `needs` are the strips from `stripFor`, and nothing gets less than that; the other cards share the rest, and get `step` at most, or more if they are few.
 * From the first to the last card the hand opens as far as `widest`. Nothing covers the last card, so it needs no strip.
 */
export function turnsOf(needs: readonly number[], step: number, widest: number): number[] {
  const covered = needs.slice(0, -1);
  const plain = covered.filter((need) => need === 0).length;
  const most = Math.max(step, LAST_FEW / needs.length);
  const share = clamp((widest - sum(covered)) / Math.max(1, plain), NARROWEST, most);
  const strips = covered.map((need) => Math.max(need, share));
  const squeeze = Math.min(1, widest / Math.max(widest, sum(strips)));
  let turn = (-sum(strips) * squeeze) / 2;
  return needs.map((_, card) => {
    const here = turn;
    turn += (strips[card] ?? 0) * squeeze;
    return here;
  });
}

/** How far a card comes out of the fan when you look at it. In the middle it is less, because her mouth is right above it. */
export function liftOf(turn: number): number {
  const outwards = Math.min(1, Math.abs(turn) / LIFT.outside);
  return LIFT.middle + (LIFT.side - LIFT.middle) * outwards;
}
const LIFT = { middle: 8, side: 26, outside: 0.45 } as const;

const sum = (numbers: readonly number[]): number => numbers.reduce((all, one) => all + one, 0);

/** Where a tag hangs: its middle, seen from the upper left corner of the card, and its size. */
export interface TagPlace {
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

/** Her bow sits on the upper edge of its card, over the middle of the strip. The tags hang lower for it. */
export const BOW = { x: 54, y: 3, reach: 36, needs: 19 } as const;

/** Where the tags of a card hang. */
export function tagPlace(nth: number, all: number, hasBow: boolean): TagPlace {
  const { x, y, size } = placeWithoutBow(nth, all);
  return { x, y: y + (hasBow ? BOW.needs : 0), size };
}

/**
 * One tag alone is large. Two are smaller and hang side by side. With a second row all of them have to stay above her fingers.
 * The left edge of the card stays free: a tag that covers it seems to hang on the card before as well.
 */
function placeWithoutBow(nth: number, all: number): TagPlace {
  if (all < 2) return { x: 54, y: 71, size: 0.6 };
  const isRight = nth % 2;
  const row = Math.floor(nth / 2);
  if (all === 2) return { x: 49 + 74 * isRight, y: 60 + 4 * isRight, size: 0.5 };
  return { x: 45 + 66 * isRight, y: 52 + 4 * isRight + 83 * row, size: 0.45 };
}

/** The same spot on a card, seen from its upper left corner. */
export interface SpotOnCard {
  readonly x: number;
  readonly y: number;
}

/**
 * Does this spot of a card lie on a tag that hangs there? A card that you look at has come out of the fan, and its tag
 * with it. The place where the tag was still counts (`below`), or the card would slip back in from under the mouse.
 */
export function isOnTag(
  spot: SpotOnCard,
  tag: { readonly w: number; readonly h: number },
  { x, y, size }: TagPlace,
  below = 0,
): boolean {
  const down = spot.y - y;
  const halfHeight = (tag.h * size) / 2;
  return Math.abs(spot.x - x) <= (tag.w * size) / 2 && down >= -halfHeight && down <= halfHeight + below;
}

/** The same for her bow. */
export const isOnBow = ({ x, y }: SpotOnCard): boolean => Math.hypot(x - BOW.x, y - BOW.y) <= BOW.reach;
