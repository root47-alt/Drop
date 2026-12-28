import { describe, expect, it } from 'vitest';
import { canTalk } from '../../src/rules/claims.ts';
import { HOUSE_RULE_IDS, houseRule, payFor, possibleRules } from '../../src/rules/houserules.ts';
import { lampKind } from '../../src/rules/lamps.ts';
import type { Choice, Event, Run } from '../../src/rules/model.ts';
import { dustWith, finishRound, LIMITS, limitWith, NIGHTS, startNight } from '../../src/rules/night.ts';
import { randomFrom, rollBelow } from '../../src/rules/random.ts';
import { choices, newRun, play } from '../../src/rules/run.ts';
import { sellingPrice } from '../../src/rules/shop.ts';
import { touchedSocket, workingLamp } from '../../src/rules/sockets.ts';
import { limitFactor } from '../../src/rules/tariffs.ts';
import { STRING_IDS } from '../../src/rules/strings.ts';
import { listen, tableWith } from './table.ts';

const tell = () => {};
const only = (run: Run, action: Choice['do']): Choice[] =>
  choices(run).filter((choice) => choice.do === action);

/** Plays any allowed moves with dice of its own, and notes everything it hears. */
function playWildly(run: Run, seed: number, moves: number): Event[] {
  const dice = randomFrom(seed);
  return listen((note) => {
    for (let move = 0; move < moves; move++) {
      const possible = choices(run).filter((choice) => choice.do !== 'call it a night');
      if (!possible.length || run.phase === 'won') return;
      play(run, possible[rollBelow(dice, possible.length)], note);
    }
  });
}

/** Sends exactly this much light to her head, whatever lies on the table. */
const shine = (run: Run, watts: number): Event[] => listen((note) => finishRound({ run, tell: note }, watts));

describe('a run', () => {
  it('has a whole number, whatever clock it was drawn from: the newspaper looks up its photo with it', () => {
    expect(newRun(1735334402123.75).seed).toBe(1735334402123 >>> 0);
  });

  it('is the same again with the same number and the same moves', () => {
    for (const seed of [3, 77, 4711]) {
      const [one, two] = [newRun(seed), newRun(seed)];
      expect(playWildly(one, 5, 300)).toEqual(playWildly(two, 5, 300));
      expect(one).toEqual(two);
    }
  });

  it('can be saved in the middle and goes on as if nothing had happened', () => {
    for (const seed of [3, 77, 4711]) {
      const run = newRun(seed);
      playWildly(run, 5, 60);
      const loaded = JSON.parse(JSON.stringify(run)) as Run;
      expect(playWildly(loaded, 6, 200)).toEqual(playWildly(run, 6, 200));
    }
  });

  it('never gets stuck: there is always something to do until it is over', () => {
    for (let seed = 1; seed <= 150; seed++) {
      const run = newRun(seed, { tariff: 1 + (seed % 8), start: STRING_IDS[seed % STRING_IDS.length] });
      playWildly(run, seed, 3000);
      expect(['won', 'lost']).toContain(run.phase);
    }
  });
});

describe('a night', () => {
  it('she flops as soon as she has what she can take, and the shop opens', () => {
    const run = tableWith([]);
    run.limit = 100;
    shine(run, 60);
    expect(run.phase).toBe('card');
    const events = shine(run, 40);
    expect(events.find(({ type }) => type === 'she flops')).toEqual({
      type: 'she flops',
      overload: 1,
      dust: 4 + 2,
      sentences: 1,
    });
    expect(run.phase).toBe('shop');
  });

  it('far too much light makes dust fall off her wings', () => {
    for (const [watts, extra] of [
      [100, 0],
      [199, 0],
      [200, 2],
      [300, 4],
      [500, 7],
      [1000, 10],
      [100_000, 60],
    ]) {
      const run = tableWith([]);
      run.limit = 100;
      shine(run, watts);
      expect(run.dust).toBe(4 + 3 + extra);
    }
  });

  it('still sober after four rounds: the spare fuse goes, she takes a lamp, and the same night comes again', () => {
    const run = tableWith(['moon', 'ghost']);
    run.table.kissed = [1];
    for (let round = 0; round < 3; round++) shine(run, 1);
    run.table.kissed = [1];
    const events = shine(run, 1);
    expect(events.at(-1)).toMatchObject({ type: 'still sober', takes: [{ socket: 1, lamp: 'ghost' }] });
    expect([run.fuses, run.sockets[1], run.phase]).toEqual([0, null, 'shop']);
    const { night } = run;
    play(run, { do: 'next night' });
    expect(run.night).toBe(night);
  });

  it('nobody has to play a lost night to the end: it ends like any other lost night', () => {
    const run = tableWith(['moon']);
    shine(run, 1);
    const callIt = (): Event[] => listen((note) => play(run, { do: 'call it a night' }, note));
    expect(callIt().at(-1)).toMatchObject({ type: 'still sober', takes: [{ lamp: 'moon' }] });
    play(run, { do: 'next night' });
    expect([run.round, run.fuses]).toEqual([0, 0]);
    expect(callIt().at(-1)).toEqual({ type: 'lights out' });
    expect(run.phase).toBe('lost');
  });

  it('still sober without a fuse: lights out', () => {
    const run = tableWith(['moon']);
    run.fuses = 0;
    for (let round = 0; round < 4; round++) shine(run, 1);
    expect(run.phase).toBe('lost');
    expect(choices(run)).toEqual([]);
  });

  it('the last night wins the run, and after that one can stay up', () => {
    const run = tableWith(['moon']);
    run.night = NIGHTS - 1;
    startNight({ run, tell });
    expect(run.limit).toBe(LIMITS[NIGHTS - 1]);
    shine(run, 1_000_000);
    expect(run.phase).toBe('won');
    play(run, { do: 'stay up' });
    play(run, { do: 'next night' });
    expect(run.limit).toBeGreaterThanOrEqual(LIMITS[NIGHTS - 1] * 2);
  });

  it('every night asks for more than the one before', () => {
    for (let night = 1; night < NIGHTS; night++) expect(LIMITS[night]).toBeGreaterThan(LIMITS[night - 1]);
  });

  it('"a quarter more" is a quarter more, and every other house rule and tariff keeps its word as well', () => {
    const factors = [...HOUSE_RULE_IDS.map((id) => houseRule(id).limit ?? 1), limitFactor(3), limitFactor(8)];
    const run = tableWith(['moon']);
    for (const factor of factors) {
      for (const limit of LIMITS) expect(String(limit * factor)).toMatch(/^\d\d?0*$/);
    }
    run.tariff = 3;
    expect(limitWith(run, [])).toBe(LIMITS[3] * limitFactor(3));
  });
});

describe('house rules', () => {
  const nightWith = (id: (typeof HOUSE_RULE_IDS)[number], seed: number): Run => {
    const run = tableWith(['moon', 'cellar', 'grow'], seed);
    run.tomorrow = [id];
    startNight({ run, tell });
    return run;
  };

  it('each has a name, a text and a piece of advice in both languages', () => {
    for (const id of HOUSE_RULE_IDS) {
      const { name, text, advice } = houseRule(id);
      for (const words of [name, text, advice])
        expect(Math.min(words.en.length, words.es.length), id).toBeGreaterThan(3);
    }
  });

  it('silent parts say nothing all night', () => {
    for (const [rule, part] of [
      ['eyesShut', 'eyes'],
      ['flatAntennae', 'antennae'],
      ['foldedWings', 'wings'],
    ] as const) {
      for (let seed = 1; seed <= 30; seed++) {
        const run = nightWith(rule, seed);
        expect(run.table.claims.map((claim) => claim.part)).not.toContain(part);
      }
    }
  });

  it('two Blackouts, three pointing parts, no free card, no word, three rounds', () => {
    expect(nightWith('twoBlackouts', 1).table.fan.filter(({ picture }) => !picture)).toHaveLength(2);
    expect(nightWith('openBook', 1).table.claims).toHaveLength(3);
    expect(nightWith('coldStart', 1).table.free).toBe(false);
    expect(canTalk(nightWith('earsShut', 1))).toBe(false);
    expect(nightWith('hurry', 1).rounds).toBe(3);
    expect(nightWith('fullMoon', 1).table.fan.filter(({ open }) => open)).toHaveLength(1);
  });
});

describe('what she writes on her notes', () => {
  it('nothing that would change nothing', () => {
    const run = tableWith(['moon']);
    expect(possibleRules(run, 6)).not.toContain('cleanBacks');
    run.pictures[0].sticker = 'bolt';
    expect(possibleRules(run, 6)).toEqual(HOUSE_RULE_IDS);
    run.tariff = 5;
    expect(possibleRules(run, 6)).not.toContain('coldStart');
    run.sockets = [null, null];
    expect(possibleRules(run, 6)).not.toContain('stickyFinger');
  });

  it('the hardest rules only later in the week, and always enough for two notes with two rules', () => {
    const run = tableWith(['moon']);
    expect(possibleRules(run, 1)).not.toContain('twoBlackouts');
    for (let night = 0; night < NIGHTS; night++)
      expect(possibleRules(run, night).length).toBeGreaterThanOrEqual(4);
  });

  it('her finger lies on the first lamp, wherever it hangs', () => {
    const run = tableWith([null, 'red', 'rose']);
    run.tonight = ['stickyFinger'];
    expect([touchedSocket(run), workingLamp(run, 1), workingLamp(run, 2)?.id]).toEqual([1, null, 'rose']);
  });
});

describe('notes with house rules', () => {
  const inTheShopAfterNight = (night: number, tariff = 1): Run => {
    const run = tableWith(['moon', 'ghost']);
    Object.assign(run, { night, tariff, limit: 1, fuses: 1 });
    shine(run, 1);
    return run;
  };

  it('there are none for the second night, and two to choose from after that', () => {
    expect(inTheShopAfterNight(0).shop!.notes).toEqual([[]]);
    expect(inTheShopAfterNight(0, 2).shop!.notes).toHaveLength(2);
    for (let night = 1; night < NIGHTS - 1; night++) {
      const { notes } = inTheShopAfterNight(night).shop!;
      expect(notes.map((rules) => rules.length)).toEqual([1, 1]);
      expect(notes[0]).not.toEqual(notes[1]);
      expect(payFor(notes[0])).toBeLessThanOrEqual(payFor(notes[1]));
    }
  });

  it('the note you choose holds, and a nasty one pays when the night begins', () => {
    const run = inTheShopAfterNight(3);
    run.shop!.notes = [['openBook'], ['cleanBacks']];
    run.dust = 0;
    play(run, { do: 'choose note', note: 1 });
    play(run, { do: 'next night' });
    expect(run.tonight).toEqual(['cleanBacks']);
    expect(run.dust).toBe(payFor(['cleanBacks']));
    expect(run.dust).toBeGreaterThan(0);
  });

  it('each of them knows its own watts and its own dust', () => {
    const run = inTheShopAfterNight(3);
    run.shop!.notes = [['openBook'], ['fullMoon', 'hurry']];
    const [kind, nasty] = run.shop!.notes;
    expect([limitWith(run, []), limitWith(run, kind)]).toEqual([LIMITS[4], LIMITS[4] * 1.25]);
    expect([dustWith(run, kind), dustWith(run, nasty)]).toEqual([0, payFor(nasty)]);
    for (const note of [0, 1]) {
      const promised = limitWith(run, run.shop!.notes[note]);
      const later = structuredClone(run);
      play(later, { do: 'choose note', note });
      play(later, { do: 'next night' });
      expect(later.limit).toBe(promised);
    }
  });

  it('for the last night dust is worth nothing: there every dust makes her a twentieth weaker', () => {
    const run = inTheShopAfterNight(NIGHTS - 2);
    run.shop!.notes = [['kissyNight'], ['hurry']];
    const [kind, nasty] = run.shop!.notes;
    expect([dustWith(run, nasty), limitWith(run, kind)]).toEqual([0, LIMITS[NIGHTS - 1]]);
    expect(limitWith(run, nasty)).toBeCloseTo(LIMITS[NIGHTS - 1] * 0.85, -3);
    const { dust } = run;
    play(run, { do: 'choose note', note: 1 });
    play(run, { do: 'next night' });
    expect([run.dust, run.stats.paidNotes]).toEqual([dust, 0]);
  });

  it('when the same night comes again, there is nothing to choose and nothing to earn', () => {
    const run = tableWith(['moon']);
    run.tonight = ['cleanBacks'];
    for (let round = 0; round < 4; round++) shine(run, 1);
    expect(run.shop!.notes).toEqual([['cleanBacks']]);
    expect(only(run, 'choose note')).toEqual([]);
    const { dust } = run;
    play(run, { do: 'next night' });
    expect(run.tonight).toEqual(['cleanBacks']);
    expect(run.dust).toBe(dust);
  });
});

describe("Watt's lamp shop", () => {
  const inTheShop = (dust: number): Run => {
    const run = tableWith(['moon', 'ghost']);
    run.limit = 1;
    shine(run, 1);
    run.dust = dust;
    return run;
  };

  it('sells four lamps you do not own, and takes dust for them', () => {
    const run = inTheShop(20);
    const lamps = [...run.shop!.lamps];
    expect(lamps).toHaveLength(4);
    expect(new Set([...lamps, 'moon', 'ghost']).size).toBe(6);
    play(run, { do: 'buy lamp', offer: 0, socket: 5 });
    expect(run.sockets[5]!.id).toBe(lamps[0]);
    expect(run.dust).toBe(20 - lampKind(lamps[0]!).price);
    expect(run.stats.paid).toBe(lampKind(lamps[0]!).price);
    expect(run.shop!.lamps[0]).toBeNull();
  });

  it('offers nothing one cannot pay', () => {
    const run = inTheShop(0);
    const free: Choice['do'][] = ['sell', 'choose note', 'next night'];
    expect(choices(run).every((choice) => free.includes(choice.do))).toBe(true);
  });

  it('buys lamps for half the price', () => {
    const run = inTheShop(0);
    play(run, { do: 'sell', socket: 0 });
    expect(run.dust).toBe(sellingPrice('moon'));
    expect(run.sockets[0]).toBeNull();
  });

  it('new goods cost 1, then 2, then 3', () => {
    const run = inTheShop(6);
    for (const left of [5, 3, 0]) {
      play(run, { do: 'reroll' });
      expect(run.dust).toBe(left);
    }
    expect(only(run, 'reroll')).toEqual([]);
  });

  it('three pockets for tricks', () => {
    const run = inTheShop(20);
    run.tricks = ['plugs', 'plugs', 'plugs'];
    expect(only(run, 'buy trick')).toEqual([]);
    run.tricks.pop();
    expect(only(run, 'buy trick')).toHaveLength(1);
  });
});
