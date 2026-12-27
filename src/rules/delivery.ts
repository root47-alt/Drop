/**
 * What a deed opens does not come at once: Watt hangs up a few things after every run, and the others have to wait.
 * So nobody is buried under twenty new things after a good run, and the next one brings something new as well.
 */
import type { DeedId } from './deeds.ts';
import { openedBy, type Profile, type Range } from './profile.ts';

/** What has come for one deed. */
export interface Delivery extends Range {
  deed: DeedId;
}

/** So many things come after a run. No deed opens more than that. */
export const MOST_AT_ONCE = 3;

/** What comes next: for the oldest deed first, and then whatever still fits. */
export function nextDeliveries(profile: Profile): Delivery[] {
  const deliveries: Delivery[] = [];
  let room = MOST_AT_ONCE;
  for (const deed of waitingDeeds(profile)) {
    const things = openedBy(deed);
    if (countThings(things) > room) continue;
    room -= countThings(things);
    deliveries.push({ deed, ...things });
  }
  return deliveries;
}

/** So many things are still to come for what is already done. */
export const countWaiting = (profile: Profile): number =>
  waitingDeeds(profile).reduce((sum, deed) => sum + countThings(openedBy(deed)), 0);

/** Deeds that are done but have not brought anything yet, the oldest one first. */
const waitingDeeds = ({ deeds, arrived }: Profile): DeedId[] =>
  deeds.filter((deed) => !arrived.includes(deed));

export const countThings = ({ lamps, tricks, strings }: Range): number =>
  lamps.length + tricks.length + strings.length;
