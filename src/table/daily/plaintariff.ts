/** What a tariff means together with everything that came before it. Whoever plays the run of the day may never have seen it. */
import { TARIFFS_TOGETHER } from '../../content/daily.ts';
import type { T } from '../../engine/i18n.ts';
import { TARIFFS } from '../../rules/tariffs.ts';

const [NORMAL_WEEK, HOUSE_RULES, , QUARTER_MORE, , , , HALF_MORE] = TARIFFS;
const { twoHouseRules, noFreeCard, onePart, oneRoundLess } = TARIFFS_TOGETHER;

/** At most three lines for every tariff: about her, about the house, and about you. The normal week stands first. */
export const IN_PLAIN_WORDS: readonly (readonly T[])[] = [
  [NORMAL_WEEK],
  [HOUSE_RULES],
  [HOUSE_RULES, noFreeCard],
  [QUARTER_MORE, HOUSE_RULES, noFreeCard],
  [QUARTER_MORE, HOUSE_RULES, onePart],
  [QUARTER_MORE, twoHouseRules, onePart],
  [QUARTER_MORE, twoHouseRules, oneRoundLess],
  [HALF_MORE, twoHouseRules, oneRoundLess],
];
