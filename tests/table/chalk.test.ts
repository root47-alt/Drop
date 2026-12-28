import { describe, expect, it } from 'vitest';
import { besideHerFace, pointOn } from '../../src/table/hud/chalk.ts';
import type { Place } from '../../src/table/ways.ts';

/** Where the parts of her begin to point, as she sits at the table. */
const PARTS: Record<string, readonly [left: Place, right: Place]> = {
  mouth: [
    [962, 570],
    [962, 570],
  ],
  eyes: [
    [881, 492],
    [1034, 488],
  ],
  antennae: [
    [805, 153],
    [1125, 149],
  ],
  wings: [
    [612, 416],
    [1318, 416],
  ],
};

/** The middles of her cards, from the first to the last, and the tags over the two words. */
const TARGETS: Place[] = [
  [790, 750],
  [837, 727],
  [913, 693],
  [955, 690],
  [972, 690],
  [1073, 721],
  [1130, 750],
  [590, 520],
  [1330, 520],
];

const isOnEyesOrMouth = ([x, y]: Place): boolean => x > 815 && x < 1105 && y > 400 && y < 620;

describe('the chalk lines from her parts to her cards', () => {
  it.each(Object.keys(PARTS))('never lie on her eyes or her mouth when her %s point', (part) => {
    for (const target of TARGETS) {
      const from = PARTS[part][target[0] < 960 ? 0 : 1];
      const line = besideHerFace(from, target);
      const dots = Array.from({ length: 101 }, (_, step) => pointOn(line, step / 100));
      expect(dots.filter(isOnEyesOrMouth), `to ${target}`).toEqual([]);
      expect(dots.at(-1)).toEqual(target);
    }
  });

  it('begin at an antenna or a wing itself, and beside her face when her mouth or her eyes speak', () => {
    const [antenna] = PARTS.antennae;
    expect(besideHerFace(antenna, [913, 693]).from).toEqual(antenna);
    const [mouth] = PARTS.mouth;
    expect(besideHerFace(mouth, [913, 693]).from[1]).toBeGreaterThanOrEqual(640);
  });
});
