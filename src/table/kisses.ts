/** What her kiss does to a lamp on your string, for the paper of that lamp. */
import { COUNTER } from '../content/counter.ts';
import { TABLE } from '../content/table.ts';
import { tr } from '../engine/i18n.ts';
import { answersOf } from '../rules/flares.ts';
import type { Run } from '../rules/model.ts';
import { choices } from '../rules/run.ts';
import { isKissed, isLit, workingLamp } from '../rules/sockets.ts';

/**
 * Empty for a lamp without a kiss, or one that does nothing tonight. Under glass, or with a glass fuse on the string, no
 * lamp goes out. While you hold the Blackout only one thing about it matters: she would take it.
 */
export function kissOn(run: Run, socket: number): string {
  if (!isKissed(run, socket) || !workingLamp(run, socket)) return '';
  if (run.phase === 'word' && canBeGiven(run, socket)) return tr(TABLE.canBeGiven);
  const isUnderGlass = !!run.sockets[socket]?.underGlass;
  const worksThrice = answersOf(run, socket) > 2;
  if (isUnderGlass && !worksThrice) return tr(COUNTER.underGlass);
  const works = tr(worksThrice ? TABLE.kissedThrice : TABLE.kissedTwice);
  return isUnderGlass || isLit(run, 'fuse') ? works : `${works} ${tr(TABLE.kissCosts)}`;
}

const canBeGiven = (run: Run, socket: number): boolean =>
  choices(run).some((choice) => choice.do === 'give' && choice.socket === socket);
