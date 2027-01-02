import { describe, expect, it } from 'vitest';
import { possibleRules } from '../../src/rules/houserules.ts';
import type { Run } from '../../src/rules/model.ts';
import { dustWith, limitWith, NIGHTS, ROUNDS } from '../../src/rules/night.ts';
import { newRun } from '../../src/rules/run.ts';
import { HARDEST_TARIFF, TARIFFS, termsOf, type Terms } from '../../src/rules/tariffs.ts';
import { layCards, shine, tableWith, take } from './table.ts';

const tariffs = Array.from({ length: HARDEST_TARIFF }, (_, nth) => nth + 1);
const textOf = (tariff: number): string => TARIFFS[tariff - 1].en;

/** The first tariff on which these words stand, and the one before it. */
function around(words: string): { before: number; from: number } {
  const from = tariffs.find((tariff) => textOf(tariff).includes(words))!;
  return { before: from - 1, from };
}

/** On the table of a run with this tariff. */
const onTheTable = (tariff: number): Run => Object.assign(tableWith([]), { tariff });

/** In the shop after this night, counted from 0. */
function inTheShopAfter(night: number, tariff: number): Run {
  const run = Object.assign(tableWith(['moon']), { tariff, night, limit: 1 });
  shine(run, 1);
  return run;
}

describe('every tariff', () => {
  it('changes one thing and keeps what the ones before it brought', () => {
    for (const tariff of tariffs.slice(1)) {
      const [before, now] = [termsOf(tariff - 1), termsOf(tariff)];
      const changed = (Object.keys(now) as (keyof Terms)[]).filter((term) => now[term] !== before[term]);
      expect(changed, textOf(tariff)).toHaveLength(1);
    }
  });

  it('always leaves enough house rules to choose from', () => {
    for (const tariff of tariffs) {
      const run = newRun(1, { tariff });
      for (let night = 0; night < NIGHTS; night++)
        expect(possibleRules(run, night).length, `tariff ${tariff}, night ${night}`).toBeGreaterThanOrEqual(
          4,
        );
    }
  });
});

describe('what a tariff says', () => {
  it('every night that you win pays 1 dust less', () => {
    const { before, from } = around('Every night that you win pays 1 dust less');
    for (const night of [0, 4])
      expect(inTheShopAfter(night, from).dust).toBe(inTheShopAfter(night, before).dust - 1);
  });

  it('every night has two house rules, and together they pay only as much as the milder one', () => {
    const { before, from } = around(
      'Two house rules every night. Together they pay only as much as the milder one',
    );
    const rulesInTheNights = (tariff: number): number[] => [
      newRun(1, { tariff }).tonight.length,
      ...[1, 2, 3, 6].map((night) => inTheShopAfter(night - 1, tariff).shop!.notes[0].length),
    ];
    expect(rulesInTheNights(before)).toEqual([0, 0, 1, 1, 1]);
    expect(rulesInTheNights(from)).toEqual([2, 2, 2, 2, 2]);
    const shop = inTheShopAfter(3, from);
    expect(dustWith(shop, ['fullMoon', 'hurry'])).toBe(dustWith(shop, ['fullMoon']));
    expect(dustWith(shop, ['fullMoon'])).toBeGreaterThan(0);
    expect(dustWith(shop, ['openBook', 'hurry'])).toBe(0);
  });

  it('if she stays awake, she takes two lamps home', () => {
    const { before, from } = around('she takes two lamps home');
    const lampsLeft = (tariff: number): number => {
      const run = Object.assign(tableWith(['moon', 'cat', 'ghost']), { tariff, round: ROUNDS - 1 });
      shine(run, 1);
      return run.sockets.filter(Boolean).length;
    };
    expect([lampsLeft(before), lampsLeft(from)]).toEqual([2, 1]);
  });

  it('the first card of a round is no longer free', () => {
    const { before, from } = around('is no longer free');
    const isFree = (tariff: number): boolean => newRun(1, { tariff }).table.free;
    expect([isFree(before), isFree(from)]).toEqual([true, false]);
  });

  it('she can take a quarter more light, every night', () => {
    const { before, from } = around('She can take a quarter more light');
    const limitAfter = (night: number, tariff: number): number =>
      limitWith(Object.assign(tableWith([]), { tariff, night }), []);
    for (let night = 0; night < NIGHTS; night++)
      expect(limitAfter(night, from)).toBe(limitAfter(night, before) * 1.25);
  });

  it('when she asks, only one part of her points at a word', () => {
    const { before, from } = around('only one part of her points at a word');
    const pointing = (tariff: number): number => {
      const run = onTheTable(tariff);
      layCards(run, 'cat', 'cake', 'blackout');
      take(run, 'cat');
      take(run, 'blackout');
      return run.table.wordClaims.length;
    };
    expect([pointing(before), pointing(from)]).toEqual([2, 1]);
  });

  it('every night is one round shorter, also with a string that has more', () => {
    const { before, from } = around('one round shorter');
    const rounds = (tariff: number, start?: 'shortCord'): number => newRun(1, { tariff, start }).rounds;
    expect([rounds(before), rounds(from)]).toEqual([ROUNDS, ROUNDS - 1]);
    expect([rounds(before, 'shortCord'), rounds(from, 'shortCord')]).toEqual([5, 4]);
  });
});
