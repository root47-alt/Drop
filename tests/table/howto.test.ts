/** "How it works" makes promises. They must stay true when the rules change their numbers. */
import { describe, expect, it } from 'vitest';
import { HOW_IT_WORKS } from '../../src/content/howto.ts';
import type { T } from '../../src/engine/i18n.ts';
import { HOUSE_RULES } from '../../src/rules/houserules.ts';
import { dustOfAFlop } from '../../src/rules/night.ts';
import { HARDEST_TARIFF, termsOf } from '../../src/rules/tariffs.ts';
import { tableWith } from '../rules/table.ts';

const { round, week } = HOW_IT_WORKS;
const saysInBoth = ({ en, es }: T, english: string, spanish: string): void => {
  expect(en).toContain(english);
  expect(es).toContain(spanish);
};

describe('what "How it works" promises', () => {
  it('the first card is free, but not on a cold night and not on the hardest tariff', () => {
    const { small } = round.panels.blackout;
    const { name } = HOUSE_RULES.coldStart;
    saysInBoth(small, name.en, name.es);
    saysInBoth(small, 'hardest tariff', 'tarifa más difícil');
    for (let tariff = 1; tariff <= HARDEST_TARIFF; tariff++)
      expect(termsOf(tariff).firstCardIsFree, `tariff ${tariff}`).toBe(tariff < HARDEST_TARIFF);
  });

  it('a round that you do not need pays 1 dust, and twice her limit pays better', () => {
    saysInBoth(week.panels.dust.words, 'pays 1 dust. Twice', 'paga 1 de polvo. El doble');
    const run = tableWith([]);
    const inTheLastRound = { ...run, round: run.rounds };
    const oneRoundEarlier = { ...run, round: run.rounds - 1 };
    expect(dustOfAFlop(oneRoundEarlier, 1) - dustOfAFlop(inTheLastRound, 1)).toBe(1);
    expect(dustOfAFlop(inTheLastRound, 1.9)).toBe(dustOfAFlop(inTheLastRound, 1));
    expect(dustOfAFlop(inTheLastRound, 2)).toBeGreaterThan(dustOfAFlop(inTheLastRound, 1));
  });
});
