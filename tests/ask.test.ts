import { describe, expect, it } from 'vitest';
import { truths } from '../src/content/index.ts';
import { askedOut, questions } from '../src/game/ask.ts';
import * as R from '../src/game/run.ts';

const at = (night: number, hand: number, asked: string[] = []) => { const r = R.newRun(7); r.night = night; R.startNight(r); r.hand = hand; r.asked = asked; return r; };
const ids = (r: R.Run, ever: string[] = []) => questions(r, ever).map((t) => t.id);

describe('the questions of the reward Truth', () => {
  it('asks first about what has just happened', () => {
    expect(ids(at(1, 0))[0]).toBe('lighthouse'); expect(ids(at(2, 1))[0]).toBe('clock'); expect(ids(at(3, 0))[0]).toBe('lying'); expect(ids(at(3, 1))[0]).toBe('bat'); expect(ids(at(4, 1))[0]).toBe('lying'); expect(ids(at(4, 2))[0]).toBe('moon'); expect(ids(at(4, 3))[0]).toBe('lamp'); expect(ids(at(5, 1))).toEqual(['moon', 'lighthouse']); expect(ids(at(5, 2))[0]).toBe('fear');
  });
  it('gives two different questions that you may already ask, as long as there are two', () => {
    for (let n = 1; n <= 6; n++) for (let h = 0; h < R.handsIn(at(n, 0)); h++) { const asked: string[] = []; for (;;) { const r = at(n, h, asked); if (askedOut(r)) break; const two = questions(r, []); expect(new Set(two).size).toBe(two.length); expect(two.length).toBeGreaterThan(0); if (truths.filter((t) => t.from <= n && !asked.includes(t.id)).length > 1) expect(two.length).toBe(2); for (const t of two) { expect(t.from).toBeLessThanOrEqual(n); expect(asked).not.toContain(t.id); } asked.push(two[0].id); } }
  });
  it('always has one of the big questions on the table until they have all been answered', () => {
    const must = ['lighthouse', 'lying', 'moon', 'lamp', 'mommy', 'waiting', 'mother']; const asked: string[] = []; for (const [n, h] of [[1, 0], [2, 1], [3, 1], [4, 1], [4, 3], [5, 1], [5, 2], [6, 0], [6, 1]]) { const two = ids(at(n, h, asked)); const open = must.filter((x) => !asked.includes(x) && truths.find((t) => t.id === x)!.from <= n); if (open.length) expect(two.some((x) => must.includes(x)), `night ${n}`).toBe(true); asked.push(two.find((x) => must.includes(x)) ?? two[0]); }
    expect(must.filter((x) => !asked.includes(x))).toEqual([]);
  });
  it('puts questions you have never heard in front in a later week', () => { const ever = ['moon', 'lighthouse']; expect(ids(at(5, 1), ever)).not.toContain('moon'); expect(ids(at(5, 1), ever)[0]).toBe('mommy'); });
});
