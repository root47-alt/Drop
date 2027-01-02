import { describe, expect, it } from 'vitest';
import { isOnTag, stripFor, tagPlace, turnsOf, type FanCard } from '../../src/scenes/fanshape.ts';

const STEP = 0.205;
const WIDEST = 1.34;
const plain: FanCard = { tags: 0, open: false, chosen: false };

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
    const open: FanCard = { tags: 2, open: true, chosen: true };
    const fan = turns(Array.from({ length: 8 }, () => open));
    expect(fan.at(-1)! - fan[0]).toBeCloseTo(WIDEST);
  });

  it('turns every card further than the one before', () => {
    const cards = [1, 0, 2, 0, 0, 1, 0, 0].map((tags, nth) => ({ tags, open: nth === 4, chosen: nth === 2 }));
    for (const strip of strips(cards)) expect(strip).toBeGreaterThan(0.07);
  });

  it('hangs two tags beside each other and the third below them', () => {
    const [first, second, third] = [0, 1, 2].map((nth) => tagPlace(nth, 3));
    expect(second.x).toBeGreaterThan(first.x + 60);
    expect(third.x).toBe(first.x);
    expect(third.y).toBeGreaterThan(first.y + 60);
  });
});

describe('a click on a tag', () => {
  const TAG = { w: 120, h: 200 };

  it('means the card on which it hangs, down to the foot of the tag', () => {
    const { x, y, size } = tagPlace(0, 1);
    const foot = y + (TAG.h * size) / 2;
    expect(isOnTag({ x, y: foot - 1 }, TAG, [0, 1])).toBe(true);
    expect(isOnTag({ x, y: foot + 1 }, TAG, [0, 1])).toBe(false);
    expect(isOnTag({ x: x + TAG.w, y }, TAG, [0, 1])).toBe(false);
  });

  it('still means it when the card has come up, and the tag with it', () => {
    const { x, y, size } = tagPlace(0, 1);
    const foot = y + (TAG.h * size) / 2;
    expect(isOnTag({ x, y: foot + 30 }, TAG, [0, 1], 60)).toBe(true);
  });

  it('tells two tags side by side apart', () => {
    const left = tagPlace(0, 2);
    expect(isOnTag(left, TAG, [0, 2])).toBe(true);
    expect(isOnTag(left, TAG, [1, 2])).toBe(false);
  });
});
