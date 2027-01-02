/** What stands in the braces of "How it works" (src/content/howto.ts). The comic talks about your own run and about tonight. */
import { FIRST_CARD, LAMPS_SHE_TAKES } from '../../content/howto.ts';
import type { T } from '../../engine/i18n.ts';
import { isTonight } from '../../rules/houserules.ts';
import type { Run } from '../../rules/model.ts';
import { bribePrice } from '../../rules/round.ts';
import { termsOf } from '../../rules/tariffs.ts';

interface Gaps {
  /** Dust for one more hint tonight. */
  bribe: number;
  /** What she takes home when she stays awake. */
  lamps: T;
  firstCard: T;
}

const FIRST_NIGHT: Pick<Run, 'night' | 'paidTonight'> = { night: 0, paidTonight: 0 };

/** Whoever has not begun a run yet reads about the normal week. */
export function gapsFor(run: Run | null): Gaps {
  const { lampsSheTakes, firstCardIsFree } = termsOf(run?.tariff ?? 1);
  const isColdNight = !!run && run.phase !== 'shop' && isTonight(run, 'coldStart');
  return {
    bribe: bribePrice(run ?? FIRST_NIGHT),
    lamps: LAMPS_SHE_TAKES[lampsSheTakes],
    firstCard: firstCardIsFree && !isColdNight ? FIRST_CARD.free : FIRST_CARD.notFree,
  };
}
