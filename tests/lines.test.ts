import { describe, expect, it } from 'vitest';
import { listName, nextLine } from '../src/game/lines.ts';

describe('her lines at the table', () => {
  it('never come twice in a night, whatever was left in the bag, and then she is silent', () => {
    const bags: Record<string, number[]> = { a: [2] }, told: string[] = [], out = Array.from({ length: 7 }, () => nextLine(bags, told, 'a', 5)); expect(out[0]).toBe(2); expect(new Set(out.slice(0, 5)).size).toBe(5); expect(out.slice(5)).toEqual([-1, -1]);
  });
  it('come back in a later night only when the whole list has been said', () => {
    const bags: Record<string, number[]> = {}, seen: number[] = []; for (let night = 0; night < 3; night++) { const told: string[] = []; for (let k = 0; k < 2; k++) seen.push(nextLine(bags, told, 'a', 6)); } expect(new Set(seen).size).toBe(6);
  });
  it('take turns also when only some of the list fit, whatever the others do', () => {
    const bags: Record<string, number[]> = {}, early = (i: number): boolean => i < 3, seen = Array.from({ length: 9 }, () => nextLine(bags, [], 'a', 9, undefined, early));
    for (const turn of [0, 3, 6]) expect(new Set(seen.slice(turn, turn + 3)).size).toBe(3);
  });
  it('do not mix up two lists, and survive a list that has become shorter', () => {
    const told = ['a#0'], bags: Record<string, number[]> = { b: [0, 7, 9] }; expect(nextLine(bags, told, 'b', 2)).toBe(0); expect(nextLine(bags, told, 'b', 2)).toBe(1); expect(nextLine(bags, told, 'b', 2)).toBe(-1); expect(nextLine(bags, told, 'a', 1)).toBe(-1); expect(nextLine(bags, told, 'c', 0)).toBe(-1);
  });
  it('are remembered under one name for the same words: what she writes without a mouth is never mixed up with what the mouth says', () => {
    expect(listName(6, 'q', 'won')).toBe('n6q.won'); expect(new Set([listName(6, '', 'won'), listName(6, 'q', 'won'), listName(5, 'c', 'won'), listName('x', '', 'won')]).size).toBe(4);
  });
  it('leaves out what does not fit right now, and keeps it for another time', () => {
    const bags: Record<string, number[]> = {}, told: string[] = [], not0 = (i: number): boolean => i !== 0; expect([nextLine(bags, told, 'a', 3, undefined, not0), nextLine(bags, told, 'a', 3, undefined, not0)].sort()).toEqual([1, 2]);
    expect(nextLine(bags, told, 'a', 3, undefined, not0)).toBe(-1); expect(bags.a).toEqual([0]); expect(nextLine(bags, [], 'a', 3)).toBe(0);
  });
});
