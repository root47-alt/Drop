/** What stands on the paper "To do" after a run: not all six goals, only those that make you want to begin again. */
import type { News, NextGoal } from '../../rules/books.ts';

export interface Aim extends NextGoal {
  /** The run that is over came this close. The count is its own: in the next run it begins at the start again. */
  wasClose: boolean;
}

/** More of them would be a page to read, and nobody is reading now. */
const MOST = 3;

/** First the goal that was nearly done, then what has just moved up, then whatever is the furthest on. */
export function aimsOf({ nearly, goals }: Pick<News, 'nearly' | 'goals'>): Aim[] {
  const others = goals.filter(({ deed }) => deed !== nearly?.deed).sort(newOnesFirst);
  const aims = others.map((goal) => ({ ...goal, wasClose: false }));
  return [...(nearly ? [{ ...nearly, isNew: false, wasClose: true }] : []), ...aims].slice(0, MOST);
}

/** Goals that are equally far on stay in their order: the easier ones stand first. */
function newOnesFirst(a: NextGoal, b: NextGoal): number {
  return Number(b.isNew) - Number(a.isNew) || shareOf(b) - shareOf(a);
}

const shareOf = ({ have, need }: NextGoal): number => have / need;
