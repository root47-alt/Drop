import { describe, expect, it } from 'vitest';
import { LAMP_IDS, lampKind, type LampId } from '../../src/rules/lamps.ts';
import { PARTS, type Part, type Run } from '../../src/rules/model.ts';
import { startNight } from '../../src/rules/night.ts';
import { dealRound } from '../../src/rules/round.ts';
import { play } from '../../src/rules/run.ts';
import { openShop, rerollPrice } from '../../src/rules/shop.ts';
import { allFreshSlips } from '../../src/rules/slips.ts';
import {
  flip,
  layCards,
  letPoint,
  listen,
  loseRound,
  putSticker,
  say,
  tableWith,
  take,
  wattsIn,
  type CardName,
} from './table.ts';

const SILENT = () => {};
const meterOf = (run: Run) => [run.table.meter.volts, run.table.meter.amps];

/** A new round with these lamps: what the meter shows before the first card. */
function meterAfterDealing(lamps: (LampId | null)[], change: (run: Run) => void = SILENT): number[] {
  const run = tableWith(lamps);
  change(run);
  run.stats.rounds = 0; // no kisses
  dealRound({ run, tell: SILENT });
  return meterOf(run);
}

/** Takes the pictures one after another, nobody points, then flips the switch. */
function wattsAfter(run: Run, ...pictures: CardName[]): number {
  layCards(run, 'spool', 'snail', 'key', 'lamp', 'teacup', 'cat', 'blackout');
  for (const picture of pictures) take(run, picture);
  return wattsIn(flip(run));
}

describe('what stands on the box of a lamp is true', () => {
  it('every lamp has a name and a sentence in both languages, and a price', () => {
    for (const id of LAMP_IDS) {
      const { name, text, price } = lampKind(id);
      for (const language of ['en', 'es'] as const) {
        expect(name[language].length, id).toBeGreaterThan(2);
        expect(text[language].length, id).toBeLessThanOrEqual(90);
      }
      expect(price, id).toBeGreaterThan(0);
    }
  });

  it('plain bulbs start a round with 4 volts', () => {
    expect(meterAfterDealing(['warm', 'red'])).toEqual([8, 1]);
  });

  it('a pair brings the volts of its picture', () => {
    const run = tableWith([]);
    expect(wattsAfter(run, 'spool', 'cat')).toBe(1 + 5);
  });

  it('eye bulb: 10 amps for each lie of her eyes, and none for the others', () => {
    const run = tableWith(['eye']);
    layCards(run, 'spool', 'cat', 'key', 'blackout');
    take(run, 'spool', 'eyes');
    expect(meterOf(run)).toEqual([1, 1 + 1 + 10]);
    take(run, 'cat', 'wings'); // the second lie in a row: 2 amps
    expect(meterOf(run)).toEqual([6, 1 + 1 + 10 + 2]);
  });

  it('radio lamp: 20 volts for each lie of her antennae', () => {
    const run = tableWith(['radio']);
    layCards(run, 'spool', 'cat', 'blackout');
    take(run, 'spool', 'antennae');
    expect(meterOf(run)).toEqual([21, 2]);
  });

  it('moth lamp: 6 amps and 1 dust for each lie of her wings', () => {
    const run = tableWith(['moth']);
    layCards(run, 'spool', 'cat', 'blackout');
    take(run, 'spool', 'wings');
    expect([...meterOf(run), run.dust]).toEqual([1, 1 + 1 + 6, 1]);
  });

  it('lipstick lamp: multiplies by the lies of her mouth, from two on', () => {
    const run = tableWith(['lipstick']);
    layCards(run, 'spool', 'cat', 'key', 'blackout');
    take(run, 'cat', 'mouth');
    take(run, 'spool', 'mouth');
    expect(wattsIn(flip(run))).toBe(6 * (1 + 1 + 2) * 2);
    layCards(run, 'spool', 'cat', 'blackout');
    run.inARow = 0;
    take(run, 'cat', 'mouth');
    expect(wattsIn(flip(run))).toBe(5 * (1 + 1));
  });

  it('neon bolt: 3 amps for each lie', () => {
    const run = tableWith(['neon']);
    layCards(run, 'spool', 'cat', 'blackout');
    take(run, 'spool', 'mouth', 'wings');
    expect(meterOf(run)).toEqual([1, 1 + 1 + 2 + 3 + 3]);
  });

  it('strobe: 30 amps when two parts lie about the same card', () => {
    const run = tableWith(['strobe']);
    layCards(run, 'spool', 'cat', 'blackout');
    take(run, 'spool', 'mouth', 'wings');
    expect(meterOf(run)).toEqual([1, 1 + 1 + 2 + 30]);
  });

  it('siren: x3 from the fifth lie on', () => {
    const wattsWith = (...last: Part[]): number => {
      const run = tableWith(['siren']);
      layCards(run, 'spool', 'cat', 'key', 'cake', 'blackout');
      take(run, 'spool', 'mouth', 'wings');
      take(run, 'key', 'mouth', 'eyes');
      take(run, 'cat', ...last);
      return wattsIn(flip(run));
    };
    expect(wattsWith()).toBe(7 * (1 + 1 + 2 + 3 + 4));
    expect(wattsWith('wings')).toBe(7 * (1 + 1 + 2 + 3 + 4 + 5) * 3);
  });

  it('disco ball: x2 for three different parts, x4 for all four', () => {
    const wattsWith = (...liars: Part[]): number => {
      const run = tableWith(['disco']);
      layCards(run, 'spool', 'cat', 'key', 'blackout');
      take(run, 'spool', 'mouth', 'mouth');
      run.table.meter = { volts: 0, amps: 1 };
      run.inARow = 0;
      take(run, 'cat', ...liars);
      return wattsIn(flip(run));
    };
    expect(wattsWith('eyes')).toBe(5 * 2);
    expect(wattsWith('eyes', 'wings')).toBe(5 * (1 + 1 + 2) * 2);
    expect(wattsWith('eyes', 'wings', 'antennae')).toBe(5 * (1 + 1 + 2 + 3) * 4);
  });

  it('spotlight: 12 amps for the same part twice in a row, both in one round', () => {
    const run = tableWith(['spot']);
    layCards(run, 'spool', 'cat', 'key', 'cake', 'blackout');
    take(run, 'spool', 'eyes');
    take(run, 'cat', 'eyes');
    expect(run.table.meter.amps).toBe(1 + 1 + 2 + 12);
    take(run, 'key', 'wings');
    expect(run.table.meter.amps).toBe(1 + 1 + 2 + 12 + 3);
    flip(run);
    layCards(run, 'spool', 'cat', 'blackout');
    take(run, 'spool', 'wings'); // the fourth lie in a row, but the first one of this round
    expect(run.table.meter.amps).toBe(1 + 4);
  });

  it('grow light: 1 more volt for ever after each lie', () => {
    const run = tableWith(['grow']);
    layCards(run, 'spool', 'cat', 'blackout');
    take(run, 'spool', 'mouth', 'wings');
    expect(run.sockets[0]!.grown).toBe(2);
    flip(run);
    expect(run.table.meter.volts).toBe(2);
  });

  it('night light and reading lamp like cards nobody points at', () => {
    const run = tableWith(['ghost', 'banker']);
    layCards(run, 'spool', 'snail', 'key', 'cat', 'cake', 'blackout');
    take(run, 'spool');
    expect(meterOf(run)).toEqual([1 + 16, 1 + 3]);
    take(run, 'snail');
    expect(meterOf(run)).toEqual([2 + 32, 1 + 3 + 6]);
    take(run, 'key', 'mouth'); // the row is over, but a lie is an amp
    expect(meterOf(run)).toEqual([3 + 32, 1 + 3 + 6 + 1]);
    take(run, 'cat');
    expect(meterOf(run)).toEqual([8 + 48, 1 + 3 + 6 + 1 + 3]);
  });

  it('traffic light: 8 amps when quiet and pointed cards take turns', () => {
    const run = tableWith(['traffic']);
    layCards(run, 'spool', 'snail', 'key', 'cat', 'cake', 'blackout');
    take(run, 'spool');
    expect(run.table.meter.amps).toBe(1);
    take(run, 'snail', 'mouth');
    expect(run.table.meter.amps).toBe(1 + 1 + 8);
    take(run, 'key', 'mouth');
    expect(run.table.meter.amps).toBe(1 + 1 + 8 + 2);
    take(run, 'cat');
    expect(run.table.meter.amps).toBe(1 + 1 + 8 + 2 + 8);
  });

  it('cellar lamp and lighthouse reward going deep', () => {
    const run = tableWith(['cellar', 'lighthouse']);
    layCards(run, 'spool', 'snail', 'key', 'lamp', 'cat', 'blackout');
    for (const picture of ['spool', 'snail', 'key'] as const) take(run, picture);
    expect(meterOf(run)).toEqual([3 + 2 + 4, 1]);
    take(run, 'lamp');
    expect(meterOf(run)).toEqual([5 + 2 + 4 + 6, 1 + 5]);
  });

  it('toast bulb: the fourth pair counts three times', () => {
    const run = tableWith(['toast']);
    layCards(run, 'spool', 'snail', 'key', 'cat', 'lamp', 'blackout');
    for (const picture of ['spool', 'snail', 'key', 'cat'] as const) take(run, picture);
    expect(run.table.meter.volts).toBe(3 + 5 + 5 + 5);
  });

  it('moon lamp: x2 on top of a jackpot, and nothing without one', () => {
    const jackpot = tableWith(['moon']);
    layCards(jackpot, 'cat', 'blackout');
    expect(wattsIn(take(jackpot, 'cat'))).toBe(5 * 2 * 2);
    expect(wattsAfter(tableWith(['moon']), 'cat')).toBe(5);
  });

  it('egg timer: x4 after exactly as many pairs as it shows', () => {
    const showing = (number: number): Run => {
      const run = tableWith(['timer']);
      run.sockets[0]!.grown = number;
      return run;
    };
    expect(wattsAfter(showing(3), 'spool', 'snail')).toBe(2);
    expect(wattsAfter(showing(3), 'spool', 'snail', 'key')).toBe(3 * 4);
    expect(wattsAfter(showing(3), 'spool', 'snail', 'key', 'lamp')).toBe(5);
    expect(wattsAfter(showing(2), 'spool', 'snail')).toBe(2 * 4);
  });

  it('egg timer: every round it shows a number at which one can flip the switch and has no jackpot yet', () => {
    const numbersOf = (change: (run: Run) => void): number[] => {
      const seen = new Set<number>();
      for (let seed = 1; seed <= 60; seed++) {
        const run = tableWith(['timer'], seed);
        change(run);
        const events = listen((tell) => dealRound({ run, tell }));
        expect(events).toContainEqual(expect.objectContaining({ type: 'lamp', socket: 0 }));
        expect(run.sockets[0]!.grown).toBe(run.table.timer);
        seen.add(run.table.timer);
      }
      return [...seen].sort();
    };
    expect(numbersOf(SILENT)).toEqual([2, 3, 4, 5]);
    expect(numbersOf((run) => (run.tonight = ['handOnSwitch']))).toEqual([4, 5]);
  });

  it('egg timer: it keeps its word also when a box of bulbs lights it again in the middle of a round', () => {
    const run = tableWith(['timer']);
    run.sockets[0]!.grown = 3;
    run.sockets[0]!.dark = true;
    dealRound({ run, tell: SILENT });
    run.table.timer = 5; // what it would show if it had burned when the round began
    run.tricks = ['box'];
    play(run, { do: 'trick', trick: 'box' });
    expect([run.sockets[0]!.dark, run.sockets[0]!.grown]).toEqual([false, 3]);
    expect(wattsAfter(run, 'spool', 'snail', 'key')).toBe(3 * 4);
  });

  it('doorbell: 20 volts for the first pair only', () => {
    expect(wattsAfter(tableWith(['doorbell']), 'spool', 'snail')).toBe(22);
  });

  it('exit sign: 10 more volts for ever after each switch', () => {
    const run = tableWith(['exit']);
    expect(wattsAfter(run, 'spool')).toBe(1);
    expect(run.table.meter.volts).toBe(10);
  });

  it('lava lamp: 2 amps for each pair of the night', () => {
    const run = tableWith(['lava']);
    run.pairsTonight = 5;
    expect(wattsAfter(run, 'cat')).toBe(5 * (1 + 2 * 6));
  });

  it('energy saver and firefly jar love dark sockets', () => {
    expect(meterAfterDealing(['saver'])).toEqual([0, 1 + 4 * 7]);
    expect(wattsAfter(tableWith(['fireflies', 'moon', 'moon', 'moon']), 'cat')).toBe(5 * 3);
    expect(wattsAfter(tableWith(['fireflies', 'moon', 'moon', 'moon', 'moon']), 'cat')).toBe(5);
  });

  it('candle bulb: x3 for four rounds, then it is gone', () => {
    const run = tableWith(['candle']);
    for (const left of [3, 2, 1]) {
      run.round = 0;
      expect(wattsAfter(run, 'cat')).toBe(15);
      expect(run.sockets[0]!.grown).toBe(left);
    }
    run.round = 0;
    expect(wattsAfter(run, 'cat')).toBe(15);
    expect(run.sockets[0]).toBeNull();
  });

  it('candle bulb: a lost round is a round, but while it is out it does not burn down', () => {
    const run = tableWith(['candle']);
    loseRound(run);
    expect(run.sockets[0]!.grown).toBe(3);
    run.sockets[0]!.dark = true;
    loseRound(run);
    expect(run.sockets[0]!.grown).toBe(3);
  });

  it('taped bulb: x2, and a lost round breaks it', () => {
    const run = tableWith(['taped']);
    expect(wattsAfter(run, 'cat')).toBe(10);
    loseRound(run);
    expect(run.sockets[0]).toBeNull();
  });

  it('battery and spark bulb grow when things go wrong', () => {
    const run = tableWith(['battery', 'spark']);
    loseRound(run);
    expect(run.sockets.slice(0, 2).map((lamp) => lamp!.grown)).toEqual([8, 2]);
    expect(meterOf(run)).toEqual([8, 3]);
  });

  it('spark bulb: you have taken a Blackout as well if it was free, or if an umbrella or a UFO keeps it off', () => {
    const withThe = (change: (run: Run) => void): number[] => {
      const run = tableWith(['spark', 'ufo']);
      layCards(run, 'cat', 'spool', 'blackout');
      change(run);
      take(run, 'blackout');
      expect(run.phase).toBe('card');
      return [run.sockets[0]!.grown, run.stats.blackouts];
    };
    expect(withThe((run) => (run.table.free = true))).toEqual([2, 1]);
    expect(withThe((run) => (run.table.magic.umbrella = true))).toEqual([2, 1]);
    expect(withThe(SILENT)).toEqual([2, 1]);
  });

  it('safety bulb: half the charge still reaches her, and no lamp goes out', () => {
    const run = tableWith(['fuse', 'moon']);
    layCards(run, 'cat', 'spool', 'blackout');
    take(run, 'cat');
    run.table.kissed = [1];
    expect(wattsIn(loseRound(run))).toBe(3);
    expect(run.sockets[1]!.dark).toBe(false);
  });

  it('safety bulb: the lamps that wait for the switch count as well', () => {
    const run = tableWith(['fuse', 'candle']);
    run.table.meter = { volts: 10, amps: 2 };
    expect(wattsIn(loseRound(run))).toBe((10 * 2 * 3) / 2);
  });

  it('ship lantern: the round after a lost one starts with twice its volts', () => {
    const run = tableWith(['ship']);
    layCards(run, 'cat', 'spool', 'blackout');
    take(run, 'cat');
    loseRound(run);
    expect(run.table.meter.volts).toBe(2 * 5);
  });

  it('telephone lamp: x3 after she took a Blackout back, but not for the free one', () => {
    const wattsWith = (free: boolean): number => {
      const run = tableWith(['phone']);
      layCards(run, 'cat', 'spool', 'blackout');
      run.table.free = free;
      take(run, 'blackout');
      if (!free) say(run, 'right');
      take(run, 'cat');
      run.table.pairs = 2;
      return wattsIn(flip(run));
    };
    expect([wattsWith(false), wattsWith(true)]).toEqual([15, 5]);
  });

  it('gold bulb pays dust, the piggy lamp counts it', () => {
    const run = tableWith(['gold', 'piggy']);
    run.dust = 3;
    layCards(run, 'cat', 'spool', 'blackout');
    take(run, 'cat', 'mouth');
    expect(wattsIn(flip(run))).toBe(5 * (2 + 4 * 5));
    expect(run.dust).toBe(5);
  });

  it('fairy lights do what the lamp on their left does, also in a row', () => {
    expect(wattsAfter(tableWith(['candle', 'fairy', 'fairy']), 'cat')).toBe(5 * 3 ** 3);
    expect(wattsAfter(tableWith(['fairy', 'candle']), 'cat')).toBe(5 * 3);
  });

  it('kissed lamps work twice, and three times beside a heart bulb', () => {
    for (const [lamps, times] of [
      [['candle'], 2],
      [['candle', 'heart'], 3],
    ] as const) {
      const run = tableWith(lamps);
      run.table.kissed = [0];
      expect(wattsAfter(run, 'cat')).toBe(5 * 3 ** times);
    }
  });

  it('twin bulb and prism look at the colours that burn', () => {
    expect(wattsAfter(tableWith(['twin', 'violet', 'violet']), 'cat')).toBe(5 * (1 + 6 * 3));
    expect(wattsAfter(tableWith(['prism', 'red', 'rose', 'mint', 'violet']), 'cat')).toBe(15);
    expect(wattsAfter(tableWith(['prism', 'red', 'rose', 'mint']), 'cat')).toBe(5);
  });

  it('snow globe: a third of the volts stays', () => {
    const run = tableWith(['globe']);
    layCards(run, 'cat', 'cake', 'spool', 'blackout');
    take(run, 'cat');
    take(run, 'cake');
    flip(run);
    expect(run.table.meter.volts).toBe(3);
    // It has kept them for this round, and not for the one after it: also if this one is over before the first pair.
    loseRound(run);
    expect([run.sockets[0]!.grown, run.table.meter.volts]).toEqual([0, 0]);
  });

  it('paper lantern: 10 amps for a picture with a sticker', () => {
    const run = tableWith(['lantern']);
    putSticker(run, 'cat', 'glitter');
    expect(wattsAfter(run, 'cat')).toBe(5 * 11);
  });
});

describe('luck, places and favourite pictures', () => {
  it('dice lamp: about one pair in four doubles the amps', () => {
    let doubled = 0;
    for (let seed = 0; seed < 400; seed++) {
      const run = tableWith(['dice'], seed);
      layCards(run, 'spool', 'cat', 'blackout');
      take(run, 'spool');
      if (run.table.meter.amps === 2) doubled++;
    }
    expect(doubled).toBeGreaterThan(70);
    expect(doubled).toBeLessThan(130);
  });

  it('arrow sign: 4 amps for a card at either end, none in the middle', () => {
    const run = tableWith(['arrow']);
    layCards(run, 'spool', 'cat', 'key', 'blackout');
    take(run, 'cat');
    expect(run.table.meter.amps).toBe(1);
    layCards(run, 'spool', 'key', 'blackout');
    take(run, 'spool');
    expect(run.table.meter.amps).toBe(1 + 4);
    layCards(run, 'key', 'blackout', 'teacup');
    take(run, 'teacup');
    expect(run.table.meter.amps).toBe(1 + 4 + 4);
  });

  it('dollhouse: 10 amps for each small pair', () => {
    const run = tableWith(['dollhouse']);
    expect(wattsAfter(run, 'spool', 'cat', 'key')).toBe(7 * 21);
  });

  it('cat lamp: the cats triple the amps', () => {
    const run = tableWith(['cat']);
    expect(wattsAfter(run, 'spool', 'cat')).toBe(6 * 3);
  });

  it('cuckoo clock: every third pair of the night counts twice', () => {
    const run = tableWith(['cuckoo']);
    run.pairsTonight = 1;
    expect(wattsAfter(run, 'spool', 'cat')).toBe(1 + 5 + 5);
  });
});

describe('what she says', () => {
  it('ring light: 4 amps for each tag that told the truth', () => {
    const run = tableWith(['ring']);
    layCards(run, 'spool', 'cat', 'key', 'blackout');
    letPoint(run, ['eyes', 3], ['wings', 0]);
    run.stats.rounds = 0;
    play(run, { do: 'take', card: 1 });
    expect(meterOf(run)).toEqual([5, 1 + 4]);
  });

  it('pumpkin lantern: x4 with one lie at most', () => {
    const wattsWith = (...lies: Part[]): number => {
      const run = tableWith(['pumpkin']);
      layCards(run, 'spool', 'cat', 'blackout');
      take(run, 'cat', ...lies);
      return wattsIn(flip(run));
    };
    expect(wattsWith()).toBe(5 * 1 * 4);
    expect(wattsWith('wings')).toBe(5 * 2 * 4);
    expect(wattsWith('wings', 'mouth')).toBe(5 * (1 + 1 + 2));
  });

  it('microphone: 10 volts more for every word that works', () => {
    const run = tableWith(['microphone']);
    layCards(run, 'spool', 'cat', 'blackout');
    take(run, 'cat');
    take(run, 'blackout');
    play(run, { do: 'say', word: run.table.rightWord });
    expect(run.sockets[0]!.grown).toBe(10);
  });
});

describe('early and late in the night', () => {
  it('sparkler: x3 in the first round only', () => {
    const run = tableWith(['sparkler']);
    run.round = 0;
    expect(wattsAfter(run, 'cat')).toBe(15);
    expect(run.round).toBe(1);
    expect(wattsAfter(run, 'cat')).toBe(5);
  });

  it('emergency light: x3 in the last round only', () => {
    const run = tableWith(['emergency']);
    run.round = 2;
    expect(wattsAfter(run, 'cat')).toBe(5);
    expect(wattsAfter(run, 'cat')).toBe(15);
  });

  it('bicycle lamp: 2 amps for every round you did not need', () => {
    const run = tableWith(['bicycle']);
    run.round = 0;
    run.limit = 5;
    wattsAfter(run, 'cat');
    expect(run.phase).toBe('shop');
    expect(run.sockets[0]!.grown).toBe(2 * 3);
  });

  it('bus lamp: 3 amps more after every good round, nothing after a lost one', () => {
    const run = tableWith(['bus']);
    wattsAfter(run, 'cat');
    expect(run.sockets[0]!.grown).toBe(3);
    loseRound(run);
    expect(run.sockets[0]!.grown).toBe(0);
  });
});

describe('collecting', () => {
  it('star projector: 3 amps more for every jackpot', () => {
    const run = tableWith(['stars']);
    layCards(run, 'cat', 'blackout');
    take(run, 'cat');
    expect(run.sockets[0]!.grown).toBe(3);
  });

  it('top hat: 6 amps more for every trick', () => {
    const run = tableWith(['tophat']);
    run.tricks = ['plugs', 'gloves'];
    play(run, { do: 'trick', trick: 'plugs' });
    play(run, { do: 'trick', trick: 'gloves' });
    expect(run.sockets[0]!.grown).toBe(12);
  });

  it('road works lamp: 8 amps for every house rule', () => {
    const run = tableWith(['cone']);
    run.pastRules = ['fullMoon', 'bow'];
    expect(wattsAfter(run, 'cat')).toBe(5 * (1 + 2 * 8));
  });

  it('magic oil lamp: 3 dust every night', () => {
    const run = tableWith(['genie']);
    startNight({ run, tell: SILENT });
    expect(run.dust).toBe(3);
  });

  it('plasma ball: dust for too much light counts twice', () => {
    const dustAfterTwiceTheLimit = (lamp: LampId): number => {
      const run = tableWith([lamp]);
      run.round = run.rounds - 1;
      run.limit = 2;
      wattsAfter(run, 'cat');
      return run.dust;
    };
    expect(dustAfterTwiceTheLimit('warm')).toBe(4 + 1);
    expect(dustAfterTwiceTheLimit('plasma')).toBe(4 + 2);
  });

  it('shop sign: the first look at other goods is free', () => {
    const priceWith = (lamp: LampId): number => {
      const run = tableWith([lamp]);
      openShop({ run, tell: SILENT });
      return rerollPrice(run);
    };
    expect([priceWith('warm'), priceWith('bag')]).toEqual([1, 0]);
  });

  it('shop sign: it works every evening, also if she has kept her finger on it all night', () => {
    const run = tableWith(['bag', 'warm']);
    run.tonight = ['stickyFinger'];
    openShop({ run, tell: SILENT });
    expect(rerollPrice(run)).toBe(0);
  });
});

describe('lamps that bend the rules', () => {
  it('chandelier: 4 amps for each lamp that burns', () => {
    const run = tableWith(['chandelier', 'ghost', null, 'spot']);
    run.sockets[1]!.dark = true;
    expect(wattsAfter(run, 'cat')).toBe(5 * 9);
  });

  it('transformer: 1 amp for every 2 volts', () => {
    const run = tableWith(['transformer']);
    layCards(run, 'spool', 'cat', 'blackout');
    run.table.meter = { volts: 14, amps: 1 };
    take(run, 'cat');
    expect(wattsIn(flip(run))).toBe(19 * (1 + 9));
  });

  describe('UFO', () => {
    /** Takes the Blackout until it stays with you, and says who has saved you before that. */
    function saviours(run: Run): (number | null)[] {
      run.stats.rounds = 0; // she does not kiss anything yet
      startNight({ run, tell: SILENT });
      const saved: (number | null)[] = [];
      while (run.phase === 'card') {
        run.table.free = false;
        layCards(run, 'spool', 'cat', 'blackout');
        for (const event of take(run, 'blackout')) if (event.type === 'umbrella') saved.push(event.socket);
      }
      return saved;
    }

    it('takes one Blackout back every night, and only one', () => {
      const run = tableWith([null, 'ufo']);
      expect(saviours(run)).toEqual([1]);
      run.phase = 'card';
      expect(saviours(run)).toEqual([1]);
    });

    it('flies twice with a kiss on it, or with a lamp that does the same', () => {
      const run = tableWith(['ufo']);
      run.sockets[0]!.underGlass = true;
      expect(saviours(run)).toEqual([0, 0]);
      expect(saviours(tableWith(['ufo', 'fairy']))).toEqual([0, 0]);
    });

    it('waits as long as the umbrella on a picture is open', () => {
      const run = tableWith(['ufo']);
      startNight({ run, tell: SILENT });
      run.table.free = false;
      run.table.magic.umbrella = true;
      layCards(run, 'spool', 'cat', 'blackout');
      expect(take(run, 'blackout')).toContainEqual({ type: 'umbrella', socket: null });
      expect(run.sockets[0]!.grown).toBe(0);
    });

    it('makes the telephone lamp ring: she has taken a Blackout back', () => {
      const run = tableWith(['ufo', 'phone']);
      layCards(run, 'spool', 'cat', 'blackout');
      take(run, 'blackout');
      layCards(run, 'spool', 'cat', 'blackout');
      run.table.meter = { volts: 10, amps: 1 };
      run.table.pairs = 2;
      expect(wattsIn(flip(run))).toBe(10 * 3);
    });
  });

  it('vanity mirror: does what the lamp on its right does', () => {
    expect(meterAfterDealing(['mirror', 'warm'])).toEqual([8, 1]);
    expect(meterAfterDealing(['mirror', 'mirror', 'warm'])).toEqual([12, 1]);
    expect(meterAfterDealing(['warm', 'mirror'])).toEqual([4, 1]);
  });

  it('a mirror and fairy lights that look at each other do nothing', () => {
    expect(meterAfterDealing(['mirror', 'fairy', 'warm'])).toEqual([4, 1]);
    expect(meterAfterDealing(['warm', 'fairy', 'mirror', 'warm'])).toEqual([16, 1]);
  });

  describe('keyhole', () => {
    const openIn = (run: Run): (string | undefined)[] => {
      dealRound({ run, tell: SILENT });
      return run.table.fan.flatMap(({ picture, open }) => (open ? [picture?.id] : []));
    };

    it('two pictures lie open in every round, and two more with a mirror beside it', () => {
      expect(openIn(tableWith(['keyhole']))).toHaveLength(2);
      const four = openIn(tableWith(['mirror', 'keyhole']));
      expect(four).toHaveLength(4);
      expect(four).not.toContain(undefined);
    });

    it('does not waste its look on a picture with a bent corner: that one lies open anyway', () => {
      for (let seed = 1; seed <= 30; seed++) {
        const run = tableWith(['keyhole'], seed);
        putSticker(run, 'cat', 'corner');
        const open = openIn(run);
        const isCatInHerFan = run.table.fan.some(({ picture }) => picture?.id === 'cat');
        expect(open.length).toBe(isCatInHerFan ? 3 : 2);
      }
    });
  });

  it('rainbow bulb: a light in every colour, and one more lie for every part', () => {
    expect(wattsAfter(tableWith(['prism', 'rainbow']), 'cat')).toBe(15);
    expect(wattsAfter(tableWith(['twin', 'rainbow', 'rose']), 'cat')).toBe(5 * 13);
    const plain = allFreshSlips(tableWith([]));
    const colourful = allFreshSlips(tableWith(['rainbow']));
    for (const part of PARTS) expect(colourful[part].lies).toBe(plain[part].lies + 1);
  });
});
