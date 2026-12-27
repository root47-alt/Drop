/** Nearly done: how close a run is to every deed that is still open. So there is always something to aim at. */
import { DEED_IDS, deedKind, type DeedId } from './deeds.ts';
import { ENDING_IDS, type EndingId } from './endings.ts';
import type { Run } from './model.ts';
import type { Profile } from './profile.ts';

export interface Nearly {
  deed: DeedId;
  have: number;
  need: number;
}

/** Less than half of it is not close. */
const CLOSE = 0.5;

/** Every deed that this player has not done yet, the closest one first. */
export function openDeeds(profile: Profile, run: Run): Nearly[] {
  const open = DEED_IDS.filter((deed) => !profile.deeds.includes(deed)).map((deed): Nearly => {
    const { count, goal } = deedKind(deed);
    return { deed, have: count(run, profile), need: goal };
  });
  return open.sort((a, b) => shareOf(b) - shareOf(a));
}

const shareOf = ({ have, need }: Nearly): number => have / need;

export const isClose = (deed: Nearly): boolean => shareOf(deed) >= CLOSE;

/** What to aim at in the next run. Null for somebody who has done everything. */
export const nearestDeed = (profile: Profile, run: Run): Nearly | null => openDeeds(profile, run)[0] ?? null;

/** Nobody sits down to lose, and nobody can make her knock. */
const NO_AIM: readonly EndingId[] = ['goodnight', 'window', 'sleep', 'stairs', 'lightsout', 'knock'];

/** A last picture that this player has not seen and can play for. */
export const nextPicture = ({ endings }: Profile): EndingId | null =>
  ENDING_IDS.find((id) => !endings.includes(id) && !NO_AIM.includes(id)) ?? null;
