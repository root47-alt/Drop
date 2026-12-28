import { describe, expect, test } from 'vitest';
import { newLamp } from '../../src/rules/shop.ts';
import { growthOf } from '../../src/table/growth.ts';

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
