import { describe, expect, it } from 'vitest';
import { HOUSE_RULE_IDS, houseRule } from '../../src/rules/houserules.ts';
import { lampKind } from '../../src/rules/lamps.ts';
import type { Choice, Event, Run } from '../../src/rules/model.ts';
import { LIMITS, limitWith, NIGHTS, startNight } from '../../src/rules/night.ts';
import { randomFrom, rollBelow } from '../../src/rules/random.ts';
import { choices, newRun, play } from '../../src/rules/run.ts';
import { fusePrice, openShop, sellingPrice } from '../../src/rules/shop.ts';
import { HARDEST_TARIFF, termsOf } from '../../src/rules/tariffs.ts';
import { STRING_IDS, type StringId } from '../../src/rules/strings.ts';
import { listen, shine, tableWith } from './table.ts';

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

describe('the string a run begins with', () => {
  const lampsOf = (start: StringId): (string | undefined)[] =>
    newRun(1, { start }).sockets.flatMap((lamp) => (lamp ? [lamp.id] : []));

  it('brings what its text says', () => {
    expect([lampsOf('leftovers'), newRun(1).dust]).toEqual([['rose', 'mint', 'violet'], 4]);
    expect(lampsOf('birthday')).toEqual(['candle', 'candle']);
    expect(newRun(1, { start: 'birthday' }).sockets[0]!.grown).toBe(4);
    expect(newRun(1, { start: 'birthday' }).limit).toBe(1.5 * LIMITS[0]);
    expect([lampsOf('savings'), newRun(1, { start: 'savings' }).dust]).toEqual([['warm'], 8]);
    expect([lampsOf('gossip'), newRun(1, { start: 'gossip' }).dust]).toEqual([
      ['red', 'rose', 'mint', 'violet'],
      4,
    ]);
    expect(lampsOf('jumpStart')).toEqual(['battery', 'fuse', 'red']);
  });

  it('leaves the jar empty in the very first run of a player: one new thing after the other', () => {
    expect(newRun(1, { gentle: true }).dust).toBe(0);
  });

  it('album: six of twelve pictures have a sticker', () => {
    const { pictures } = newRun(1, { start: 'album' });
    expect([pictures.length, pictures.filter(({ sticker }) => sticker).length]).toEqual([12, 6]);
  });

  it('short cord: four sockets, five rounds a night, and half as much light', () => {
    const { sockets, rounds, limit } = newRun(1, { start: 'shortCord' });
    expect([sockets.length, rounds, limit]).toEqual([4, 5, LIMITS[0] / 2]);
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

  it('far too much light makes dust fall off her wings, 1 for every step', () => {
    for (const [watts, extra] of [
      [100, 0],
      [199, 0],
      [200, 1],
      [300, 2],
      [500, 3],
      [1000, 4],
      [100_000, 12],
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
    const run = tableWith(['moon']);
    const ofTariffs = Array.from({ length: HARDEST_TARIFF }, (_, nth) => termsOf(nth + 1).limit);
    for (const factor of [...HOUSE_RULE_IDS.map((id) => houseRule(id).limit ?? 1), ...ofTariffs]) {
      for (const limit of LIMITS) expect(String(limit * factor)).toMatch(/^\d\d?0*$/);
    }
    for (const [nth, factor] of ofTariffs.entries()) {
      run.tariff = nth + 1;
      expect(limitWith(run, [])).toBe(LIMITS[3] * factor);
    }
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

  it('every spare fuse is dearer than the last, or one could lose nights on purpose for ever', () => {
    const run = inTheShop(6 + 10 + 13);
    for (const left of [10 + 13, 13]) {
      run.fuses = 0;
      play(run, { do: 'buy fuse' });
      expect([run.fuses, run.dust]).toEqual([1, left]);
      expect(only(run, 'buy fuse'), 'nobody carries two').toEqual([]);
    }
    run.fuses = 0;
    expect(fusePrice(run)).toBe(14);
    expect(only(run, 'buy fuse')).toEqual([]);
  });

  it('sells no magnet for which her fan has no place left', () => {
    const isSoldWith = (magnets: number): boolean =>
      Array.from({ length: 80 }, (_, seed) => seed).some((seed) => {
        const run = tableWith(['moon'], seed);
        for (const picture of run.pictures.slice(0, magnets)) picture.sticker = 'magnet';
        openShop({ run, tell });
        return run.shop!.sticker === 'magnet';
      });
    expect([isSoldWith(5), isSoldWith(6)]).toEqual([true, false]);
  });

  it('sells nothing that only brings dust before the last night of the week: there is no other visit to him', () => {
    for (const lamp of ['bag', 'gold', 'plasma'] as const) {
      const isSoldAfter = (night: number, justCards: boolean): boolean =>
        Array.from({ length: 200 }, (_, seed) => seed).some((seed) => {
          const run = Object.assign(tableWith(['moon'], seed), { night, justCards });
          openShop({ run, tell });
          return run.shop!.lamps.includes(lamp);
        });
      expect([isSoldAfter(NIGHTS - 3, false), isSoldAfter(NIGHTS - 2, false)]).toEqual([true, false]);
      expect(isSoldAfter(NIGHTS - 2, true), 'where she always comes back').toBe(true);
    }
  });

  it('three pockets for tricks', () => {
    const run = inTheShop(20);
    run.tricks = ['plugs', 'plugs', 'plugs'];
    expect(only(run, 'buy trick')).toEqual([]);
    run.tricks.pop();
    expect(only(run, 'buy trick')).toHaveLength(1);
  });
});
