/** "How it works" makes promises. They must stay true when the rules change their numbers. */
import { describe, expect, it } from 'vitest';
import { FIRST_CARD, HOW_IT_WORKS } from '../../src/content/howto.ts';
import type { T } from '../../src/engine/i18n.ts';
import { dustOfAFlop } from '../../src/rules/night.ts';
import { HARDEST_TARIFF, termsOf } from '../../src/rules/tariffs.ts';
import { gapsFor } from '../../src/table/pause/gaps.ts';
import { tableWith } from '../rules/table.ts';

const { week } = HOW_IT_WORKS;
const saysInBoth = ({ en, es }: T, english: string, spanish: string): void => {
  expect(en).toContain(english);
  expect(es).toContain(spanish);
};

describe('what "How it works" promises', () => {
  it('the first card is free, but not on a cold night and not on the hardest tariff', () => {
    const run = tableWith([]);
    expect(gapsFor(null).firstCard).toBe(FIRST_CARD.free);
    expect(gapsFor(run).firstCard).toBe(FIRST_CARD.free);
    expect(gapsFor({ ...run, tonight: ['coldStart'] }).firstCard).toBe(FIRST_CARD.notFree);
    expect(termsOf(HARDEST_TARIFF).firstCardIsFree).toBe(false);
    expect(gapsFor({ ...run, tariff: HARDEST_TARIFF }).firstCard).toBe(FIRST_CARD.notFree);
  });

  it("a cold night is over as soon as you stand at Watt's counter", () => {
    const inTheShop = { ...tableWith([]), tonight: ['coldStart' as const], phase: 'shop' as const };
    expect(gapsFor(inTheShop).firstCard).toBe(FIRST_CARD.free);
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
