/** What her kiss does to a lamp on your string, for the paper of that lamp. */
import { TABLE } from '../content/table.ts';
import { tr } from '../engine/i18n.ts';
import { answersOf } from '../rules/flares.ts';
import type { Run } from '../rules/model.ts';
import { isLit, workingLamp } from '../rules/sockets.ts';

/** Empty for a lamp without a kiss, or one that does nothing tonight. With a glass fuse on the string, no lamp goes out. */
export function kissOn(run: Run, socket: number): string {
  if (!run.table.kissed.includes(socket) || !workingLamp(run, socket)) return '';
  const works = tr(answersOf(run, socket) > 2 ? TABLE.kissedThrice : TABLE.kissedTwice);
  return isLit(run, 'fuse') ? works : `${works} ${tr(TABLE.kissCosts)}`;
}
