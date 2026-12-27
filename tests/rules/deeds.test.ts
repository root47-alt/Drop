import { describe, expect, it } from 'vitest';
import { hearMumble } from '../../src/rules/books.ts';
import { DEED_IDS, deedKind, isDone, progressOf, type DeedId } from '../../src/rules/deeds.ts';
import type { Run } from '../../src/rules/model.ts';
import { newProfile } from '../../src/rules/profile.ts';
import { newRun, play } from '../../src/rules/run.ts';
import { emptyShop } from '../../src/rules/shop.ts';
import { flip, layCards, loseRound, tableWith } from './table.ts';

/** How the goals are written in the texts. */
const IN_WORDS: Record<number, RegExp> = {
  1: /./,
  2: /twice/,
  3: /three/,
  4: /four/,
  5: /five/,
  7: /seven/,
  8: /eight/,
  10: /\bten\b/,
  15: /fifteen/,
  20: /twenty/,
  30: /thirty/,
  3000: /3,000 W/,
  15_000: /15,000 W/,
  100_000: /100,000 W/,
};

/** Everything that somebody has done who plays for the first time. */
const doneIn = (run: Run): DeedId[] => DEED_IDS.filter((id) => isDone(id, run, newProfile()));

describe('deeds', () => {
  it('none is done when the first run begins', () => {
    expect(doneIn(newRun(1))).toEqual([]);
  });

  it('say in their text how far they go', () => {
    for (const id of DEED_IDS) {
      const { text, goal } = deedKind(id);
      expect(text.en, id).toMatch(id === 'fourColours' ? /red.*rose.*mint.*violet/ : IN_WORDS[goal]);
      expect(text.es.length, id).toBeGreaterThan(5);
    }
  });

  it('pay for the most painful moment: a big charge for the Blackout', () => {
    const run = tableWith([]);
    run.table.meter = { volts: 300, amps: 11 };
    loseRound(run);
    expect(run.stats.biggestLoss).toBe(3300);
    expect(doneIn(run)).toContain('bigLoss');
  });

  it('count a night that was won after three lost charges', () => {
    const run = tableWith([]);
    for (let nth = 0; nth < 3; nth++) loseRound(run);
    expect(run.stats.comebackNights).toBe(0);
    run.table.meter = { volts: run.limit, amps: 1 };
    run.table.pairs = 2;
    flip(run);
    expect(run.stats.comebackNights).toBe(1);
  });

  it('want few lights only from the fourth night on', () => {
    for (const [night, nights] of [
      [2, 0],
      [3, 1],
    ]) {
      const run = tableWith(['gold']);
      run.night = night;
      layCards(run, 'key', 'spool');
      run.table.meter = { volts: run.limit, amps: 1 };
      run.table.pairs = 2;
      flip(run);
      expect(run.stats.darkNights, `night ${night + 1}`).toBe(nights);
    }
  });

  it('want stickers that you have put there yourself', () => {
    const run = newRun(1, { start: 'album' });
    expect(run.pictures.filter(({ sticker }) => sticker)).toHaveLength(6);
    expect(progressOf('stickers', run, newProfile())).toBe(0);
    run.phase = 'shop';
    for (const picture of [3, 4, 3]) {
      run.shop = { ...emptyShop(), sticker: 'star' };
      run.dust = 9;
      play(run, { do: 'buy sticker', picture });
    }
    expect(progressOf('stickers', run, newProfile())).toBe(2);
  });

  it('some count over all runs, the nights and the things she says one by one', () => {
    let profile = { ...newProfile(), nightsWon: 3 };
    for (let nth = 0; nth < 15; nth++) profile = hearMumble(profile, `sentence ${nth}`) as typeof profile;
    expect(progressOf('sleepTalk', null, profile)).toBe(15);
    expect(progressOf('eightNights', null, profile)).toBe(3);
  });

  it('that belong to one run stand at nothing between two runs', () => {
    const run = tableWith([]);
    run.stats.mostDust = 12;
    expect(progressOf('rich', run, newProfile())).toBe(12);
    expect(progressOf('rich', null, newProfile())).toBe(0);
  });
});
