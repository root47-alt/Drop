import { describe, expect, it } from 'vitest';
import type { P3 } from '../../src/art/brush.ts';
import { reach, withHerMood, type Strokes } from '../../src/art/drawnmouth.ts';
import { isWavy } from '../../src/art/drawnmouth/opening.ts';
import { READY_MADE } from '../../src/art/readymouths.ts';

/** From corner to corner, sagging by `deep` units in the middle. */
const line = (deep: number): Strokes => [
  [0, 0.25, 0.5, 0.75, 1].map((t): P3 => [530 + 74 * t, 450 + deep * Math.sin(Math.PI * t), 4]),
];
const corners = ([stroke]: Strokes): number => (stroke[0][1] + stroke[4][1]) / 2;
const middle = ([stroke]: Strokes): number => stroke[2][1];

describe('the mouth that you have drawn', () => {
  it('stays as it was drawn while she smiles', () => {
    const drawn = line(12);
    expect(withHerMood(drawn, 'smile')).toBe(drawn);
  });

  it('lifts its corners when she laughs and drops them when she sulks', () => {
    const drawn = line(0);
    expect(corners(withHerMood(drawn, 'laugh'))).toBeLessThan(middle(withHerMood(drawn, 'laugh')));
    expect(corners(withHerMood(drawn, 'pout'))).toBeGreaterThan(middle(withHerMood(drawn, 'pout')));
  });

  it('is no smile any more when she sulks, however wide it was drawn', () => {
    const sulking = withHerMood(line(10), 'pout');
    expect(corners(sulking)).toBeGreaterThan(middle(sulking) - 1);
  });

  it('gets wider with a grin and narrower with a kiss', () => {
    const wide = (shape: 'grin' | 'kiss'): number => reach(withHerMood(line(8), shape), 0).size;
    expect(wide('grin')).toBeGreaterThan(74);
    expect(wide('kiss')).toBeLessThan(60);
  });
});

describe('a jaw hangs below your line', () => {
  /** From the left to the right corner: how deep the line lies at every step. */
  const drawn = (...depths: number[]): Strokes => [
    depths.map((deep, nth): P3 => [530 + (74 * nth) / (depths.length - 1), 450 + deep, 4]),
  ];
  const catMouth = drawn(0, 11, 12, 1, 12, 11, 0);

  it('if it goes up and down, like the mouth of a cat', () => {
    expect(isWavy(catMouth)).toBe(true);
    expect(isWavy(drawn(0, 10, 0, 10, 0, 10, 0))).toBe(true);
  });

  it('whatever mood she is in', () => {
    for (const mood of ['grin', 'laugh', 'pout', 'flat', 'kiss'] as const)
      expect(isWavy(withHerMood(catMouth, mood))).toBe(true);
  });

  it('but not if it can simply be pulled apart', () => {
    expect(isWavy(line(12))).toBe(false);
    expect(isWavy(line(-12))).toBe(false);
    expect(isWavy(line(0))).toBe(false);
    expect(isWavy(drawn(0, 1, 0, 2, 1, 0))).toBe(false);
  });

  it('so two of the ready-made ones have one', () => {
    expect(READY_MADE.map(isWavy)).toEqual([false, true, false, true, false, false]);
  });
});
