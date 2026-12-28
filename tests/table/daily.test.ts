import { describe, expect, it } from 'vitest';
import { TARIFFS_TOGETHER } from '../../src/content/daily.ts';
import type { T } from '../../src/engine/i18n.ts';
import type { Run } from '../../src/rules/model.ts';
import type { Plan, Running } from '../../src/rules/profile.ts';
import { newRun } from '../../src/rules/run.ts';
import {
  firstCardIsFree,
  fusesAtStart,
  HARDEST_TARIFF,
  houseRulesFrom,
  houseRulesOnLastNight,
  lampsSheTakes,
  limitFactor,
  TARIFFS,
} from '../../src/rules/tariffs.ts';
import { plainTariff } from '../../src/table/daily/plaintariff.ts';
import { isTheTryThatCounts, standingOf } from '../../src/table/daily/today.ts';

const TODAY = '2027-01-08';
const tariffs = Array.from({ length: HARDEST_TARIFF }, (_, nth) => nth + 1);

describe('a tariff in plain words', () => {
  const [normal, earlyRules, quarterMore, twoLamps, , , halfMore] = TARIFFS;
  const { twoRulesOnTheLast, noFreeCard, noFuse } = TARIFFS_TOGETHER;

  it('needs three lines at most, and always at least one', () => {
    for (const tariff of tariffs) {
      const { length } = plainTariff(tariff);
      expect(length, `tariff ${tariff}`).toBeGreaterThan(0);
      expect(length, `tariff ${tariff}`).toBeLessThanOrEqual(3);
    }
    expect(plainTariff(1)).toEqual([normal]);
  });

  it('tells what the rules do', () => {
    for (const tariff of tariffs) {
      const lines = plainTariff(tariff);
      const says = (...any: T[]): boolean => any.some((line) => lines.includes(line));
      const isTrue = (saying: boolean, rule: boolean): void => expect(saying, `tariff ${tariff}`).toBe(rule);
      isTrue(says(quarterMore), limitFactor(tariff) === 1.25);
      isTrue(says(halfMore), limitFactor(tariff) === 1.5);
      isTrue(says(earlyRules, twoRulesOnTheLast), houseRulesFrom(tariff) === 1);
      isTrue(says(twoRulesOnTheLast), houseRulesOnLastNight(tariff) === 2);
      isTrue(says(noFreeCard, noFuse), !firstCardIsFree(tariff));
      isTrue(says(noFuse), !fusesAtStart(tariff));
      if (fusesAtStart(tariff)) isTrue(says(twoLamps, noFreeCard), lampsSheTakes(tariff) === 2);
    }
  });

  it('has words for every limit that there is', () => {
    expect(new Set(tariffs.map(limitFactor))).toEqual(new Set([1, 1.25, 1.5]));
  });
});

describe('the run of the day', () => {
  const run = (change: Partial<Run> = {}): Run => ({
    ...newRun(7, { start: 'gossip', tariff: 5 }),
    ...change,
  });
  const afterACard = (): Run => {
    const played = run();
    return { ...played, stats: { ...played.stats, cards: 1 } };
  };
  const running = (day: string | undefined, change: Partial<Running> = {}): Running => ({
    plan: { start: 'gossip', tariff: 5, day } as Plan,
    isPractice: false,
    goals: [],
    done: [],
    firsts: [],
    fooled: { mouth: 0, eyes: 0, antennae: 0, wings: 0 },
    counted: false,
    ...change,
  });
  const result = { night: 4, watts: 900, won: false };

  it('is still on as long as it lies on the table', () => {
    const table = run();
    expect(standingOf(TODAY, table, { running: running(TODAY), days: {} })).toEqual({
      running: table,
      result: null,
    });
  });

  it('is not the run that is on the table if that one belongs to another day, or to no day', () => {
    for (const day of [undefined, '2027-01-07'])
      expect(standingOf(TODAY, run(), { running: running(day), days: {} }).running).toBeNull();
  });

  it('is over when it is won or lost, also while the bill still waits', () => {
    for (const phase of ['won', 'lost'] as const) {
      const books = { running: running(TODAY), days: { [TODAY]: result } };
      expect(standingOf(TODAY, run({ phase }), books)).toEqual({ running: null, result });
    }
  });

  it('counts from the first card on, once', () => {
    const books = (table: Run | null, notes: Running | null) => ({ table, profile: { running: notes } });
    expect(isTheTryThatCounts(books(afterACard(), running(TODAY)))).toBe(true);
    expect(isTheTryThatCounts(books(run(), running(TODAY)))).toBe(false);
    expect(isTheTryThatCounts(books(afterACard(), running(TODAY, { isPractice: true })))).toBe(false);
    expect(isTheTryThatCounts(books(afterACard(), running(TODAY, { counted: true })))).toBe(false);
    expect(isTheTryThatCounts(books(afterACard(), running(undefined)))).toBe(false);
    expect(isTheTryThatCounts(books(null, null))).toBe(false);
  });
});
