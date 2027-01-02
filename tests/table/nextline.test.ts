import { describe, expect, it } from 'vitest';
import { isRested, nextLine } from '../../src/table/voice/nextline.ts';

type Bags = Record<string, number[]>;

/** She draws from this list so many times in a row. */
const drawn = (times: number, bags: Bags, told: string[], size: number): number[] =>
  Array.from({ length: times }, () => nextLine(bags, told, 'a', size));

describe('her short lines', () => {
  it('never come twice in a run, whatever was left in the bag, and then she is silent', () => {
    const lines = drawn(7, { a: [2] }, [], 5);
    expect(lines[0]).toBe(2);
    expect(new Set(lines.slice(0, 5)).size).toBe(5);
    expect(lines.slice(5)).toEqual([-1, -1]);
  });

  it('come back in a later run only when the whole list has been said', () => {
    const bags: Bags = {};
    const threeRuns = [1, 2, 3].flatMap(() => drawn(2, bags, [], 6));
    expect(new Set(threeRuns).size).toBe(6);
  });

  it('take turns also when only some of the list fit', () => {
    const bags: Bags = {};
    const isEarly = (line: number): boolean => line < 3;
    const lines = Array.from({ length: 9 }, () => nextLine(bags, [], 'a', 9, undefined, isEarly));
    for (const turn of [0, 3, 6]) expect(new Set(lines.slice(turn, turn + 3)).size).toBe(3);
  });

  it('do not mix up two lists, and survive a list that has become shorter', () => {
    const told = ['a#0'];
    const bags: Bags = { b: [0, 7, 9] };
    expect(nextLine(bags, told, 'b', 2)).toBe(0);
    expect(nextLine(bags, told, 'b', 2)).toBe(1);
    expect(nextLine(bags, told, 'b', 2)).toBe(-1);
    expect(nextLine(bags, told, 'a', 1)).toBe(-1);
    expect(nextLine(bags, told, 'c', 0)).toBe(-1);
  });

  it('leave out what does not fit right now, and keep it for another time', () => {
    const bags: Bags = {};
    const told: string[] = [];
    const isNotTheFirst = (line: number): boolean => line !== 0;
    const next = (): number => nextLine(bags, told, 'a', 3, undefined, isNotTheFirst);
    expect([next(), next()].sort()).toEqual([1, 2]);
    expect(next()).toBe(-1);
    expect(bags.a).toEqual([0]);
    expect(nextLine(bags, [], 'a', 3)).toBe(0);
  });
});

describe('a joke that has only one line', () => {
  it('comes at once, and then it rests for some runs', () => {
    const bags: Bags = {};
    const runs = Array.from({ length: 7 }, () => isRested(bags, [], 'moth', 2));
    expect(runs).toEqual([true, false, false, true, false, false, true]);
  });

  it('is counted once in a run, however often there would be a reason for it', () => {
    const bags: Bags = {};
    const told: string[] = [];
    expect([1, 2, 3].map(() => isRested(bags, told, 'moth', 2))).toEqual([true, false, false]);
    expect(isRested(bags, [], 'moth', 2)).toBe(false);
    expect(isRested(bags, [], 'moth', 2)).toBe(false);
    expect(isRested(bags, [], 'moth', 2)).toBe(true);
  });
});
