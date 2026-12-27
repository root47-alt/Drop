/** Nearly done: how close a run is to every deed that is still open. So there is always something to aim at. */
import { DEED_IDS, deedKind, type DeedId } from './deeds.ts';
import type { Run } from './model.ts';
import type { Profile } from './profile.ts';

export interface Nearly {
  deed: DeedId;
  have: number;
  need: number;
}

/** Less than half of it is not nearly. */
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

export function nearestDeed(profile: Profile, run: Run): Nearly | null {
  const [nearest] = openDeeds(profile, run);
  return nearest && shareOf(nearest) >= CLOSE ? nearest : null;
}
