/** What this player has reached so far, written on the curtain below the deeds. */
import { COLLECTION } from '../../content/frame.ts';
import { CAN_BE_WON } from '../../edition.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { dayOf, daysInARow } from '../../rules/daily.ts';
import type { Profile } from '../../rules/profile.ts';
import { amount, watts } from '../numbers.ts';

export const records = (g: Game): HTMLElement =>
  h(
    'div.co-records',
    null,
    ...recordsOf(g.data.profile).map(([name, value]) =>
      h('span', null, g.tr(name), ' ', h('b', null, value)),
    ),
  );

function recordsOf(profile: Profile): [name: T, value: string][] {
  const { runs, wins, bestNight, bestWatts, longestStreak, days } = profile;
  const ofEveryRun: [name: T, value: string][] = [
    [COLLECTION.runs, amount(runs)],
    [COLLECTION.bestNight, amount(bestNight)],
    [COLLECTION.bestWatts, watts(bestWatts)],
  ];
  if (!CAN_BE_WON) return ofEveryRun;
  return [
    ...ofEveryRun,
    [COLLECTION.wins, amount(wins)],
    [COLLECTION.streak, amount(longestStreak)],
    [COLLECTION.daysInARow, amount(daysInARow(days, dayOf(new Date())))],
  ];
}
