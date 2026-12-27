/** Nearly done: which deed a run came closest to. The next run has something to aim at. */
import { type DeedId } from './deeds.ts';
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
  win: ({ night }) => [Math.min(night, NIGHTS), NIGHTS],
};

/** Less than half of it is not nearly. */
const CLOSE = 0.5;

export function nearestDeed(profile: Profile, run: Run): Nearly | null {
  const open = (Object.entries(COUNTS) as [DeedId, Count][])
    .filter(([deed]) => !profile.deeds.includes(deed))
    .map(([deed, count]) => {
      const [have, need] = count(run);
      return { deed, have, need };
    })
    .filter(({ have, need }) => have / need >= CLOSE);
  open.sort((a, b) => b.have / b.need - a.have / a.need);
  return open[0] ?? null;
}
