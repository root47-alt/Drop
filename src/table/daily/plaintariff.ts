/** What a tariff means together with everything that came before it. Whoever plays the run of the day may never have seen it. */
import { TARIFFS_TOGETHER } from '../../content/daily.ts';
import type { T } from '../../engine/i18n.ts';
import {
  firstCardIsFree,
  fusesAtStart,
  houseRulesFrom,
  houseRulesOnLastNight,
  lampsSheTakes,
  limitFactor,
  TARIFFS,
} from '../../rules/tariffs.ts';

const [NORMAL, EARLY_RULES, QUARTER_MORE, TWO_LAMPS, , , HALF_MORE] = TARIFFS;

/** At most three lines: about her, about the house, and about you. */
export function plainTariff(tariff: number): T[] {
  const lines = [aboutHer(tariff), aboutTheHouse(tariff), aboutYou(tariff)].filter((line) => line !== null);
  return lines.length ? lines : [NORMAL];
}

function aboutHer(tariff: number): T | null {
  const factor = limitFactor(tariff);
  if (factor === 1) return null;
  return factor > 1.25 ? HALF_MORE : QUARTER_MORE;
}

function aboutTheHouse(tariff: number): T | null {
  if (houseRulesFrom(tariff) > 1) return null;
  return houseRulesOnLastNight(tariff) > 1 ? TARIFFS_TOGETHER.twoRulesOnTheLast : EARLY_RULES;
}

function aboutYou(tariff: number): T | null {
  if (!fusesAtStart(tariff)) return TARIFFS_TOGETHER.noFuse;
  if (!firstCardIsFree(tariff)) return TARIFFS_TOGETHER.noFreeCard;
  return lampsSheTakes(tariff) > 1 ? TWO_LAMPS : null;
}
