/** How many nights of a run she has slept through. */
import { lastNightOf } from '../../rules/books.ts';
import type { Run } from '../../rules/model.ts';

/** The last one counts as well if her head was full: whoever gives up at Watt's counter has won the night before. */
export const nightsWonIn = (run: Run): number =>
  run.phase === 'won' || run.head >= run.limit ? lastNightOf(run) : lastNightOf(run) - 1;
