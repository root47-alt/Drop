/** What she says about the way you play, what you offer her in the duel, and how you go home. The rules play for real. */
import { describe, expect, it } from 'vitest';
import type { LampId } from '../../src/rules/lamps.ts';
import type { Part, Run } from '../../src/rules/model.ts';
import { choices } from '../../src/rules/run.ts';
import { startInSteps, playInSteps, type Step } from '../../src/table/steps.ts';
import { Choosing } from '../../src/table/voice/choosing.ts';
import { momentsIn } from '../../src/table/voice/moments.ts';
import { layCards, letPoint, setSlips, tableWith, type CardName } from '../rules/table.ts';

const FAN: readonly CardName[] = ['key', 'cat', 'bell', 'cake', 'blackout'];

function table(lamps: readonly LampId[], ...claims: [Part, number][]): Run {
  const run = tableWith(lamps);
  layCards(run, ...FAN);
  letPoint(run, ...claims);
  return run;
}

const takeCard = (run: Run, name: CardName): Step[] =>
  playInSteps(run, { do: 'take', card: FAN.indexOf(name) });
const topicsOf = (steps: readonly Step[]): (string | null)[] =>
  momentsIn(steps)
    .flat()
    .map(({ topic }) => topic);

describe('she notices how you play', () => {
  const flipAfter = (pairs: number, caught: Part[] = []): Step[] => {
    const run = table([]);
    Object.assign(run.table, { pairs, caught, meter: { volts: 5, amps: 2 } });
    return playInSteps(run, { do: 'switch' });
  };

  it('very carefully: the switch at the first chance, and not one lie caught', () => {
    expect(topicsOf(flipAfter(2))).toContain('tooSafe');
    expect(topicsOf(flipAfter(2, ['eyes']))).not.toContain('tooSafe');
    expect(topicsOf(flipAfter(3))).not.toContain('tooSafe');
  });

  it('very boldly: one more card, although the light was enough for tonight', () => {
    const oneMore = (volts: number): Step[] => {
      const run = table([]);
      run.limit = 100;
      Object.assign(run.table, { pairs: 2, meter: { volts, amps: 5 } });
      return takeCard(run, 'key');
    };
    expect(topicsOf(oneMore(20))).toContain('tooBold');
    expect(topicsOf(oneMore(19))).not.toContain('tooBold');
  });

  it('with a list: you catch a part that has nothing but lies left', () => {
    const caughtWith = (truths: number): Step[] => {
      const run = table([], ['wings', 0]);
      setSlips(run, { wings: { lies: 2, truths } });
      return takeCard(run, 'key');
    };
    expect(topicsOf(caughtWith(0))).toContain('countedOut');
    expect(topicsOf(caughtWith(1))).not.toContain('countedOut');
  });

  it('when she runs out of truths she would rather talk about something else, but only once', () => {
    const pointing = (truths: number): Step => {
      const run = table([], ['eyes', 0], ['wings', 0]);
      setSlips(run, { eyes: { lies: 1, truths }, wings: { lies: 1, truths } });
      return { event: { type: 'points', claims: run.table.claims, shuffled: false }, run };
    };
    const [several, none] = [pointing(1), pointing(0)];
    expect(topicsOf([several, none])).toContain('cornered');
    expect(topicsOf([none, none])).not.toContain('cornered');
    expect(topicsOf([none, several])).not.toContain('cornered');
  });

  it('a part says "that is the Blackout" about a card that lies open', () => {
    const pointingAt = (card: number): Step[] => {
      const run = table([], ['eyes', card]);
      run.table.fan[0].open = true;
      return [{ event: { type: 'points', claims: run.table.claims, shuffled: false }, run }];
    };
    expect(topicsOf(pointingAt(0))).toContain('openLie');
    expect(topicsOf(pointingAt(1))).not.toContain('openLie');
  });

  it('but on the first night of all nobody has to count, because her mouth only lies', () => {
    const run = table([], ['mouth', 0]);
    Object.assign(run, { gentle: true, night: 0 });
    setSlips(run, { mouth: { lies: 2, truths: 0 } });
    expect(topicsOf(takeCard(run, 'key'))).not.toContain('countedOut');
  });
});

describe('she notices what you offer her for the Blackout', () => {
  const holding = (change: Partial<Run> = {}): { run: Run; steps: Step[] } => {
    const run = Object.assign(table(['moon']), { dust: 5 }, change);
    run.table.kissed = [0];
    return { run, steps: takeCard(run, 'blackout') };
  };

  it('dust for one of her parts, and the lamp that she has kissed', () => {
    const { run } = holding();
    const part = (['mouth', 'eyes', 'antennae', 'wings'] as const).find(
      (one) => !run.table.wordClaims.some((claim) => claim.part === one),
    )!;
    expect(topicsOf(playInSteps(run, { do: 'bribe', part }))).toEqual(['bribe']);
    expect(topicsOf(playInSteps(run, { do: 'give', socket: 0 }))).toEqual(['giftForAWord']);
  });

  it('dust for the second time in a night, when it costs more', () => {
    const { run } = holding({ paidTonight: 1 });
    const pay = choices(run).find((choice) => choice.do === 'bribe')!;
    expect(topicsOf(playInSteps(run, pay))).toEqual(['bribeAgain']);
  });

  it('and that it is not the first time in this round', () => {
    expect(topicsOf(holding().steps)).not.toContain('askedAgain');
    const run = table([]);
    run.table.talks = 1;
    expect(topicsOf(takeCard(run, 'blackout'))).toContain('askedAgain');
  });
});

describe('she notices when you call it a night', () => {
  const goHome = (fuses: number, lamps: LampId[] = ['warm']): string | null =>
    topicsOf(playInSteps(Object.assign(table(lamps), { fuses }), { do: 'call it a night' }))[0];

  it('with a lamp for her, without one, and for the last time', () => {
    expect(goHome(1)).toBe('earlyNight');
    expect(goHome(1, [])).toBe('nothingToTake');
    expect(goHome(0)).toBe('earlyLightsOut');
  });
});

describe('her last words', () => {
  const flipped = (watts: number, limit: number): Step[] => {
    const run = Object.assign(table([]), { limit });
    Object.assign(run.table, { pairs: 4, meter: { volts: watts, amps: 1 } });
    return playInSteps(run, { do: 'switch' });
  };
  const after = (watts: number, limit: number): string | null => topicsOf(flipped(watts, limit))[0];

  it('are as big as the light was', () => {
    expect(after(100, 100)).toBe('lastWords');
    expect(after(200, 100)).toBe('lastWordsBright');
    expect(after(500, 100)).toBe('lastWordsBlinding');
    expect(after(1_000, 100)).toBe('lastWordsOfTheSun');
    expect(after(2_000_000, 100_000)).toBe('lastWordsOfACity');
    expect(after(5_000_000_000, 100_000)).toBe('lastWordsOfEverything');
  });

  it('but a million watts are nothing special if she can take them', () => {
    expect(after(1_500_000, 1_000_000)).toBe('lastWords');
  });

  it('may be about a record, if it is one', () => {
    const topics = (record: number) =>
      momentsIn(flipped(300, 100), null, record)[0].map(({ topic }) => topic);
    expect(topics(299)).toEqual(['lastWordsBright', 'lastWordsOfARecord']);
    expect(topics(300)).toEqual(['lastWordsBright']);
  });
});

describe('on the first night', () => {
  it('she does not say Mommy twice in a row, unless it is about something big', () => {
    const { run } = startInSteps(1);
    const choosing = new Choosing({});
    const lines = Array.from({ length: 9 }, () => choosing.meanwhile('thinking', run)?.say?.en ?? '');
    lines.reduce((before, line) => {
      expect(before.includes('Mommy') && line.includes('Mommy')).toBe(false);
      return line;
    });
    expect(lines.some((line) => line.includes('Mommy'))).toBe(true);
  });
});
