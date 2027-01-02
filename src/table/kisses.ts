/** What her kiss does to a lamp on your string, for the paper of that lamp. */
import { COUNTER } from '../content/counter.ts';
import { TABLE } from '../content/table.ts';
import { tr } from '../engine/i18n.ts';
import type { T } from '../engine/i18n.ts';
import { answersOf } from '../rules/flares.ts';
import { canWorkTwice } from '../rules/kisses.ts';
import type { LampId } from '../rules/lamps.ts';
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
  if (isUnderGlass) return tr(whatTheGlassDoes(run, socket));
  const works = howOftenItWorks(run, socket);
  return isLit(run, 'fuse') ? works : `${works} ${tr(TABLE.kissCosts)}`;
}

/** So many times more a pair counts for each time the lamp works. */
const COUNTS_MORE: Partial<Record<LampId, { text: T; times: number }>> = {
  toast: { text: TABLE.kissedToast, times: 2 },
  cuckoo: { text: TABLE.kissedCuckoo, times: 1 },
};

function howOftenItWorks(run: Run, socket: number): string {
  const often = answersOf(run, socket);
  const counted = COUNTS_MORE[run.sockets[socket]!.id];
  if (counted) return tr(counted.text, { n: 1 + counted.times * often });
  return tr(often > 2 ? TABLE.kissedThrice : TABLE.kissedTwice);
}

/** A heart bulb on your string makes every kiss count three times, but not for itself. */
export function whatTheGlassDoes(run: Run, socket: number): T {
  if (!canWorkTwice(run.sockets[socket]!.id)) return COUNTER.underGlassAsBefore;
  return answersOf(run, socket) > 2 ? COUNTER.underGlassThrice : COUNTER.underGlass;
}

/** The same before you pay for it. */
export function whatTheGlassWouldDo(run: Run, socket: number): T {
  const richer = structuredClone(run);
  richer.sockets[socket]!.underGlass = true;
  return whatTheGlassDoes(richer, socket);
}

const canBeGiven = (run: Run, socket: number): boolean =>
  choices(run).some((choice) => choice.do === 'give' && choice.socket === socket);
