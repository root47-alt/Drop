/** What a tariff means together with everything that came before it. Whoever plays the run of the day may never have seen it. */
import { TARIFFS_TOGETHER } from '../../content/daily.ts';
import type { T } from '../../engine/i18n.ts';
import { TARIFFS } from '../../rules/tariffs.ts';

const [NORMAL_WEEK, HOUSE_RULES, LESS_DUST, QUARTER_MORE] = TARIFFS;
const { twoHouseRules, lessEveryNight, noFreeCard, onePart } = TARIFFS_TOGETHER;

/** At most three lines for every tariff: about her, about the house, and about you. The normal week stands first. */
export const IN_PLAIN_WORDS: readonly (readonly T[])[] = [
  [NORMAL_WEEK],
  [HOUSE_RULES],
  [HOUSE_RULES, LESS_DUST],
  [QUARTER_MORE, HOUSE_RULES, LESS_DUST],
  [QUARTER_MORE, twoHouseRules, LESS_DUST],
  [QUARTER_MORE, twoHouseRules, lessEveryNight],
  [onePart, twoHouseRules, lessEveryNight],
  [onePart, twoHouseRules, noFreeCard],
];
