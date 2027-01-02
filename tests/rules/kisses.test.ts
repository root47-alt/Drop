import { describe, expect, it } from 'vitest';
import { answersOf } from '../../src/rules/flares.ts';
import { canWorkTwice, isWorthAKiss, kissPrice, socketsForGlass } from '../../src/rules/kisses.ts';
import type { LampId } from '../../src/rules/lamps.ts';
import type { Run } from '../../src/rules/model.ts';
import { startNight } from '../../src/rules/night.ts';
import { dealRound } from '../../src/rules/round.ts';
import { choices, play } from '../../src/rules/run.ts';
import { openShop } from '../../src/rules/shop.ts';
import { layCards, listen, loseRound, putSticker, tableWith } from './table.ts';

const SILENT = { tell: () => {} };

describe('her kiss', () => {
  /** Would she kiss the lamp on the first socket? */
  const wouldKiss = (lamp: LampId, change: (run: Run) => void = () => {}): boolean => {
    const run = tableWith([lamp]);
    layCards(run, 'spool', 'cat', 'blackout');
    change(run);
    return isWorthAKiss(run, 0);
  };

  it('never lands on a lamp for which working twice means nothing', () => {
    for (const lamp of ['fuse', 'heart', 'kisses', 'bag', 'keyhole', 'rainbow', 'genie'] as const)
      expect(wouldKiss(lamp), lamp).toBe(false);
    for (const lamp of ['warm', 'toast', 'cuckoo', 'plasma', 'ufo', 'candle'] as const)
      expect(wouldKiss(lamp), lamp).toBe(true);
  });

  it('never lands on a lamp that can do nothing in this round', () => {
    const silent: [LampId, (run: Run) => void][] = [
      ['eye', (run) => run.tonight.push('eyesShut')],
      ['radio', (run) => run.tonight.push('flatAntennae')],
      ['moth', (run) => run.tonight.push('foldedWings')],
      ['phone', (run) => run.tonight.push('earsShut')],
      ['sparkler', (run) => (run.round = 1)],
      ['emergency', (run) => (run.round = 1)],
      ['sunrise', (run) => (run.round = 0)],
      ['black', (run) => (run.table.free = false)],
      ['cat', (run) => layCards(run, 'spool', 'cake', 'blackout')],
      ['dollhouse', (run) => layCards(run, 'cat', 'cake', 'blackout')],
      ['lantern', () => {}],
      ['prism', () => {}],
      ['piggy', (run) => (run.dust = 0)],
      ['gold', (run) => (run.night = 6)],
      ['cone', (run) => (run.pastRules = [])],
      ['tophat', (run) => (run.tricks = [])],
      ['ship', () => {}],
      ['fairy', () => {}],
    ];
    for (const [lamp, change] of silent) expect(wouldKiss(lamp, change), lamp).toBe(false);
  });

  it('lands on the same lamps when they have something to do', () => {
    const awake: [LampId, (run: Run) => void][] = [
      ['eye', () => {}],
      ['phone', (run) => (run.tricks = ['letter'])],
      ['sparkler', (run) => (run.round = 0)],
      ['emergency', (run) => (run.round = run.rounds - 1)],
      ['black', (run) => (run.table.free = true)],
      ['cat', () => {}],
      ['lantern', (run) => putSticker(run, 'cat', 'star')],
      ['piggy', (run) => (run.dust = 3)],
      ['ship', (run) => (run.sockets[0]!.grown = 10)],
      ['fireflies', () => {}],
      ['saver', () => {}],
    ];
    for (const [lamp, change] of awake) expect(wouldKiss(lamp, change), lamp).toBe(true);
  });

  it('asks a mirror and fairy lights what they copy', () => {
    const run = tableWith(['warm', 'fairy', 'fuse', 'fairy', null, 'mirror', 'warm']);
    const inviting = run.sockets.flatMap((_, socket) => (isWorthAKiss(run, socket) ? [socket] : []));
    expect(inviting).toEqual([0, 1, 5, 6]);
  });

  /** How many lamps she kisses in the first rounds of a night with these ones. */
  function kissesIn(lamps: LampId[], change: (run: Run) => void = () => {}): number[] {
    const run = tableWith(lamps);
    change(run);
    return Array.from({ length: 4 }, () => {
      dealRound({ run, ...SILENT });
      return run.table.kissed.length;
    });
  }

  it('is there once in every round, and one more time for a kissed bulb, for a mirror beside it and in a kissy night', () => {
    const others: LampId[] = ['warm', 'red', 'rose', 'mint', 'violet'];
    expect(kissesIn(others)).toEqual([1, 1, 1, 1]);
    expect(kissesIn(['kisses', ...others])).toEqual([2, 2, 2, 2]);
    expect(kissesIn(['mirror', 'kisses', ...others])).toEqual([3, 3, 3, 3]);
    expect(kissesIn(['kisses', ...others], (run) => (run.tonight = ['kissyNight']))).toEqual([3, 3, 3, 3]);
  });

  it('stays on a lamp if she has promised more kisses than there are other lamps', () => {
    expect(kissesIn(['warm', 'red'], (run) => (run.tonight = ['kissyNight']))).toEqual([2, 2, 2, 2]);
    expect(kissesIn(['kisses', 'warm', 'red', 'rose'])).toEqual([2, 2, 2, 2]);
  });
});

describe('a kiss under glass', () => {
  function shopAfterTheWeek(lamps: LampId[], dust = 99): Run {
    const run = tableWith(lamps);
    Object.assign(run, { night: 7, dust });
    run.stats.won = true;
    openShop({ run, ...SILENT });
    return run;
  }

  const buy = (run: Run, socket = 0): void => void play(run, { do: 'buy kiss', socket });

  it('is sold only after the week, one every evening, and dearer every time', () => {
    const run = tableWith(['warm']);
    openShop({ run, ...SILENT });
    expect(run.shop!.hasKiss).toBe(false);

    const later = shopAfterTheWeek(['warm', 'red']);
    expect(later.shop!.hasKiss).toBe(true);
    expect(kissPrice(later)).toBe(10);
    expect(listen((tell) => play(later, { do: 'buy kiss', socket: 1 }, tell))).toEqual([
      { type: 'kiss under glass', socket: 1, lamp: 'red' },
    ]);
    expect(later.dust).toBe(89);
    expect(choices(later).some((choice) => choice.do === 'buy kiss')).toBe(false);
    openShop({ run: later, ...SILENT });
    expect(kissPrice(later)).toBe(14);
    expect(choices(later).filter((choice) => choice.do === 'buy kiss')).toEqual([
      { do: 'buy kiss', socket: 0 },
    ]);
  });

  it('cannot be bought without dust', () => {
    expect(choices(shopAfterTheWeek(['warm'], 9)).some((choice) => choice.do === 'buy kiss')).toBe(false);
  });

  it('fits on every lamp, because she cannot take it then, but some of them work as before', () => {
    const lamps: LampId[] = ['fuse', 'heart', 'genie', 'fairy'];
    expect(socketsForGlass(shopAfterTheWeek(lamps))).toEqual([0, 1, 2, 3]);
    expect(lamps.filter(canWorkTwice)).toEqual(['genie', 'fairy']);
  });

  it('works twice for good, and three times with a heart bulb', () => {
    const run = shopAfterTheWeek(['warm', 'red']);
    buy(run);
    expect([answersOf(run, 0), answersOf(run, 1)]).toEqual([2, 1]);
    run.sockets[2] = { id: 'heart', dark: false, grown: 0 };
    expect(answersOf(run, 0)).toBe(3);
  });

  it('is nothing that she can kiss again, put out or take home', () => {
    const run = shopAfterTheWeek(['chandelier', 'warm', 'red']);
    buy(run);
    run.shop = null;
    startNight({ run, ...SILENT });
    for (let round = 0; round < 3; round++) {
      expect(run.table.kissed).not.toContain(0);
      loseRound(run);
      expect(run.sockets[0]!.dark).toBe(false);
    }
    const events = loseRound(run);
    const sober = events.find((event) => event.type === 'still sober');
    expect(sober).toBeDefined();
    expect(run.sockets[0]).toMatchObject({ id: 'chandelier', underGlass: true });
  });

  it('keeps a candle from burning down, and a taped bulb from breaking', () => {
    const run = shopAfterTheWeek(['candle', 'taped']);
    buy(run, 0);
    run.shop!.hasKiss = true;
    buy(run, 1);
    for (let round = 0; round < 6; round++) dealRound({ run, ...SILENT });
    loseRound(run);
    expect(run.sockets.slice(0, 2)).toMatchObject([
      { id: 'candle', grown: 4 },
      { id: 'taped', dark: false },
    ]);
  });

  it('gives the magic oil lamp twice its dust every night', () => {
    const run = shopAfterTheWeek(['genie']);
    buy(run);
    const { dust } = run;
    run.tomorrow = [];
    startNight({ run, ...SILENT });
    expect(run.dust).toBe(dust + 6);
  });
});
