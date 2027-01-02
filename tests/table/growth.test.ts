import { describe, expect, test } from 'vitest';
import { newLamp } from '../../src/rules/shop.ts';
import { counterOf, growthOf } from '../../src/table/growth.ts';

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
    expect(growthOf(newLamp('candle'))).toBe('It burns for 4 more rounds');
    expect(growthOf({ id: 'candle', grown: 1 })).toBe('It burns for 1 more round');
  });
});

describe('the little paper at a lamp', () => {
  test('shows what the lamp has collected, with its sign', () => {
    expect(counterOf({ id: 'battery', grown: 16 })).toBe('+16 V');
    expect(counterOf({ id: 'snail', grown: 1250 })).toBe('+1,250 A');
  });

  test('shows how many pairs an egg timer wants: its sentence says "as many pairs as it shows"', () => {
    expect(counterOf({ id: 'timer', grown: 4 })).toBe('4');
  });

  test('is not there without a number', () => {
    expect(counterOf(null)).toBe('');
    expect(counterOf({ id: 'battery', grown: 0 })).toBe('');
    expect(counterOf({ id: 'rose', grown: 3 })).toBe('');
  });
});
