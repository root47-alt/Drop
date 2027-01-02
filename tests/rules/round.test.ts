import { describe, expect, it } from 'vitest';
import { blackoutsIn, willSayLess } from '../../src/rules/claims.ts';
import type { Choice, Event, Part, Run } from '../../src/rules/model.ts';
import { startNight } from '../../src/rules/night.ts';
import { afterSwitch, chanceOfMine, risks } from '../../src/rules/odds.ts';
import { randomFrom, rollBelow, type RandomState } from '../../src/rules/random.ts';
import { bribePrice, canFlipSwitch, dealRound } from '../../src/rules/round.ts';
import { choices, newRun, play } from '../../src/rules/run.ts';
import {
  flip,
  has,
  layCards,
  letPoint,
  listen,
  say,
  setSlips,
  tableWith,
  take,
  wattsIn,
  type CardName,
} from './table.ts';

/** Somebody who does anything that is allowed. */
function playWildly(seed: number, watch: (run: Run, choice: Choice) => void, moves = 400): Run {
  const run = newRun(seed);
  const dice: RandomState = randomFrom(seed + 1000);
  for (let move = 0; move < moves; move++) {
    const possible = choices(run).filter((choice) => choice.do !== 'call it a night');
    if (!possible.length || run.phase === 'won') break;
    const choice = possible[rollBelow(dice, possible.length)];
    watch(run, choice);
    play(run, choice);
  }
  return run;
}

describe('what she shows', () => {
  it('a truth points at a Blackout, a lie at a harmless card', () => {
    for (let seed = 1; seed <= 60; seed++) {
      playWildly(seed, ({ phase, table }) => {
        if (phase !== 'card') return;
        for (const { lie, card } of table.claims) expect(table.fan[card].picture === null).toBe(!lie);
      });
    }
  });

  it('with the Blackout in your hand a truth points at the wrong word, a lie at the right one', () => {
    for (let seed = 1; seed <= 60; seed++) {
      playWildly(seed, ({ phase, table }) => {
        if (phase !== 'word') return;
        for (const { lie, word } of table.wordClaims) expect(word === table.rightWord).toBe(lie);
      });
    }
  });

  it('on the first card of a run her mouth points, and in the very first run it lies', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const mouthOf = (run: Run) => run.table.claims.find(({ part }) => part === 'mouth');
      expect(mouthOf(newRun(seed))).toBeDefined();
      expect(mouthOf(newRun(seed, { gentle: true }))?.lie).toBe(true);
    }
  });

  it('no part ever has fewer than no slips, and a part without lies picks all of them up again', () => {
    for (let seed = 1; seed <= 60; seed++) {
      playWildly(seed, ({ table }) => {
        for (const { lies, truths } of Object.values(table.slips)) {
          expect(truths).toBeGreaterThanOrEqual(0);
          expect(lies).toBeGreaterThanOrEqual(0);
        }
      });
    }
    const run = tableWith([]);
    layCards(run, 'cat', 'cake', 'blackout');
    setSlips(run, { eyes: { lies: 1, truths: 1 } });
    take(run, 'cat', 'eyes');
    expect(run.table.slips.eyes).toEqual({ lies: 1, truths: 2 });
  });

  it('whoever counts the slips knows the odds: cards go wrong exactly as often as they say', () => {
    let expected = 0;
    let happened = 0;
    let cards = 0;
    for (let seed = 1; seed <= 1500; seed++) {
      playWildly(seed, (run, choice) => {
        if (choice.do !== 'take' || run.phase !== 'card') return;
        expected += risks(run)[choice.card];
        happened += blackoutsIn(run.table).includes(choice.card) ? 1 : 0;
        cards++;
      });
    }
    expect(cards).toBeGreaterThan(5000);
    expect(Math.abs(expected - happened) / cards).toBeLessThan(0.012);
  });

  it('the odds of the two words are right as well', () => {
    let expected = 0;
    let happened = 0;
    let words = 0;
    for (let seed = 1; seed <= 1500; seed++) {
      playWildly(seed, (run, choice) => {
        if (run.phase !== 'word' || choice.do !== 'say') return;
        expected += chanceOfMine(run);
        happened += run.table.rightWord === 'mine' ? 1 : 0;
        words++;
      });
    }
    expect(words).toBeGreaterThan(1000);
    expect(Math.abs(expected - happened) / words).toBeLessThan(0.03);
  });
});

describe('a round', () => {
  it('flipping the switch sends volts x amps to her head', () => {
    const run = tableWith([]);
    layCards(run, 'cat', 'cake', 'spool', 'blackout');
    take(run, 'cat', 'mouth', 'eyes');
    take(run, 'cake');
    expect(wattsIn(flip(run))).toBe(9 * (1 + 1 + 2));
    expect(run.head).toBe(36);
    expect(run.round).toBe(1);
  });

  it('the switch waits for the second pair, because the first card is free', () => {
    const run = tableWith([]);
    const canSwitch = (): boolean => choices(run).some((choice) => choice.do === 'switch');
    layCards(run, 'cat', 'cake', 'spool', 'blackout');
    take(run, 'cat');
    expect(canSwitch()).toBe(false);
    take(run, 'cake');
    expect(canSwitch()).toBe(true);
  });

  it('light and dust that wait at the switch are exactly what the switch will bring', () => {
    for (let seed = 1; seed <= 40; seed++) {
      playWildly(
        seed,
        (run, choice) => {
          if (choice.do !== 'switch' || run.tonight.length) return;
          const promised = afterSwitch(run);
          const copy = JSON.parse(JSON.stringify(run)) as Run;
          const events = listen((tell) => play(copy, choice, tell));
          const light = events.find((event) => event.type === 'to her head');
          const flop = events.find((event) => event.type === 'she flops');
          expect(promised.head).toBe(light?.after ?? run.head);
          expect(promised.dust).toBe(flop?.dust ?? 0);
        },
        120,
      );
    }
  });

  it('there is always a next goal: more light than she can take, and more dust for it', () => {
    const run = tableWith([]);
    run.limit = 10;
    layCards(run, 'cat', 'cake', 'spool', 'blackout');
    take(run, 'cat', 'mouth');
    take(run, 'cake');
    // 18 watts, three rounds left: 4 dust for the night and 3 for the rounds.
    expect(afterSwitch(run)).toEqual({
      watts: 18,
      head: 18,
      dust: 7,
      sentences: 1,
      next: { times: 2, dust: 8, sentences: 1 },
    });
    run.limit = 1000;
    expect(afterSwitch(run)).toEqual({ watts: 18, head: 18, dust: 0, sentences: 0, next: null });
  });

  it('one sees what the lamps would send even while the switch is still locked', () => {
    const run = tableWith(['candle', 'taped']);
    layCards(run, 'cat', 'cake', 'spool', 'blackout');
    take(run, 'cat', 'mouth');
    expect(canFlipSwitch(run)).toBe(false);
    expect(afterSwitch(run)).toMatchObject({ watts: 5 * 2 * 3 * 2, head: 0, next: null });
  });

  it('she never kisses the same lamp twice in a row', () => {
    const run = tableWith(['spot', 'disco', 'lipstick']);
    for (let round = 0; round < 60; round++) {
      const kissedBefore = run.table.kissed;
      dealRound({ run, tell: () => {} });
      expect(run.table.kissed).toHaveLength(1);
      expect(kissedBefore).not.toContain(run.table.kissed[0]);
    }
  });

  it('all pictures taken is a jackpot: twice the light', () => {
    const run = tableWith([]);
    layCards(run, 'cat', 'spool', 'blackout');
    take(run, 'cat', 'mouth');
    const events = take(run, 'spool');
    expect(has(events, 'jackpot')).toBe(true);
    expect(wattsIn(events)).toBe(6 * 2 * 2);
  });

  it('a jackpot doubles at the very end: what a lamp brings at the switch counts twice as well', () => {
    const run = tableWith(['lava']);
    layCards(run, 'cat', 'blackout');
    const events = take(run, 'cat');
    expect(wattsIn(events)).toBe(5 * (1 + 2) * 2);
    const order = events.map(({ type }) => type).filter((type) => type === 'lamp' || type === 'doubled');
    expect(order).toEqual(['lamp', 'doubled']);
  });

  it('the first card is free: a Blackout goes back into the fan', () => {
    const run = tableWith([]);
    layCards(run, 'cat', 'spool', 'blackout');
    run.table.free = true;
    const events = take(run, 'blackout');
    expect(has(events, 'free blackout')).toBe(true);
    expect(run.phase).toBe('card');
    expect(run.table.fan).toHaveLength(3);
  });

  it('with the Blackout in your hand you have one word: right, and she takes it back', () => {
    const run = tableWith([]);
    layCards(run, 'cat', 'spool', 'blackout');
    take(run, 'cat');
    take(run, 'blackout');
    expect(run.phase).toBe('word');
    say(run, 'right');
    expect(run.phase).toBe('card');
    expect(run.table.meter.volts).toBe(5);
  });

  it('she asks every time, but after the first talk only one part gives itself away', () => {
    const run = tableWith([]);
    layCards(run, 'cat', 'spool', 'blackout');
    expect(willSayLess(run)).toBe(false);
    for (const pointing of [2, 1, 1, 1]) {
      const events = take(run, 'blackout');
      expect(events.at(-1)).toMatchObject({ type: 'words', nth: run.table.talks + 1 });
      expect(run.table.wordClaims).toHaveLength(pointing);
      say(run, 'right');
      expect(willSayLess(run)).toBe(true); // The sign on the table says so before you take the next card.
    }
    expect(run.phase).toBe('card');
    dealRound({ run, tell: () => {} });
    expect(run.table.talks).toBe(0);
    expect(willSayLess(run)).toBe(false);
  });

  it('for some dust one more part points at a word, but only if it has said nothing yet', () => {
    const run = tableWith([]);
    layCards(run, 'cat', 'spool', 'blackout');
    run.dust = 9;
    take(run, 'blackout');
    const bribes = () => choices(run).filter((choice) => choice.do === 'bribe');
    expect(bribes()).toHaveLength(2);
    const [silent] = bribes();
    const events = listen((tell) => play(run, silent, tell));
    expect(events).toEqual([
      { type: 'bribe', claim: expect.objectContaining({ part: silent.part }), dust: 3 },
    ]);
    expect(run.table.wordClaims).toHaveLength(3);
    expect(run.dust).toBe(6);
    play(run, bribes()[0]);
    expect(bribes()).toEqual([]);
    for (const { lie, word } of run.table.wordClaims) expect(word === run.table.rightWord).toBe(lie);
  });

  it('a word costs as much dust as the night has for a number, and every further one that night costs one more', () => {
    const run = tableWith([]); // the third night
    layCards(run, 'cat', 'spool', 'blackout');
    run.dust = 9;
    take(run, 'blackout');
    const silent = () => choices(run).filter((choice) => choice.do === 'bribe');
    play(run, silent()[0]);
    expect(run.dust).toBe(9 - 3);
    play(run, silent()[0]);
    expect(run.dust).toBe(9 - 3 - 4);
    expect(bribePrice(run)).toBe(5);
    run.night++;
    startNight({ run, tell: () => {} });
    expect(bribePrice(run)).toBe(4);
  });

  it('cannot be paid with less than what it costs by now', () => {
    const run = tableWith([]);
    layCards(run, 'cat', 'spool', 'blackout');
    Object.assign(run, { dust: 3, paidTonight: 1 });
    take(run, 'blackout');
    expect(choices(run).some((choice) => choice.do === 'bribe')).toBe(false);
  });

  it('a lamp as a present while you hold the Blackout: she tells the truth until your next card', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const run = tableWith(['moon'], seed);
      layCards(run, 'cat', 'spool', 'cake', 'blackout');
      run.table.kissed = [0];
      run.table.talks = seed % 4;
      take(run, 'blackout');
      const { rightWord } = run.table;
      play(run, { do: 'give', socket: 0 });
      expect(run.table.rightWord).toBe(rightWord);
      expect(run.table.wordClaims.length).toBeGreaterThan(0);
      for (const { word } of run.table.wordClaims) expect(word).not.toBe(rightWord);
      const { slips } = structuredClone(run.table);
      say(run, 'right');
      expect(run.table.slips).toEqual(slips);
      for (const { card } of run.table.claims) expect(run.table.fan[card].picture).toBeNull();
      take(run, 'cat');
      expect(run.table.magic.honest).toBe(false);
    }
  });

  it('a wrong word costs the charge, and the kissed lamp goes out', () => {
    const run = tableWith(['moon', 'cellar']);
    layCards(run, 'cat', 'spool', 'blackout');
    take(run, 'cat');
    run.table.kissed = [1];
    take(run, 'blackout');
    const wrong = run.table.rightWord === 'mine' ? 'yours' : 'mine';
    const events = listen((tell) => play(run, { do: 'say', word: wrong }, tell));
    expect(has(events, 'charge lost')).toBe(true);
    expect(run.sockets.slice(0, 2).map((lamp) => lamp!.dark)).toEqual([false, true]);
  });

  it('she wants no other present than the lamp she has kissed', () => {
    const run = tableWith(['moon', 'cellar', 'warm']);
    const gifts = (): Choice[] => choices(run).filter((choice) => choice.do === 'give');
    expect(gifts()).toEqual([]);
    run.table.kissed = [1];
    expect(gifts()).toEqual([{ do: 'give', socket: 1 }]);
    run.tonight = ['looseContact'];
    run.table.pairs = 2; // Now nobody points, so a present would make nothing true...
    expect(gifts()).toEqual([]);
    run.phase = 'word'; // ...but they still point at the two words.
    expect(gifts()).toEqual([{ do: 'give', socket: 1 }]);
  });

  it('a lamp as a present still hangs in its socket when one hears about it: from there it flies to her', () => {
    const run = tableWith(['moon', 'cellar']);
    run.table.kissed = [1];
    const hung: (string | undefined)[] = [];
    play(run, { do: 'give', socket: 1 }, ({ type }) => {
      if (type === 'gift') hung.push(run.sockets[1]?.id);
    });
    expect([hung, run.sockets[1]]).toEqual([['cellar'], null]);
  });

  it('a lamp as a present: for this card everything she shows is true', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const run = tableWith(['moon'], seed);
      run.table.kissed = [0];
      play(run, { do: 'give', socket: 0 });
      expect(run.sockets[0]).toBeNull();
      expect(run.table.claims.length).toBeGreaterThan(0);
      for (const { card } of run.table.claims) expect(run.table.fan[card].picture).toBeNull();
    }
  });
});

describe('the row of caught lies', () => {
  /** Somebody points at cards, and you take one: these amps and this row come out of it. */
  const takeWhile = (run: Run, name: CardName, ...claims: [Part, CardName][]): Event[] => {
    const cardOf = (wanted: CardName): number =>
      run.table.fan.findIndex(({ picture }) => (picture?.id ?? 'blackout') === wanted);
    letPoint(run, ...claims.map(([part, card]): [Part, number] => [part, cardOf(card)]));
    run.stats.rounds = 0;
    return listen((tell) => play(run, { do: 'take', card: cardOf(name) }, tell));
  };

  const longTable = (): Run => {
    const run = tableWith([]);
    layCards(run, 'spool', 'snail', 'key', 'cat', 'cake', 'lamp', 'blackout');
    return run;
  };

  it('every lie brings one amp more than the one before', () => {
    const run = longTable();
    take(run, 'spool', 'mouth');
    expect(run.table.meter.amps).toBe(1 + 1);
    take(run, 'snail', 'eyes');
    expect(run.table.meter.amps).toBe(1 + 1 + 2);
    take(run, 'key', 'mouth', 'wings');
    expect(run.table.meter.amps).toBe(1 + 1 + 2 + 3 + 4);
  });

  it('ends when she gets away with a lie', () => {
    const run = longTable();
    take(run, 'spool', 'mouth');
    expect(has(takeWhile(run, 'snail', ['mouth', 'cat']), 'got away')).toBe(true);
    take(run, 'key', 'mouth');
    expect(run.table.meter.amps).toBe(1 + 1 + 1);
  });

  it('goes on when nobody has lied', () => {
    const run = longTable();
    take(run, 'spool', 'mouth');
    expect(has(takeWhile(run, 'snail', ['mouth', 'blackout']), 'got away')).toBe(false);
    take(run, 'key', 'mouth');
    expect(run.table.meter.amps).toBe(1 + 1 + 2);
  });

  it('ends with the Blackout, but not with one that drips off an umbrella', () => {
    const run = longTable();
    take(run, 'spool', 'mouth');
    run.table.magic.umbrella = true;
    take(run, 'blackout');
    expect(run.inARow).toBe(1);
    take(run, 'blackout');
    expect(run.inARow).toBe(0);
  });

  it('lives on into the next round, and starts anew every night', () => {
    const run = longTable();
    take(run, 'spool', 'mouth');
    take(run, 'snail', 'mouth');
    flip(run);
    expect(run.round).toBe(1);
    layCards(run, 'cat', 'cake', 'blackout');
    take(run, 'cat', 'mouth');
    expect(run.table.meter.amps).toBe(1 + 3);
    startNight({ run, tell: () => {} });
    expect(run.inARow).toBe(0);
  });
});
