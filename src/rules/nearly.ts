/** Nearly done: how close a run is to every deed that is still open. So there is always something to aim at. */
import { DEED_IDS, type DeedId } from './deeds.ts';
import type { Run } from './model.ts';
import { NIGHTS } from './night.ts';
import type { Profile } from './profile.ts';

export interface Nearly {
  deed: DeedId;
  have: number;
  need: number;
}

type Count = (run: Run) => [have: number, need: number];

/** Deeds that can be counted. The numbers are the ones in deeds.ts, and a test compares them. */
export const COUNTS: Partial<Record<DeedId, Count>> = {
  mouth: ({ stats }) => [stats.caught.mouth, 5],
  jackpots: ({ stats }) => [stats.jackpots, 2],
  blackouts: ({ stats }) => [stats.blackouts, 5],
  returned: ({ stats }) => [stats.returned, 3],
  rich: ({ stats }) => [stats.mostDust, 15],
  kissedOut: ({ stats }) => [stats.lampsOut, 3],
  overload: ({ stats }) => [Math.floor(stats.mostOverload), 5],
  stickers: ({ pictures }) => [pictures.filter(({ sticker }) => sticker).length, 5],
  tricks: ({ stats }) => [stats.tricks, 5],
  unlucky: ({ stats }) => [stats.lostRounds, 5],
  thousand: ({ stats }) => [stats.bestWatts, 1000],
  tenTimes: ({ stats }) => [Math.floor(stats.mostOverload), 10],
  rules: ({ pastRules, tonight }) => [pastRules.length - tonight.length, 4],
  halfway: ({ night }) => [night + 1, 4],
  lastNight: ({ night }) => [night + 1, NIGHTS],
  win: ({ night }) => [Math.min(night, NIGHTS), NIGHTS],
};

/** Less than half of it is not nearly. */
const CLOSE = 0.5;

/** Every deed that this player has not done yet, the closest one first. What cannot be counted is done at one stroke. */
export function openDeeds(profile: Profile, run: Run): Nearly[] {
  const open = DEED_IDS.filter((deed) => !profile.deeds.includes(deed)).map((deed): Nearly => {
    const [have, need] = COUNTS[deed]?.(run) ?? [0, 1];
    return { deed, have, need };
  });
  return open.sort((a, b) => shareOf(b) - shareOf(a));
}

const shareOf = ({ have, need }: Nearly): number => have / need;

export function nearestDeed(profile: Profile, run: Run): Nearly | null {
  const [nearest] = openDeeds(profile, run);
  return nearest && shareOf(nearest) >= CLOSE ? nearest : null;
}
