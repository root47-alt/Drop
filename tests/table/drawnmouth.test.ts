import { describe, expect, it } from 'vitest';
import type { P3 } from '../../src/art/brush.ts';
import { reach, withHerMood, type Strokes } from '../../src/art/drawnmouth.ts';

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
