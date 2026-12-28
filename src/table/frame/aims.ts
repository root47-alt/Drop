/** What stands on the paper "To do" after a run: not all six goals, only those that make you want to begin again. */
import type { News, NextGoal } from '../../rules/books.ts';
import { addsUp } from '../../rules/deeds.ts';
import type { Goal } from '../../rules/goals.ts';

/** A word above the count of a goal. `thisRun`: that far you were in the run that is over, the next one begins at the start again. */
export type Remark = 'close' | 'thisRun' | 'isNew';

export interface Aim extends Goal {
  remark: Remark | null;
}

/** More of them would be a page to read, and nobody is reading now. */
const MOST = 3;

/** From two thirds of the way on "So close" is true. */
const CLOSE = 2 / 3;

/** First the goal that was nearly done, then what has just moved up, then whatever is the furthest on. */
export function aimsOf({ nearly, goals }: Pick<News, 'nearly' | 'goals'>): Aim[] {
  const first: Aim[] = nearly ? [{ ...nearly, remark: howNear(nearly) }] : [];
  const others = goals
    .filter(({ deed }) => deed !== nearly?.deed)
    .sort(newOnesFirst)
    .map(({ isNew, ...goal }): Aim => ({ ...goal, remark: isNew ? 'isNew' : null }));
  return [...first, ...others].slice(0, MOST);
}

/** A count that goes on from run to run needs no word. */
function howNear(nearly: Goal): Remark | null {
  if (shareOf(nearly) >= CLOSE) return 'close';
  return addsUp(nearly.deed) ? null : 'thisRun';
}

/** Goals that are equally far on stay in their order: the easier ones stand first. */
function newOnesFirst(a: NextGoal, b: NextGoal): number {
  return Number(b.isNew) - Number(a.isNew) || shareOf(b) - shareOf(a);
}

const shareOf = ({ have, need }: Goal): number => have / need;
