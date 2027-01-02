import { describe, expect, it } from 'vitest';
import {
  BOW,
  isOnBow,
  isOnTag,
  stripFor,
  tagPlace,
  turnsOf,
  type FanCard,
} from '../../src/scenes/fanshape.ts';

const STEP = 0.205;
const WIDEST = 1.34;
const plain: FanCard = { tags: 0, open: false, bow: false, chosen: false };

const turns = (cards: readonly FanCard[]): number[] => turnsOf(cards.map(stripFor), STEP, WIDEST);
const strips = (cards: readonly FanCard[]): number[] =>
  turns(cards)
    .slice(1)
    .map((turn, before) => turn - turns(cards)[before]);

describe('the fan in her hands', () => {
  it('holds one card upright', () => {
    expect(turns([plain])).toHaveLength(1);
    expect(turns([plain])[0]).toBeCloseTo(0);
  });

  it('opens the same way to both sides and never wider than her hands can', () => {
    for (let cards = 2; cards <= 9; cards++) {
      const fan = turns(Array.from({ length: cards }, () => plain));
      expect(fan[0]).toBeCloseTo(-fan.at(-1)!);
      expect(fan.at(-1)! - fan[0]).toBeLessThanOrEqual(WIDEST + 1e-9);
    }
  });

  it('opens wider for the last two or three cards, because these are the hardest choices', () => {
    const strip = (cards: number): number => strips(Array.from({ length: cards }, () => plain))[0];
    expect(strip(2)).toBeGreaterThan(2 * STEP);
    expect(strip(3)).toBeGreaterThan(STEP);
    expect(strip(3)).toBeLessThan(strip(2));
    expect(strip(6)).toBeCloseTo(STEP);
  });

  it('gives a card with a tag more room than a plain one, and most to a card with two', () => {
    const [none, one, two] = strips([
      plain,
      { ...plain, tags: 1 },
      { ...plain, tags: 2 },
      plain,
      plain,
      plain,
    ]);
    expect(one).toBeGreaterThan(none);
    expect(two).toBeGreaterThan(one);
  });

  it('keeps its width if everything in it wants to be seen', () => {
    const open: FanCard = { tags: 2, open: true, bow: false, chosen: true };
    const fan = turns(Array.from({ length: 8 }, () => open));
    expect(fan.at(-1)! - fan[0]).toBeCloseTo(WIDEST);
  });

  it('turns every card further than the one before', () => {
    const cards = [1, 0, 2, 0, 0, 1, 0, 0].map((tags, nth) => ({
      tags,
      open: nth === 4,
      bow: nth === 1,
      chosen: nth === 2,
    }));
    for (const strip of strips(cards)) expect(strip).toBeGreaterThan(0.065);
  });

  it('hangs two tags beside each other and the third below them', () => {
    const [first, second, third] = [0, 1, 2].map((nth) => tagPlace(nth, 3, false));
    expect(second.x).toBeGreaterThan(first.x + 60);
    expect(third.x).toBe(first.x);
    expect(third.y).toBeGreaterThan(first.y + 60);
  });
});

describe('a click on a tag', () => {
  const TAG = { w: 120, h: 200 };

  it('means the card on which it hangs, down to the foot of the tag', () => {
    const here = tagPlace(0, 1, false);
    const { x, y } = here;
    const foot = y + (TAG.h * here.size) / 2;
    expect(isOnTag({ x, y: foot - 1 }, TAG, here)).toBe(true);
    expect(isOnTag({ x, y: foot + 1 }, TAG, here)).toBe(false);
    expect(isOnTag({ x: x + TAG.w, y }, TAG, here)).toBe(false);
  });

  it('still means it when the card has come up, and the tag with it', () => {
    const here = tagPlace(0, 1, false);
    const foot = here.y + (TAG.h * here.size) / 2;
    expect(isOnTag({ x: here.x, y: foot + 30 }, TAG, here, 60)).toBe(true);
  });

  it('tells two tags side by side apart', () => {
    const [left, right] = [0, 1].map((nth) => tagPlace(nth, 2, false));
    expect(isOnTag(left, TAG, left)).toBe(true);
    expect(isOnTag(left, TAG, right)).toBe(false);
  });
});

describe('her bow', () => {
  it('gets as much room as a tag, so that it lies on one card and not between two', () => {
    const [none, tied] = strips([plain, { ...plain, bow: true }, plain, plain, plain, plain, plain]);
    expect(tied).toBeGreaterThan(none);
    expect(stripFor({ ...plain, bow: true })).toBe(stripFor({ ...plain, tags: 1 }));
  });

  it('pushes the tags down, and a click on it means its card', () => {
    expect(tagPlace(0, 1, true).y).toBeGreaterThan(tagPlace(0, 1, false).y);
    expect(isOnBow({ x: BOW.x + 20, y: BOW.y - 20 })).toBe(true);
    expect(isOnBow({ x: BOW.x + 60, y: BOW.y })).toBe(false);
  });
});
