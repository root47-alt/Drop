/** What her kiss does to a lamp on your string, for the paper of that lamp. */
import { TABLE } from '../content/table.ts';
import { tr } from '../engine/i18n.ts';
import { answersOf } from '../rules/flares.ts';
import type { Run } from '../rules/model.ts';
import { isKissed, isLit, workingLamp } from '../rules/sockets.ts';

/** Empty for a lamp without a kiss, or one that does nothing tonight. Under glass, or with a glass fuse on the string, no lamp goes out. */
export function kissOn(run: Run, socket: number): string {
  if (!isKissed(run, socket) || !workingLamp(run, socket)) return '';
  const works = tr(answersOf(run, socket) > 2 ? TABLE.kissedThrice : TABLE.kissedTwice);
  const isSafe = !!run.sockets[socket]?.underGlass || isLit(run, 'fuse');
  return isSafe ? works : `${works} ${tr(TABLE.kissCosts)}`;
}
