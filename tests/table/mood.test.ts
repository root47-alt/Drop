/** What her hands do while she has something to show off. */
import { describe, expect, it, vi } from 'vitest';
import type { Pose } from '../../src/content/types.ts';
import type { Game } from '../../src/game.ts';
import type { LampPicture } from '../../src/table/lampart.ts';
import { Mood } from '../../src/table/mood.ts';

vi.mock('../../src/art/dangling.ts', () => ({ pieceOfCord: () => null })); // It is painted, and here is no canvas.

const LAMP = { tex: null, w: 80, h: 120 } as unknown as LampPicture;

/** She only remembers what her hands are told to do. */
function newMood() {
  const lumi = {
    hands: 'arms' as Pose['hands'],
    tilt: () => {},
    hot: {},
    pose: ({ hands }: Pose) => (lumi.hands = hands ?? lumi.hands),
  };
  return { lumi, mood: new Mood({ gfx: null, world: { lumi } } as unknown as Game) };
}

describe('a lamp that she takes home', () => {
  it('dangles from her fingers, whatever she says meanwhile', () => {
    const { lumi, mood } = newMood();
    mood.showOff(LAMP, 'taken');
    mood.wear({ mouth: 'grin', hands: 'chin' });
    expect(lumi.hands).toBe('dangle');
  });

  it('is gone once she has picked up her cards again', () => {
    const { lumi, mood } = newMood();
    mood.showOff(LAMP, 'taken');
    mood.letGo();
    lumi.hands = 'arms'; // Her fan lies open on the table, so her hands are free.
    mood.wear({ mouth: 'grin', hands: 'chin' });
    expect(lumi.hands).toBe('chin');
  });
});
