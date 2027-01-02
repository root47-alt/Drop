/** What her kiss does to a lamp on your string, for the paper of that lamp. */
import { COUNTER } from '../content/counter.ts';
import { TABLE } from '../content/table.ts';
import { tr } from '../engine/i18n.ts';
import type { T } from '../engine/i18n.ts';
import { answersOf } from '../rules/flares.ts';
import { canWorkTwice } from '../rules/kisses.ts';
import type { Run } from '../rules/model.ts';
import { choices } from '../rules/run.ts';
import { isKissed, isLit, workingLamp } from '../rules/sockets.ts';

/**
 * Empty for a lamp without a kiss, or one that does nothing tonight. Under glass, or with a safety bulb on the string, no
 * lamp goes out. While you hold the Blackout only one thing about it matters: she would take it.
 */
export function kissOn(run: Run, socket: number): string {
  if (!isKissed(run, socket) || !workingLamp(run, socket)) return '';
  if (run.phase === 'word' && canBeGiven(run, socket)) return tr(TABLE.canBeGiven);
  const isUnderGlass = !!run.sockets[socket]?.underGlass;
  const worksThrice = answersOf(run, socket) > 2;
  if (isUnderGlass) return tr(whatTheGlassDoes(run, socket));
  const works = tr(worksThrice ? TABLE.kissedThrice : TABLE.kissedTwice);
  return isLit(run, 'fuse') ? works : `${works} ${tr(TABLE.kissCosts)}`;
}

/** A heart bulb on your string makes every kiss count three times, but not for itself. */
export function whatTheGlassDoes(run: Run, socket: number): T {
  if (!canWorkTwice(run.sockets[socket]!.id)) return COUNTER.underGlassAsBefore;
  return answersOf(run, socket) > 2 ? COUNTER.underGlassThrice : COUNTER.underGlass;
}

const canBeGiven = (run: Run, socket: number): boolean =>
  choices(run).some((choice) => choice.do === 'give' && choice.socket === socket);
