import { describe, expect, it } from 'vitest';
import { dailyOf, dayOf, daysInARow } from '../../src/rules/daily.ts';
import { STRING_IDS } from '../../src/rules/strings.ts';

/** This many days from the first of January 2027 on. */
const daysFrom = (count: number): string[] =>
  Array.from({ length: count }, (_, day) => new Date(Date.UTC(2027, 0, 1 + day)).toISOString().slice(0, 10));

describe('the run of the day', () => {
  it('is the same for everybody on the same date', () => {
    expect(dailyOf('2026-12-27')).toEqual(dailyOf('2026-12-27'));
    expect(dailyOf('2026-12-27').seed).not.toBe(dailyOf('2026-12-28').seed);
  });

  it('takes the date from the clock on the wall', () => {
    expect(dayOf(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
  });

  it('brings every string once a week', () => {
    const week = daysFrom(30).slice(2, 9);
    expect(new Set(week.map((day) => dailyOf(day).start))).toEqual(new Set(STRING_IDS));
  });

  it('is gentle on Mondays, and hardest under a full moon', () => {
    expect(dailyOf('2027-01-04').tariff).toBe(1);
    const year = daysFrom(365).map(dailyOf);
    const moons = year.filter(({ fullMoon }) => fullMoon);
    expect([12, 13]).toContain(moons.length);
    expect(moons.every(({ tariff }) => tariff === 8)).toBe(true);
    expect(year.filter(({ tariff }) => tariff === 8)).toHaveLength(moons.length);
  });

  it('counts days in a row, and today may still be to come', () => {
    const played = { '2027-01-01': 1, '2027-01-02': 1, '2027-01-04': 1, '2027-01-05': 1 };
    expect(daysInARow(played, '2027-01-05')).toBe(2);
    expect(daysInARow(played, '2027-01-06')).toBe(2);
    expect(daysInARow(played, '2027-01-07')).toBe(0);
    expect(daysInARow({}, '2027-01-07')).toBe(0);
  });
});
