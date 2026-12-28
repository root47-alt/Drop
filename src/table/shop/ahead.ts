/** A look ahead. A copy of the run goes on, the run itself stays at the counter. */
import type { Run } from '../../rules/model.ts';
import { nightAfterTheShop } from '../../rules/night.ts';
import { play } from '../../rules/run.ts';

/** Counted from one: the night that is on. While you stand at the counter that is the next one, because the last one is over. */
export const nightOf = (run: Run): number => (run.phase === 'shop' ? nightAfterTheShop(run) : run.night) + 1;

/** The next night as it begins, if you leave with this note. */
export function tomorrowWith(run: Run, note = run.shop!.chosenNote): Run {
  const later = structuredClone(run);
  play(later, { do: 'choose note', note });
  play(later, { do: 'next night' });
  return later;
}
