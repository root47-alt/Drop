/** A look ahead. A copy of the run goes on, the run itself stays at the counter. */
import type { Run } from '../../rules/model.ts';
import { play } from '../../rules/run.ts';

/** The next night as it begins, if you leave with this note. */
export function tomorrowWith(run: Run, note = run.shop!.chosenNote): Run {
  const later = structuredClone(run);
  play(later, { do: 'choose note', note });
  play(later, { do: 'next night' });
  return later;
}
