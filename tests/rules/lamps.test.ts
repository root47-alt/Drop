import { describe, expect, it } from 'vitest';
import { LAMP_IDS, lampKind, type LampId } from '../../src/rules/lamps.ts';
import type { Run } from '../../src/rules/model.ts';
import { dealRound } from '../../src/rules/round.ts';
import { flip, layCards, loseRound, putSticker, tableWith, take, wattsIn, type CardName } from './table.ts';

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

  it('eye bulb: 6 amps for each lie of her eyes, and none for the others', () => {
    const run = tableWith(['eye']);
    layCards(run, 'spool', 'cat', 'key', 'blackout');
    take(run, 'spool', 'eyes');
    expect(meterOf(run)).toEqual([1, 1 + 1 + 6]);
    take(run, 'cat', 'wings');
    expect(meterOf(run)).toEqual([6, 1 + 1 + 6 + 1]);
  });

  it('radio lamp: 20 volts for each lie of her antennae', () => {
    const run = tableWith(['radio']);
    layCards(run, 'spool', 'cat', 'blackout');
    take(run, 'spool', 'antennae');
    expect(meterOf(run)).toEqual([21, 2]);
  });

  it('moth lamp: 3 amps and 1 dust for each lie of her wings', () => {
    const run = tableWith(['moth']);
    layCards(run, 'spool', 'cat', 'blackout');
    take(run, 'spool', 'wings');
    expect([...meterOf(run), run.dust]).toEqual([1, 5, 1]);
  });

  it('lipstick lamp: x1.5 for each lie of her mouth, rounded up', () => {
    const run = tableWith(['lipstick']);
    layCards(run, 'spool', 'cat', 'key', 'blackout');
    take(run, 'cat', 'mouth');
    take(run, 'spool', 'mouth');
    expect(wattsIn(flip(run))).toBe(6 * Math.ceil(3 * 2.25));
  });

  it('strobe: 20 amps when two parts lie about the same card', () => {
    const run = tableWith(['strobe']);
    layCards(run, 'spool', 'cat', 'blackout');
    take(run, 'spool', 'mouth', 'wings');
    expect(meterOf(run)).toEqual([1, 1 + 2 + 20]);
  });

  it('siren: x3 from the fourth lie on', () => {
    for (const [lies, factor] of [
      [3, 1],
      [4, 3],
    ] as const) {
      const run = tableWith(['siren']);
      layCards(run, 'spool', 'cat', 'key', 'blackout');
      take(run, 'spool', 'mouth', 'wings');
      if (lies === 4) take(run, 'key', 'mouth', 'eyes');
      else take(run, 'key', 'mouth');
      expect(wattsIn(flip(run))).toBe(2 * (1 + lies) * factor);
    }
  });

  it('disco ball: x1.5 for each different part', () => {
    const run = tableWith(['disco']);
    layCards(run, 'spool', 'cat', 'key', 'blackout');
    take(run, 'spool', 'mouth', 'wings');
    take(run, 'key', 'mouth');
    expect(wattsIn(flip(run))).toBe(2 * Math.ceil(4 * 2.25));
  });

  it('grow light: 2 more volts for ever after each lie', () => {
    const run = tableWith(['grow']);
    layCards(run, 'spool', 'cat', 'blackout');
    take(run, 'spool', 'mouth', 'wings');
    expect(run.sockets[0]!.grown).toBe(4);
    flip(run);
    expect(run.table.meter.volts).toBe(4);
  });

  it('night light and reading lamp like cards nobody points at', () => {
    const run = tableWith(['ghost', 'banker']);
    layCards(run, 'spool', 'snail', 'key', 'cat', 'cake', 'blackout');
    take(run, 'spool');
    expect(meterOf(run)).toEqual([1 + 8, 1 + 1]);
    take(run, 'snail');
    expect(meterOf(run)).toEqual([2 + 16, 1 + 1 + 2]);
    take(run, 'key', 'mouth'); // the row is over, but a lie is an amp
    expect(meterOf(run)).toEqual([3 + 16, 1 + 1 + 2 + 1]);
    take(run, 'cat');
    expect(meterOf(run)).toEqual([8 + 24, 1 + 1 + 2 + 1 + 1]);
  });

  it('traffic light: 4 amps when quiet and pointed cards take turns', () => {
    const run = tableWith(['traffic']);
    layCards(run, 'spool', 'snail', 'key', 'cat', 'cake', 'blackout');
    take(run, 'spool');
    expect(run.table.meter.amps).toBe(1);
    take(run, 'snail', 'mouth');
    expect(run.table.meter.amps).toBe(1 + 1 + 4);
    take(run, 'key', 'mouth');
    expect(run.table.meter.amps).toBe(1 + 1 + 4 + 1);
    take(run, 'cat');
    expect(run.table.meter.amps).toBe(1 + 1 + 4 + 1 + 4);
  });

  it('cellar lamp and lighthouse reward going deep', () => {
    const run = tableWith(['cellar', 'lighthouse']);
    layCards(run, 'spool', 'snail', 'key', 'lamp', 'cat', 'blackout');
    for (const picture of ['spool', 'snail', 'key'] as const) take(run, picture);
    expect(meterOf(run)).toEqual([3 + 2 + 4, 1]);
    take(run, 'lamp');
    expect(meterOf(run)).toEqual([5 + 2 + 4 + 6, 1 + 5]);
  });

  it('toast bulb: the fourth pair counts twice', () => {
    const run = tableWith(['toast']);
    layCards(run, 'spool', 'snail', 'key', 'cat', 'lamp', 'blackout');
    for (const picture of ['spool', 'snail', 'key', 'cat'] as const) take(run, picture);
    expect(run.table.meter.volts).toBe(3 + 5 + 5);
  });

  it('moon lamp: x3 on top of a jackpot, and nothing without one', () => {
    const jackpot = tableWith(['moon']);
    layCards(jackpot, 'cat', 'blackout');
    expect(wattsIn(take(jackpot, 'cat'))).toBe(5 * 2 * 3);
    expect(wattsAfter(tableWith(['moon']), 'cat')).toBe(5);
  });

  it('egg timer: x4 after exactly three pairs', () => {
    expect(wattsAfter(tableWith(['timer']), 'spool', 'snail')).toBe(2);
    expect(wattsAfter(tableWith(['timer']), 'spool', 'snail', 'key')).toBe(3 * 4);
    expect(wattsAfter(tableWith(['timer']), 'spool', 'snail', 'key', 'lamp')).toBe(5);
  });

  it('doorbell: 20 volts for the first pair only', () => {
    expect(wattsAfter(tableWith(['doorbell']), 'spool', 'snail')).toBe(22);
  });

  it('exit sign: 10 more volts for ever after each switch', () => {
    const run = tableWith(['exit']);
    expect(wattsAfter(run, 'spool')).toBe(1);
    expect(run.table.meter.volts).toBe(10);
  });

  it('lava lamp: 1 amp for each pair of the night', () => {
    const run = tableWith(['lava']);
    run.pairsTonight = 5;
    expect(wattsAfter(run, 'cat')).toBe(5 * (1 + 6));
  });

  it('energy saver and firefly jar love dark sockets', () => {
    expect(meterAfterDealing(['saver'])).toEqual([0, 1 + 2 * 7]);
    expect(wattsAfter(tableWith(['fireflies']), 'cat')).toBe(15);
    expect(wattsAfter(tableWith(['fireflies', 'moon', 'moon', 'moon', 'moon']), 'cat')).toBe(5);
  });

  it('candle bulb: x3 for six rounds, then it is gone', () => {
    const run = tableWith(['candle']);
    for (let round = 1; round <= 5; round++) {
      run.round = 0;
      expect(wattsAfter(run, 'cat'), `round ${round}`).toBe(15);
    }
    run.round = 0;
    run.rounds = 99;
    flipUntilGone(run);
    expect(run.sockets[0]).toBeNull();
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

  it('glass fuse: half the charge still reaches her, and no lamp goes out', () => {
    const run = tableWith(['fuse', 'moon']);
    layCards(run, 'cat', 'spool', 'blackout');
    take(run, 'cat');
    run.table.kissed = [1];
    expect(wattsIn(loseRound(run))).toBe(3);
    expect(run.sockets[1]!.dark).toBe(false);
  });

  it('ship lantern: a lost round leaves its volts to the next one', () => {
    const run = tableWith(['ship']);
    layCards(run, 'cat', 'spool', 'blackout');
    take(run, 'cat');
    loseRound(run);
    expect(run.table.meter.volts).toBe(5);
  });

  it('telephone lamp: x3 after she took a Blackout back', () => {
    const run = tableWith(['phone']);
    layCards(run, 'cat', 'spool', 'blackout');
    run.table.returned = 1;
    take(run, 'cat');
    expect(wattsIn(flip(run))).toBe(15);
  });

  it('gold bulb pays dust, the piggy lamp counts it', () => {
    const run = tableWith(['gold', 'piggy']);
    run.dust = 3;
    layCards(run, 'cat', 'spool', 'blackout');
    take(run, 'cat', 'mouth');
    expect(wattsIn(flip(run))).toBe(5 * (2 + 2 * 5));
    expect(run.dust).toBe(5);
  });

  it('fairy lights do what the lamp on their left does, also in a row', () => {
    expect(wattsAfter(tableWith(['timer', 'fairy', 'fairy']), 'spool', 'snail', 'key')).toBe(3 * 4 ** 3);
    expect(wattsAfter(tableWith(['fairy', 'timer']), 'spool', 'snail', 'key')).toBe(3 * 4);
  });

  it('kissed lamps work twice, and three times beside a heart bulb', () => {
    for (const [lamps, times] of [
      [['timer'], 2],
      [['timer', 'heart'], 3],
    ] as const) {
      const run = tableWith(lamps);
      run.table.kissed = [0];
      expect(wattsAfter(run, 'spool', 'snail', 'key')).toBe(3 * 4 ** times);
    }
  });

  it('twin bulb and prism look at the colours that burn', () => {
    expect(wattsAfter(tableWith(['twin', 'violet', 'violet']), 'cat')).toBe(5 * (1 + 3 * 3));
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
  });

  it('paper lantern: 5 amps for a picture with a sticker', () => {
    const run = tableWith(['lantern']);
    putSticker(run, 'cat', 'glitter');
    expect(wattsAfter(run, 'cat')).toBe(5 * 6);
  });
});

/** Candles burn down when a round is dealt. */
function flipUntilGone(run: Run): void {
  for (let round = 0; round < 3 && run.sockets[0]; round++) wattsAfter(run, 'cat');
}
