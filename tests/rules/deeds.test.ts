import { describe, expect, it } from 'vitest';
import { beginRun, hearMumble, keepBooks } from '../../src/rules/books.ts';
import { DEED_IDS, deedKind, deedsOf } from '../../src/rules/deeds.ts';
import { FIRST_PLAN, newProfile } from '../../src/rules/profile.ts';
import { newRun } from '../../src/rules/run.ts';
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

describe('deeds', () => {
  it('none is done when the first run begins', () => {
    expect(deedsOf(newRun(1), newProfile())).toEqual([]);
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
    expect(deedsOf(run, newProfile())).toContain('bigLoss');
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

  it('some count over all runs', () => {
    let profile = beginRun(newProfile(), FIRST_PLAN);
    for (let nth = 0; nth < 15; nth++) profile = hearMumble(profile, `sentence ${nth}`);
    expect(keepBooks(profile, newRun(1)).deeds).toEqual(['sleepTalk', 'eightNights']);
  });
});
