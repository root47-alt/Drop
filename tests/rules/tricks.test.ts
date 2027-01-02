/** Every trick and every sticker does what stands on it. */
import { describe, expect, it } from 'vitest';
import { pointAtWord } from '../../src/rules/claims.ts';
import type { LampId } from '../../src/rules/lamps.ts';
import { canUse, reasonAgainst } from '../../src/rules/magic.ts';
import type { Part, Run } from '../../src/rules/model.ts';
import { risks } from '../../src/rules/odds.ts';
import { dealRound } from '../../src/rules/round.ts';
import { choices, play } from '../../src/rules/run.ts';
import { newLamp } from '../../src/rules/shop.ts';
import {
  has,
  layCards,
  letPoint,
  listen,
  loseRound,
  putSticker,
  say,
  tableWith,
  take,
  wattsIn,
} from './table.ts';

describe('stickers', () => {
  it('do what they say', () => {
    const run = tableWith([]);
    putSticker(run, 'cat', 'bolt');
    putSticker(run, 'cake', 'star');
    putSticker(run, 'lamp', 'bell');
    putSticker(run, 'key', 'lips');
    putSticker(run, 'snail', 'glitter');
    layCards(run, 'cat', 'cake', 'lamp', 'key', 'snail', 'spool', 'blackout');
    take(run, 'cat');
    expect(run.table.meter).toEqual({ volts: 5 + 16, amps: 1 });
    take(run, 'cake');
    expect(run.table.meter).toEqual({ volts: 21 + 4, amps: 1 + 6 });
    take(run, 'lamp');
    expect(run.table.meter.volts).toBe(25 + 2 + 2);
    take(run, 'key', 'mouth');
    expect(run.table.meter.amps).toBe(7 + 1 + 2);
    take(run, 'snail');
    expect(run.dust).toBe(1);
  });

  it('the umbrella keeps one Blackout off', () => {
    const run = tableWith([]);
    putSticker(run, 'cat', 'umbrella');
    layCards(run, 'cat', 'cake', 'spool', 'blackout');
    take(run, 'cat');
    expect(has(take(run, 'blackout'), 'umbrella')).toBe(true);
    expect(run.phase).toBe('card');
    take(run, 'blackout');
    expect(run.phase).toBe('word');
  });

  it('a bent corner lies open in her fan, and a magnet is in it every round', () => {
    const run = tableWith([]);
    putSticker(run, 'cat', 'corner');
    putSticker(run, 'key', 'magnet');
    for (let round = 0; round < 30; round++) {
      dealRound({ run, tell: () => {} });
      const { fan } = run.table;
      expect(fan.filter(({ open }) => open).map(({ picture }) => picture?.id)).toEqual(
        fan.some(({ picture }) => picture?.id === 'cat') ? ['cat'] : [],
      );
      expect(fan.some(({ picture }) => picture?.id === 'key')).toBe(true);
    }
  });
});

describe('tricks', () => {
  const withTrick = (trick: Run['tricks'][number]): Run => {
    const run = tableWith(['moon']);
    run.tricks = [trick];
    layCards(run, 'cat', 'cake', 'spool', 'blackout');
    return run;
  };

  it('flashlight: you see one card, until she shuffles', () => {
    const run = withTrick('flashlight');
    play(run, { do: 'trick', trick: 'flashlight', card: 3 });
    expect(run.table.magic.seen).toEqual([3]);
    expect(risks(run)).toEqual([0, 0, 0, 1]);
    take(run, 'cat');
    expect(run.table.magic.seen).toEqual([]);
  });

  it('photo: every part that can point points now', () => {
    const run = withTrick('photo');
    run.tonight = ['eyesShut'];
    letPoint(run, ['mouth', 0]);
    play(run, { do: 'trick', trick: 'photo' });
    expect(run.table.claims.map(({ part }) => part).sort()).toEqual(['antennae', 'mouth', 'wings']);
    expect(run.table.claims[0]).toMatchObject({ part: 'mouth', card: 0 });
  });

  it('magnifying glass: you see which tags lie, until she points again', () => {
    const run = withTrick('magnifier');
    letPoint(run); // nobody
    expect(canUse(run, 'magnifier')).toBe(false);
    letPoint(run, ['eyes', 0], ['wings', 3]);
    play(run, { do: 'trick', trick: 'magnifier' });
    expect(run.table.magic.seesLies).toBe(true);
    expect(risks(run)).toEqual([0, 0, 0, 1]);
    take(run, 'cat');
    expect(run.table.magic.seesLies).toBe(false);
  });

  it('ear plugs: the same cards, but she points again', () => {
    const run = withTrick('plugs');
    const events = listen((tell) => play(run, { do: 'trick', trick: 'plugs' }, tell));
    expect(events.find((event) => event.type === 'points')).toMatchObject({ shuffled: true });
    expect([run.table.fan.length, run.table.pairs]).toEqual([4, 0]);
  });

  it('love letter: she takes the Blackout back, also with her fingers in her ears', () => {
    const run = withTrick('letter');
    run.tonight = ['earsShut'];
    expect(choices(run).some((choice) => choice.do === 'trick')).toBe(false);
    take(run, 'cat');
    take(run, 'blackout');
    expect(run.phase).toBe('word');
    play(run, { do: 'trick', trick: 'letter' });
    expect([run.phase, run.table.meter.volts, run.table.fan.length]).toEqual(['card', 5, 3]);
  });

  it('box of bulbs: every lamp that is out lights up again', () => {
    const run = withTrick('box');
    expect(canUse(run, 'box')).toBe(false);
    run.sockets[0]!.dark = true;
    play(run, { do: 'trick', trick: 'box' });
    expect(run.sockets[0]!.dark).toBe(false);
  });

  it('a trick that would not change anything says why', () => {
    const run = withTrick('letter');
    letPoint(run, ['eyes', 0], ['wings', 3]);
    expect(reasonAgainst(run, 'letter')).toBe('no Blackout yet');
    expect(reasonAgainst(run, 'box')).toBe('all lamps are lit');
    expect(reasonAgainst(run, 'alarm')).toBe('no pair');
    expect(reasonAgainst(run, 'magnifier')).toBe(null);
    run.table.kissed = [];
    expect(reasonAgainst(run, 'lipstick')).toBe('no kiss');
    run.table.magic.seesLies = true;
    expect(reasonAgainst(run, 'magnifier')).toBe('you see the lies');
    run.table.magic.honest = true;
    expect(reasonAgainst(run, 'photo')).toBe('every tag is true');
    expect(reasonAgainst(run, 'plugs')).toBe(null);
    take(run, 'cat');
    take(run, 'blackout');
    expect(reasonAgainst(run, 'letter')).toBe(null);
    expect(reasonAgainst(run, 'coffee')).toBe('you hold the Blackout');
  });

  it('earplugs: not in the dark, where she would point at nothing again', () => {
    const run = withTrick('plugs');
    run.tonight = ['looseContact'];
    expect(reasonAgainst(run, 'plugs')).toBe(null);
    take(run, 'cat');
    take(run, 'cake');
    expect(run.table.claims).toEqual([]);
    expect(reasonAgainst(run, 'plugs')).toBe('nobody points');
  });

  it('gloves: half the charge still reaches her', () => {
    const run = withTrick('gloves');
    take(run, 'cat');
    play(run, { do: 'trick', trick: 'gloves' });
    expect(wattsIn(loseRound(run))).toBe(3);
    expect(run.tricks).toEqual([]);
  });

  it('extension cord: the next pair counts three times', () => {
    const run = withTrick('cord');
    play(run, { do: 'trick', trick: 'cord' });
    take(run, 'cat');
    expect(run.table.meter.volts).toBe(15);
    take(run, 'cake');
    expect(run.table.meter.volts).toBe(19);
  });

  it('sugar: this part tells the truth the next three times it points', () => {
    const run = withTrick('sugar');
    letPoint(run, ['eyes', 0]);
    play(run, { do: 'trick', trick: 'sugar', part: 'eyes' });
    expect(run.table.claims).toEqual([{ part: 'eyes', card: 3, lie: false }]);
    const timesLeft = ['eyes', 'mouth', 'eyes', 'eyes'].map((part) => {
      layCards(run, 'cat', 'key', 'blackout');
      take(run, 'cat', part as Part);
      return run.table.magic.sweet && run.table.magic.sweetCards;
    });
    expect(timesLeft).toEqual([2, 2, 1, null]);
  });

  it('sugar: a word at which this part points is a time, too', () => {
    const run = withTrick('sugar');
    play(run, { do: 'trick', trick: 'sugar', part: 'eyes' });
    layCards(run, 'cat', 'key', 'blackout');
    take(run, 'blackout');
    run.table.wordClaims = [pointAtWord(run, 'eyes')];
    expect(run.table.wordClaims[0].lie).toBe(false);
    say(run, 'right');
    expect(run.table.magic.sweetCards).toBe(2);
  });

  it('lipstick: the kiss you point at moves, and the other one stays', () => {
    const run = withTrick('lipstick');
    run.sockets = ['moon', 'ghost', 'doorbell', 'lava'].map((id) => newLamp(id as LampId));
    run.sockets[3]!.dark = true;
    run.table.kissed = [0, 1];
    const ways = choices(run).filter((choice) => choice.do === 'trick');
    expect(ways).toEqual([0, 1].map((from) => ({ do: 'trick', trick: 'lipstick', from, socket: 2 })));
    play(run, ways[1]);
    expect(run.table.kissed).toEqual([0, 2]);
  });

  it('coffee: one more round tonight', () => {
    const run = withTrick('coffee');
    const { rounds } = run;
    play(run, { do: 'trick', trick: 'coffee' });
    expect(run.rounds).toBe(rounds + 1);
  });

  it('alarm clock: the pictures on the table go back into her fan', () => {
    const run = withTrick('alarm');
    take(run, 'cat');
    take(run, 'cake');
    play(run, { do: 'trick', trick: 'alarm' });
    expect(run.table.fan).toHaveLength(4);
    expect(run.table.meter.volts).toBe(9);
  });

  it('alarm clock: what you saw in her fan before you see there again, and a bent corner only if stickers count', () => {
    for (const [tonight, open] of [
      [['fullMoon'], 1],
      [['cleanBacks'], 0],
    ] as const) {
      const run = tableWith([]);
      for (const picture of run.pictures) if (tonight[0] === 'cleanBacks') picture.sticker = 'corner';
      Object.assign(run, { tonight, tricks: ['alarm'] });
      dealRound({ run, tell: () => {} });
      run.table.free = false;
      const seen = run.table.fan.findIndex((card) => card.open);
      play(run, { do: 'take', card: seen >= 0 ? seen : run.table.fan.findIndex(({ picture }) => picture) });
      play(run, { do: 'trick', trick: 'alarm' });
      expect(run.table.fan).toHaveLength(7);
      expect(run.table.fan.filter((card) => card.open)).toHaveLength(open);
    }
  });
});
