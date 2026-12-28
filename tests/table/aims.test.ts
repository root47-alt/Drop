import { describe, expect, it } from 'vitest';
import type { NextGoal } from '../../src/rules/books.ts';
import type { DeedId } from '../../src/rules/deeds.ts';
import { rewardOf } from '../../src/rules/goals.ts';
import { aimsOf } from '../../src/table/frame/aims.ts';

const goal = (deed: DeedId, have: number, need: number, isNew = false): NextGoal => ({
  ...rewardOf(deed),
  have,
  need,
  isNew,
});
const deeds = (...args: Parameters<typeof aimsOf>): DeedId[] => aimsOf(...args).map(({ deed }) => deed);

describe('what the page after a run tells you to try next', () => {
  it('begins with the goal that this run came closest to, and says how close', () => {
    const nearly = goal('jackpots', 2, 3);
    const aims = aimsOf({ nearly, goals: [goal('mouth', 1, 5), goal('jackpots', 0, 3)] });
    expect(aims[0]).toMatchObject({ deed: 'jackpots', have: 2, remark: 'close' });
    expect(aims.map(({ deed }) => deed)).toEqual(['jackpots', 'mouth']);
  });

  it('does not call half of the way close, and says when the next run begins at the start again', () => {
    const remarkOf = (nearly: NextGoal) => aimsOf({ nearly, goals: [] })[0].remark;
    expect(remarkOf(goal('row', 6, 10))).toBe('thisRun');
    expect(remarkOf(goal('row', 7, 10))).toBe('close');
    expect(remarkOf(goal('collector', 30, 55))).toBeNull();
  });

  it('goes on with the new ones, then with those that are the furthest on', () => {
    const goals = [goal('mouth', 0, 5), goal('sleepTalk', 9, 15), goal('collector', 0, 30, true)];
    expect(deeds({ nearly: null, goals })).toEqual(['collector', 'sleepTalk', 'mouth']);
  });

  it('keeps the order of the list where nothing has begun, and never tells more than three', () => {
    const goals = [goal('mouth', 0, 5), goal('halfway', 0, 4), goal('jackpots', 0, 3), goal('present', 0, 1)];
    expect(deeds({ nearly: null, goals })).toEqual(['mouth', 'halfway', 'jackpots']);
  });

  it('has nothing to say when everything is done', () => {
    expect(aimsOf({ nearly: null, goals: [] })).toEqual([]);
  });
});
