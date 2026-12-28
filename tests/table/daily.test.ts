import { describe, expect, it } from 'vitest';
import type { Run } from '../../src/rules/model.ts';
import type { Plan, Running } from '../../src/rules/profile.ts';
import { newRun } from '../../src/rules/run.ts';
import { HARDEST_TARIFF, termsOf } from '../../src/rules/tariffs.ts';
import { IN_PLAIN_WORDS } from '../../src/table/daily/plaintariff.ts';
import { isTheTryThatCounts, standingOf } from '../../src/table/daily/today.ts';

const TODAY = '2027-01-08';
const tariffs = Array.from({ length: HARDEST_TARIFF }, (_, nth) => nth + 1);

describe('a tariff in plain words', () => {
  const inPlainWords = (tariff: number): string => IN_PLAIN_WORDS[tariff - 1].map(({ en }) => en).join(' ');

  it('needs three lines at most, and always at least one', () => {
    expect(IN_PLAIN_WORDS).toHaveLength(HARDEST_TARIFF);
    for (const { length } of IN_PLAIN_WORDS) {
      expect(length).toBeGreaterThan(0);
      expect(length).toBeLessThanOrEqual(3);
    }
  });

  it('tells everything that the rules do', () => {
    for (const tariff of tariffs) {
      const words = inPlainWords(tariff);
      const terms = termsOf(tariff);
      const says = (what: RegExp, isTrue: boolean): void =>
        expect(what.test(words), `tariff ${tariff}: ${what}`).toBe(isTrue);
      says(/on the last night she can take a quarter more/i, terms.lastLimit === 1.25);
      says(/House rules from the very first night on/, terms.houseRulesFrom.one === 0);
      says(/two of them from the fourth/, terms.houseRulesFrom.two === 3);
      says(/no free card/i, !terms.firstCardIsFree);
      says(/only one part points at a word/i, terms.firstHints === 1);
      says(/one round less/i, terms.roundsLess === 1);
      says(/1 dust less/, terms.dustLess === 1);
      says(/two lamps/, terms.lampsSheTakes === 2);
    }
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
