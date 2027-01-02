import { describe, expect, test } from 'vitest';
import type { LampId } from '../../src/rules/lamps.ts';
import type { Run } from '../../src/rules/model.ts';
import { newLamp } from '../../src/rules/shop.ts';
import { counterOf, growthAtWatts, growthOf, isFull } from '../../src/table/growth.ts';
import { layCards, tableWith, take } from '../rules/table.ts';

describe('what has become of a lamp', () => {
  test('a lamp that collects says how much, and of what', () => {
    expect(growthOf({ id: 'grow', grown: 7 })).toBe('So far: +7 V');
    expect(growthOf({ id: 'snail', grown: 6 })).toBe('So far: +6 A');
  });

  test('a lamp that has collected nothing yet says nothing', () => {
    expect(growthOf(newLamp('grow'))).toBe('');
    expect(growthOf(newLamp('rose'))).toBe('');
  });

  test('a candle collects nothing: it says how many rounds it still burns', () => {
    expect(growthOf(newLamp('candle'))).toBe('It burns for 4 more rounds.');
    expect(growthOf({ id: 'candle', grown: 1 })).toBe('It burns for 1 more round.');
  });

  test("an egg timer says what it wants, but not at Watt's, where nobody plays", () => {
    expect(growthOf({ id: 'timer', grown: 4 })).toBe('This round: 4 pairs');
    expect(growthAtWatts({ id: 'timer', grown: 4 })).toBe('');
    expect(growthAtWatts({ id: 'grow', grown: 7 })).toBe('So far: +7 V');
  });
});

describe('the little paper at a lamp', () => {
  const withLamp = (id: LampId, grown = 0): Run => {
    const run = tableWith([id]);
    run.sockets[0]!.grown = grown;
    return run;
  };
  const paperOf = (run: Run): string => counterOf(run.sockets[0], run);

  test('shows what the lamp has collected, with its sign', () => {
    expect(paperOf(withLamp('battery', 16))).toBe('+16 V');
    expect(paperOf(withLamp('snail', 1250))).toBe('+1,250 A');
  });

  test('is not there without a number', () => {
    const run = withLamp('battery');
    expect(paperOf(run)).toBe('');
    expect(counterOf(null, run)).toBe('');
    expect(paperOf(withLamp('rose', 3))).toBe('');
  });

  test('counts your pairs for an egg timer', () => {
    const run = withLamp('timer', 4);
    const papers = [0, 3, 4, 5].map((pairs) => {
      run.table.pairs = pairs;
      return paperOf(run);
    });
    expect(papers).toEqual(['0/4', '3/4', '4/4', '5/4']);
  });

  test('counts for a disco ball how many parts of her are caught, and not how many lies', () => {
    const run = withLamp('disco');
    layCards(run, 'key', 'cake', 'cat', 'blackout');
    expect(paperOf(run)).toBe('0/4');
    take(run, 'key', 'mouth');
    expect(paperOf(run)).toBe('1/4');
    take(run, 'cake', 'mouth', 'eyes');
    expect(paperOf(run)).toBe('2/4');
  });

  test('counts every lie for a siren, and stays full', () => {
    const run = withLamp('siren');
    expect(paperOf(run)).toBe('0/5');
    run.table.caught = ['mouth', 'mouth', 'eyes', 'wings', 'eyes', 'mouth'];
    expect(paperOf(run)).toBe('5/5');
  });

  test('says for a lipstick lamp what it is going to do, as soon as it does something', () => {
    const run = withLamp('lipstick');
    const papers = [0, 1, 2, 3].map((lies) => {
      run.table.caught = ['eyes', ...Array.from({ length: lies }, () => 'mouth' as const)];
      return paperOf(run);
    });
    expect(papers).toEqual(['0/2', '1/2', 'x2', 'x3']);
  });

  test('counts up to the pair that counts more often: of the round for the toast bulb, of the night for the cuckoo clock', () => {
    const toast = withLamp('toast');
    toast.table.pairs = 3;
    expect(paperOf(toast)).toBe('3/4');
    toast.table.pairs = 4;
    expect(paperOf(toast)).toBe('');
    const cuckoo = withLamp('cuckoo');
    cuckoo.pairsTonight = 5;
    expect(paperOf(cuckoo)).toBe('2/3');
    cuckoo.pairsTonight = 6;
    expect(paperOf(cuckoo)).toBe('0/3');
  });

  test("counts nothing in the dark, nothing at Watt's, and nothing when the run is over", () => {
    const run = withLamp('disco');
    run.sockets[0]!.dark = true;
    expect(paperOf(run)).toBe('');
    run.sockets[0]!.dark = false;
    for (const phase of ['shop', 'won', 'lost'] as const) expect(paperOf({ ...run, phase })).toBe('');
  });

  test('is full when the lamp is going to do something', () => {
    expect(['4/4', '5/5', 'x2', 'x3'].every(isFull)).toBe(true);
    expect(['3/4', '5/4', '0/5', '+16 V', ''].some(isFull)).toBe(false);
  });
});
