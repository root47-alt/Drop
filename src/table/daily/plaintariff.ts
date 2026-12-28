/** What a tariff means together with everything that came before it. Whoever plays the run of the day may never have seen it. */
import { TARIFFS_TOGETHER } from '../../content/daily.ts';
import type { T } from '../../engine/i18n.ts';
import { TARIFFS } from '../../rules/tariffs.ts';

const [NORMAL_WEEK, HOUSE_RULES, ONE_ROUND_LESS, , QUARTER_MORE] = TARIFFS;
const { lessEveryNight, lessWonOrLost, noFreeCard, onePart } = TARIFFS_TOGETHER;

/** At most three lines for every tariff: about her, about the house, and about you. The normal week stands first. */
export const IN_PLAIN_WORDS: readonly (readonly T[])[] = [
  [NORMAL_WEEK],
  [HOUSE_RULES],
  [HOUSE_RULES, ONE_ROUND_LESS],
  [HOUSE_RULES, lessEveryNight],
  [QUARTER_MORE, HOUSE_RULES, lessEveryNight],
  [QUARTER_MORE, HOUSE_RULES, lessWonOrLost],
  [onePart, HOUSE_RULES, lessWonOrLost],
  [onePart, HOUSE_RULES, noFreeCard],
];
