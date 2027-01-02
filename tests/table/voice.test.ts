/** What she talks about at the card table, how often, and where her words stand. The rules play for real. */
import { describe, expect, it } from 'vitest';
import { BARKS } from '../../src/content/barks.ts';
import { randomFrom, rollBelow } from '../../src/rules/random.ts';
import { choices } from '../../src/rules/run.ts';
import type { LampId } from '../../src/rules/lamps.ts';
import type { Part, Run } from '../../src/rules/model.ts';
import { playInSteps, startInSteps, type Step } from '../../src/table/steps.ts';
import { Choosing, type Planned } from '../../src/table/voice/choosing.ts';
import type { Moment } from '../../src/table/voice/moment.ts';
import { momentsIn } from '../../src/table/voice/moments.ts';
import { roomFor, withRoomForWords } from '../../src/table/voice/room.ts';
import { layCards, letPoint, tableWith, type CardName } from '../rules/table.ts';

const FAN: readonly CardName[] = ['key', 'cat', 'bell', 'blackout'];

/** Her third night, with these claims about the key, the cat, the bell and the Blackout. */
function table(...claims: [Part, number][]): Run {
  const run = tableWith([]);
  layCards(run, ...FAN);
  letPoint(run, ...claims);
  return run;
}

const takeCard = (run: Run, name: CardName): Step[] =>
  playInSteps(run, { do: 'take', card: FAN.indexOf(name) });
const momentsOf = (steps: readonly Step[]): Moment[] => momentsIn(steps).flat();
const weightOf = (topic: string, steps: readonly Step[]): string | undefined =>
  momentsOf(steps).find((moment) => moment.topic === topic)?.weight;

/** Somebody who does anything that is allowed, until the run is over. */
function* wildRun(seed: number): Generator<Step[]> {
  const { run, steps } = startInSteps(seed);
  yield steps;
  const dice = randomFrom(seed + 1000);
  while (choices(run).length > 0 && run.phase !== 'won') {
    const possible = choices(run);
    yield playInSteps(run, possible[rollBelow(dice, possible.length)]);
  }
}

describe('what is worth talking about', () => {
  it('a part of her that was caught', () => {
    expect(weightOf('wings', takeCard(table(['wings', 0]), 'key'))).toBe('sometimes');
  });

  it('two parts at once, and the last of all four', () => {
    expect(weightOf('twoAtOnce', takeCard(table(['mouth', 0], ['eyes', 0]), 'key'))).toBe('often');
    const run = table(['wings', 0]);
    run.table.caught = ['mouth', 'eyes', 'antennae'];
    expect(weightOf('allFour', takeCard(run, 'key'))).toBe('always');
  });

  it('the third lie in a row, and always the fifth', () => {
    const afterRowOf = (caught: number): Step[] => {
      const run = table(['mouth', 0]);
      run.inARow = caught;
      return takeCard(run, 'key');
    };
    expect(weightOf('inARow', afterRowOf(1))).toBeUndefined();
    expect(weightOf('inARow', afterRowOf(2))).toBe('often');
    expect(weightOf('inARow', afterRowOf(4))).toBe('always');
  });

  it('a lie that got away, if it ends a row', () => {
    const run = table(['mouth', 1]);
    run.inARow = 2;
    expect(weightOf('gotAway', takeCard(run, 'key'))).toBe('often');
    expect(weightOf('gotAway', takeCard(table(['mouth', 1]), 'key'))).toBeUndefined();
  });

  it('light that you lose, by how much it was', () => {
    const losing = (volts: number): Step[] => {
      const run = table(['eyes', 3]);
      run.tonight = ['earsShut'];
      run.table.meter = { volts, amps: 10 };
      return takeCard(run, 'blackout');
    };
    expect(weightOf('lostSmall', losing(5))).toBe('always');
    expect(weightOf('lostSome', losing(20))).toBe('always');
    expect(weightOf('lostMuch', losing(2_000))).toBe('always');
    expect(weightOf('lostEverything', losing(20_000))).toBe('always');
  });

  it('a wrong word, or the light that it costs you: she takes any of the two', () => {
    const run = table(['eyes', 3]);
    run.limit = 300; // the night can still be won
    run.table.meter = { volts: 5, amps: 10 };
    takeCard(run, 'blackout');
    const wrong = run.table.rightWord === 'mine' ? 'yours' : 'mine';
    const [group] = momentsIn(playInSteps(run, { do: 'say', word: wrong }));
    expect(group.map(({ topic }) => topic)).toEqual(expect.arrayContaining(['wrongWord', 'lostSmall']));
  });

  it('with a finger in each ear she waits until your light is gone, and only then she says something', () => {
    const run = table(['eyes', 3]);
    run.limit = 300; // the night can still be won
    run.tonight = ['earsShut'];
    run.table.meter = { volts: 5, amps: 10 };
    const steps = takeCard(run, 'blackout');
    const lost = steps.findIndex(({ event }) => event.type === 'charge lost');
    const { at } = momentsOf(steps).find(({ topic }) => topic === 'lostSmall')!;
    expect(at).toBeGreaterThan(lost);
  });

  it('a night that she survives, with a lamp for her or without one', () => {
    const lastRound = (lamps: LampId[]): Step[] => {
      const run = tableWith(lamps);
      layCards(run, ...FAN);
      letPoint(run, ['eyes', 3]);
      run.round = run.rounds - 1;
      run.tonight = ['earsShut'];
      return takeCard(run, 'blackout');
    };
    expect(weightOf('stillSober', lastRound(['warm']))).toBe('always');
    expect(weightOf('nothingToTake', lastRound([]))).toBe('always');
  });

  it('a night that you cannot win any more, but only when that is new', () => {
    const afterRound = (round: number, needs: number): Step[] => {
      const run = table();
      run.round = round;
      run.table.pairs = 2;
      run.table.meter = { volts: 10, amps: 2 };
      run.head = run.limit - needs;
      return playInSteps(run, { do: 'switch' });
    };
    expect(weightOf('farAhead', afterRound(0, 100_000))).toBe('always');
    expect(weightOf('farAhead', afterRound(1, 100_000))).toBeUndefined(); // it was lost before
    expect(weightOf('farAhead', afterRound(0, 100))).toBeUndefined(); // one good round will do
  });

  it('your letter, while she still holds it in her hand', () => {
    const run = table(['eyes', 3]);
    run.tricks = ['letter'];
    takeCard(run, 'blackout');
    const steps = playInSteps(run, { do: 'trick', trick: 'letter' });
    const { topic, at } = momentsOf(steps)[0];
    expect([topic, steps[at].event.type]).toEqual(['trick.letter', 'trick']);
  });

  it('the UFO that takes the Blackout away', () => {
    const run = tableWith(['ufo']);
    layCards(run, ...FAN);
    letPoint(run, ['eyes', 3]);
    expect(weightOf('flare.ufo', takeCard(run, 'blackout'))).toBe('always');
  });

  it('a card only after it lies open, or she would give it away', () => {
    for (let seed = 1; seed <= 60; seed++) {
      for (const steps of wildRun(seed)) {
        const opened = steps.findIndex(({ event }) => event.type === 'reveal');
        for (const { at } of momentsOf(steps)) expect(at).toBeGreaterThan(opened);
      }
    }
  });
});

describe('whether she says something', () => {
  /** What she plans for every choice of a run. `random` is her mood, and `bags` are her memory. */
  const linesOf = (seed: number, bags: Record<string, number[]> = {}): (Planned | null)[] => {
    const dice = randomFrom(seed);
    const choosing = new Choosing(bags, () => rollBelow(dice, 10_000) / 10_000);
    return [...wildRun(seed)].map((steps) => choosing.next(steps, null, false));
  };
  const said = (planned: readonly (Planned | null)[]) => planned.flatMap((one) => (one ? [one.bark] : []));

  it('never says the same line twice in a run', () => {
    for (let seed = 1; seed <= 80; seed++) {
      const barks = said(linesOf(seed));
      expect(new Set(barks).size).toBe(barks.length);
    }
  });

  it('remembers from run to run what she has said', () => {
    const bags = {};
    const barks = Array.from({ length: 12 }, (_, seed) => said(linesOf(seed + 1, bags))).flat();
    const forgetful = Array.from({ length: 12 }, (_, seed) => said(linesOf(seed + 1))).flat();
    expect(new Set(barks).size / barks.length).toBeGreaterThan(new Set(forgetful).size / forgetful.length);
  });

  it('is silent more often than not, but never for a big moment', () => {
    let spoken = 0;
    let all = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const planned = linesOf(seed);
      [...wildRun(seed)].forEach((steps, i) => {
        all++;
        if (planned[i]) spoken++;
        else expect(momentsOf(steps).some(({ weight }) => weight === 'always')).toBe(false);
      });
    }
    expect(spoken / all).toBeGreaterThan(0.25);
    expect(spoken / all).toBeLessThan(0.55);
  });

  it('begins a night with her greeting, unless a scene has done that already', () => {
    const { steps } = startInSteps(5);
    const hello = { en: 'Hello, LAMPY!~', es: '¡Hola, LAMPARITA!~' };
    const chatty = new Choosing({}, () => 0);
    expect(chatty.next(steps, hello, true)?.bark.say).toBe(hello);
    expect(chatty.next(steps, null, true)).toBeNull();
  });

  it('has something new to say each time you flick a lamp, and then she has said it all', () => {
    const choosing = new Choosing({});
    const run = table();
    const barks = Array.from({ length: 30 }, () => choosing.meanwhile('flicked', run)).filter(Boolean);
    expect(new Set(barks)).toEqual(new Set(BARKS.flicked.cool));
    expect(barks).toHaveLength(BARKS.flicked.cool!.length);
  });

  it('is out of breath after a line, unless it is something big', () => {
    const quiet = new Choosing({}, () => 0);
    expect(quiet.next(takeCard(table(['wings', 0]), 'key'), null, true)).toBeNull();
    const run = table(['wings', 0]);
    run.table.caught = ['mouth', 'eyes', 'antennae'];
    expect(quiet.next(takeCard(run, 'key'), null, true)).not.toBeNull();
  });
});

describe('where her words stand', () => {
  const nothing = { cards: [], fan: 7, words: [] };

  it('she speaks on the right and writes on the left', () => {
    expect(roomFor('say', nothing)).toEqual({ side: 'right', place: 'beside her lips' });
    expect(roomFor('write', nothing)).toEqual({ side: 'left', place: 'beside her lips' });
  });

  it('but not over a wing that is pointing there', () => {
    const pointing = { ...nothing, cards: [{ part: 'wings' as const, card: 6 }] };
    expect(roomFor('say', pointing).side).toBe('left');
  });

  it('and not over the hand that she waves with', () => {
    expect(roomFor('say', { ...nothing, hands: 'wave' }).side).toBe('left');
    expect(roomFor('say', { ...nothing, hands: 'hold' }).side).toBe('right');
    expect(roomFor('write', { ...nothing, hands: 'hold' }).side).toBe('right');
    // With both hands up there would be no side left.
    const { hands } = withRoomForWords({ eyes: 'happy', hands: 'cheer' });
    expect(roomFor('say', { ...nothing, hands }).side).toBe('left');
  });

  it('and not behind the paper of a lamp, whatever else is in the way', () => {
    expect(roomFor('say', { ...nothing, paper: 'left' }).side).toBe('right');
    expect(roomFor('say', { ...nothing, paper: 'right' }).side).toBe('left');
    const pointing = { ...nothing, cards: [{ part: 'wings' as const, card: 6 }] };
    expect(roomFor('say', { ...pointing, paper: 'left' }).side).toBe('right');
  });

  it('and never in front of the tags on the two words', () => {
    expect(roomFor('say', { ...nothing, words: ['yours', 'yours'] })).toEqual({
      side: 'left',
      place: 'beside her lips',
    });
    expect(roomFor('say', { ...nothing, words: ['mine', 'yours'] })).toEqual({
      side: 'right',
      place: 'above the tags',
    });
  });
});
