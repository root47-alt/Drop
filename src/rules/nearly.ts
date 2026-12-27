/** Nearly done: how close a run is to the deeds that are still open. So there is always something to aim at. */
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

/** They come to whoever has bad luck. Nobody sits down to lose, so the game never names them as an aim. */
const BAD_LUCK: readonly DeedId[] = ['unlucky', 'kissedOut', 'bigLoss', 'closeCall'];

/** Every open deed that one can play for, the closest one first. */
export function deedsToAimAt(profile: Profile, run: Run): Nearly[] {
  const open = DEED_IDS.filter((deed) => !profile.deeds.includes(deed) && !BAD_LUCK.includes(deed));
  const near = open.map((deed): Nearly => {
    const { count, goal } = deedKind(deed);
    return { deed, have: count(run, profile), need: goal };
  });
  return near.filter(isMissing).sort((a, b) => shareOf(b) - shareOf(a));
}

/** What is done is no aim any more, even if the books are only written after your next choice. */
const isMissing = ({ have, need }: Nearly): boolean => have < need;

const shareOf = ({ have, need }: Nearly): number => have / need;

export const isClose = (deed: Nearly): boolean => shareOf(deed) >= CLOSE;

/** What to aim at in the next run. Null for somebody who has nothing left to play for. */
export const nearestDeed = (profile: Profile, run: Run): Nearly | null =>
  deedsToAimAt(profile, run)[0] ?? null;

/** Nobody sits down to lose, and nobody can make her knock. */
const NO_AIM: readonly EndingId[] = ['goodnight', 'window', 'sleep', 'stairs', 'lightsout', 'knock'];

/** A last picture that this player has not seen and can play for. */
export const nextPicture = ({ endings }: Profile): EndingId | null =>
  ENDING_IDS.find((id) => !endings.includes(id) && !NO_AIM.includes(id)) ?? null;
