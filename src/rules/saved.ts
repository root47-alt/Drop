/** Runs that come out of a save file. The game may have grown since they were saved. */
import { LAMP_IDS } from './lamps.ts';
import type { Run } from './model.ts';
import { newRun } from './run.ts';
import { TRICK_IDS } from './tricks.ts';

/** The saved run, if it can still be played. An older one may lack things that the rules count on by now. */
export function playable(saved: Run | null | undefined): Run | null {
  if (!saved) return null;
  const today = newRun(0);
  const isWhole = hasEverythingOf(today, saved) && hasEverythingOf(today.stats, saved.stats);
  return isWhole && knowsItsThings(saved) ? saved : null;
}

const hasEverythingOf = (today: object, saved: object): boolean =>
  Object.keys(today).every((key) => key in saved);

/** Lamps and tricks may have left the game since. */
function knowsItsThings({ sockets, tricks }: Run): boolean {
  const knowsTheLamps = sockets.every((lamp) => !lamp || LAMP_IDS.includes(lamp.id));
  return knowsTheLamps && tricks.every((id) => TRICK_IDS.includes(id));
}
