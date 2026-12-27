/**
 * What a deed opens does not come at once: Watt hangs up a few things after every run, and the others have to wait.
 * So nobody is buried under new things after a good run, and the next one brings something new as well.
 */
import type { DeedId } from './deeds.ts';
import { openedBy, type Profile, type Range } from './profile.ts';

/** The one thing that has come for a deed. */
export interface Delivery extends Range {
  deed: DeedId;
}

/** The first runs fill the shop quickly. Later there is a little less every time, so that it lasts. */
const FIRST_RUNS = 3;
export const mostAfterRun = (nth: number): number => (nth <= FIRST_RUNS ? 3 : 2);

/** Deeds that are done but have not brought anything yet, the oldest one first. */
const waitingDeeds = ({ deeds, arrived }: Profile): DeedId[] =>
  deeds.filter((deed) => !arrived.includes(deed));

/** What comes when the nth run of this player is over, counted from 1. */
export const deliveriesAfterRun = (profile: Profile, nth: number): Delivery[] =>
  waitingDeeds(profile)
    .slice(0, mostAfterRun(nth))
    .map((deed) => ({ deed, ...openedBy(deed) }));

/** So many things are still to come for what is already done. */
export const countWaiting = (profile: Profile): number => waitingDeeds(profile).length;
