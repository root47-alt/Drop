/** The first moment after something new has come up at Watt's counter. */
import { describe, expect, it } from 'vitest';
import { A_LOOK_MS, Patience } from '../../src/table/shop/patience.ts';

/** Presses at these moments, in milliseconds after something new has come up. Which of them count? */
function pressesThatCount(...moments: number[]): number[] {
  const dir = { now: 100 };
  const patience = new Patience({ dir });
  patience.begin();
  return moments.filter((ms) => {
    dir.now = 100 + ms / 1000;
    return !patience.isTooSoon();
  });
}

describe('a press at the counter', () => {
  it('counts once there was time for a look', () => {
    expect(pressesThatCount(A_LOOK_MS + 1)).toEqual([A_LOOK_MS + 1]);
    expect(pressesThatCount(100)).toEqual([]);
  });

  it('does not count as long as somebody hammers on the key', () => {
    expect(pressesThatCount(50, 200, 350, 500, 650, 800)).toEqual([]);
  });

  it('counts again after the first pause, also for quick hands', () => {
    expect(pressesThatCount(50, 200, 600)).toEqual([600]);
    expect(pressesThatCount(350, 700, 1050)).toEqual([700, 1050]);
  });
});
