import { describe, expect, it } from 'vitest';
import { Pace } from '../../src/table/pace.ts';

const times = (count: number, next: () => number): number[] => Array.from({ length: count }, next);

describe('the pace of one card', () => {
  it('lets every next answer and every next number come faster', () => {
    const pace = new Pace();
    pace.start();
    for (const row of [times(6, () => pace.nextAnswer()), times(4, () => pace.nextFlight())])
      for (const [nth, ms] of row.entries()) if (nth) expect(ms).toBeLessThan(row[nth - 1]);
  });

  it('never becomes so fast that nobody can follow', () => {
    const pace = new Pace();
    pace.start();
    expect(times(60, () => pace.nextAnswer()).at(-1)).toBeGreaterThan(40);
    expect(times(60, () => pace.nextFlight()).at(-1)).toBeGreaterThan(150);
  });

  it('is slow again with the next card', () => {
    const pace = new Pace();
    pace.start();
    const [first] = times(5, () => pace.nextFlight());
    pace.start();
    expect(pace.nextFlight()).toBe(first);
  });
});
