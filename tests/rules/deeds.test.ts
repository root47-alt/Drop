import { describe, expect, it } from 'vitest';
import { hearMumble } from '../../src/rules/books.ts';
import { DEED_IDS, deedKind, isDone, progressOf, type DeedId } from '../../src/rules/deeds.ts';
import type { Run } from '../../src/rules/model.ts';
import { newProfile } from '../../src/rules/profile.ts';
import { newRun, play } from '../../src/rules/run.ts';
import { callItANight, finishRound, LIMITS } from '../../src/rules/night.ts';
import { emptyShop } from '../../src/rules/shop.ts';
import { flip, layCards, loseRound, tableWith, take } from './table.ts';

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
    expect(progressOf('nights', null, profile)).toBe(3);
  });

  it('that belong to one run stand at nothing between two runs', () => {
    const run = tableWith([]);
    run.stats.mostDust = 12;
    expect(progressOf('rich', run, newProfile())).toBe(12);
    expect(progressOf('rich', null, newProfile())).toBe(0);
  });
});

describe('every deed counts what it says', () => {
  const tell = () => {};
  const progress = (id: DeedId, run: Run): number => progressOf(id, run, newProfile());
  /** Wins this night with so many times over what she can take. */
  const winNight = (run: Run, overload = 1): void => finishRound({ run, tell }, run.limit * overload);

  it('nights: the one you have reached, won in the first round or in the last one', () => {
    const run = tableWith([]);
    expect([progress('halfway', run), progress('lastNight', run)]).toEqual([3, 3]);
    winNight(run);
    play(run, { do: 'next night' });
    expect([progress('halfway', run), progress('lastNight', run)]).toEqual([4, 4]);
    expect([progress('firstRound', run), progress('lastRound', run)]).toEqual([1, 0]);
    run.round = run.rounds - 1;
    winNight(run);
    expect([progress('firstRound', run), progress('lastRound', run)]).toEqual([1, 1]);
  });

  it('light: for one round, and against what she can take', () => {
    const run = tableWith([]);
    run.limit = 1000;
    finishRound({ run, tell }, 400);
    winNight(run, 8);
    expect([progress('bigCharge', run), progress('hugeCharge', run)]).toEqual([8000, 8000]);
    expect([progress('overload', run), progress('hugeOverload', run)]).toEqual([8, 8]);
  });

  it('a lost round: its watts count, also if gloves save half of them', () => {
    const run = tableWith(['ghost', 'warm']);
    run.table.meter = { volts: 300, amps: 10 };
    run.table.magic.safe = true;
    run.table.kissed = [0, 1];
    loseRound(run);
    expect([progress('bigLoss', run), progress('unlucky', run), progress('kissedOut', run)]).toEqual([
      3000, 1, 2,
    ]);
  });

  it('a lost round counts with the last word of every lamp, like the number at the switch', () => {
    const run = tableWith(['candle']);
    run.table.meter = { volts: 100, amps: 10 };
    loseRound(run);
    expect(progress('bigLoss', run)).toBe(3000);
  });

  it('jackpots, and a night without a caught lie', () => {
    const run = tableWith([]);
    layCards(run, 'cat', 'blackout');
    take(run, 'cat');
    expect([progress('jackpots', run), progress('manyJackpots', run)]).toEqual([1, 1]);
    winNight(run);
    expect(progress('blind', run)).toBe(1);
  });

  it('lies: of her mouth, in a row, and of all four parts in one round', () => {
    const run = tableWith([]);
    layCards(run, 'cat', 'cake', 'spool', 'blackout');
    take(run, 'cat', 'mouth', 'eyes');
    expect([progress('mouth', run), progress('row', run), progress('confession', run)]).toEqual([1, 2, 0]);
    take(run, 'cake', 'wings', 'antennae');
    expect([progress('mouth', run), progress('row', run), progress('confession', run)]).toEqual([1, 4, 1]);
    winNight(run);
    expect(progress('blind', run)).toBe(0);
  });

  it('Blackouts, also free ones, and those that she takes back', () => {
    const run = tableWith([]);
    layCards(run, 'cat', 'cake', 'spool', 'blackout');
    run.table.free = true;
    take(run, 'blackout');
    take(run, 'blackout');
    play(run, { do: 'say', word: run.table.rightWord });
    expect([progress('blackouts', run), progress('returned', run), progress('manyReturned', run)]).toEqual([
      2, 1, 1,
    ]);
  });

  it('presents and tricks', () => {
    const run = tableWith(['moon']);
    run.table.kissed = [0];
    run.tricks = ['plugs'];
    play(run, { do: 'trick', trick: 'plugs' });
    play(run, { do: 'give', socket: 0 });
    expect([progress('tricks', run), progress('present', run)]).toEqual([1, 1]);
  });

  it('dust as soon as it is in the jar, and dust that a note has paid', () => {
    const run = tableWith([]);
    winNight(run);
    run.shop!.notes = [[], ['earsShut']];
    run.dust = 20;
    expect(progress('rich', run)).toBe(20);
    play(run, { do: 'choose note', note: 1 });
    play(run, { do: 'next night' });
    expect(progress('dared', run)).toBe(1);
  });

  it('a lamp in every socket, and one lit in every color', () => {
    const run = tableWith(['red', 'rose', 'mint', null]);
    run.sockets.length = 4;
    winNight(run);
    run.shop!.lamps = ['disco'];
    run.dust = 20;
    expect([progress('fullString', run), progress('fourColours', run)]).toEqual([0, 3]);
    play(run, { do: 'buy lamp', offer: 0, socket: 3 });
    expect([progress('fullString', run), progress('fourColours', run)]).toEqual([1, 4]);
    run.sockets[0]!.dark = true;
    expect(progress('fourColours', run)).toBe(3);
  });

  it('a night that was lost by less than a tenth', () => {
    for (const [share, isClose] of [
      [0.85, 0],
      [0.95, 1],
    ]) {
      const run = tableWith([]);
      run.head = share * run.limit;
      callItANight({ run, tell });
      expect(progress('closeCall', run), `${share}`).toBe(isClose);
    }
  });

  it('a won run, and how hard it was', () => {
    const run = tableWith([]);
    Object.assign(run, { night: LIMITS.length - 1, tariff: 4 });
    expect([progress('win', run), progress('hardTariff', run)]).toEqual([0, 0]);
    winNight(run);
    expect([progress('win', run), progress('hardTariff', run)]).toEqual([1, 4]);
  });

  it('things that somebody has met, over all runs', () => {
    const profile = newProfile();
    profile.lamps.owned = ['moon', 'disco'];
    profile.stickers.owned = ['star'];
    profile.tricks.owned = ['photo', 'sugar', 'cord'];
    profile.houseRules = ['bow'];
    profile.nightsWon = 12;
    const all: DeedId[] = ['lampKinds', 'collector', 'stickerKinds', 'trickKinds', 'ruleKinds', 'manyNights'];
    expect(all.map((id) => progressOf(id, null, profile))).toEqual([2, 2, 1, 3, 1, 12]);
  });
});
