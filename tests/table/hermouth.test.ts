import { describe, expect, it } from 'vitest';
import { reach, withHerMood } from '../../src/art/drawnmouth.ts';
import type { Game } from '../../src/game.ts';
import type { Drawn } from '../../src/game/run.ts';
import { putOnFreshLipstick, wearForGood, wearThisWeek } from '../../src/table/hermouth.ts';

const SMILE: Drawn = [
  [
    [534, 446, 3],
    [566, 460, 4],
    [602, 443, 3],
  ],
];
const newGame = (): Game => ({ data: { worn: null } }) as unknown as Game;

describe('the mouth that you have drawn for her', () => {
  it('stays on until a new week begins', () => {
    const g = newGame();
    wearThisWeek(g, SMILE);
    expect(g.data.worn?.mouth).toBe(SMILE);
    putOnFreshLipstick(g);
    expect(g.data.worn).toBeNull();
  });

  it('stays on in every week if you have chosen it for good', () => {
    const g = newGame();
    wearForGood(g, SMILE);
    putOnFreshLipstick(g);
    expect(g.data.worn?.mouth).toBe(SMILE);
    wearForGood(g, null);
    expect(g.data.worn).toBeNull();
  });

  it('is your drawing, line for line, when she just smiles', () => {
    expect(withHerMood(SMILE, 'smile')).toBe(SMILE);
  });

  it('lifts its corners when she laughs, and lets them hang when she sulks', () => {
    const cornersAbove = (mouth: ReturnType<typeof withHerMood>): number => mouth[0][1][1] - mouth[0][0][1];
    const [usual, laughing, sulking] = (['smile', 'grin', 'pout'] as const).map((shape) =>
      cornersAbove(withHerMood(SMILE, shape)),
    );
    expect(laughing).toBeGreaterThan(usual + 3);
    expect(sulking).toBeLessThan(usual - 3);
  });

  it('never moves away from the middle of her face', () => {
    for (const shape of [
      'grin',
      'laugh',
      'smirk',
      'open',
      'hey',
      'pout',
      'flat',
      'wobble',
      'dizzy',
      'kiss',
    ] as const) {
      const [before, after] = [SMILE, withHerMood(SMILE, shape)].map((mouth) => reach(mouth, 0).middle);
      expect(Math.abs(after - before)).toBeLessThan(1);
    }
  });

  it('bends a single dot without tearing it apart', () => {
    const dot: Drawn = [
      [
        [566, 456, 4],
        [567.5, 456.5, 4],
      ],
    ];
    const { size } = reach(withHerMood(dot, 'laugh'), 1);
    expect(size).toBeLessThan(2);
  });
});
