/** Where you can poke her at the card table. */
import { describe, expect, it } from 'vitest';
import { partAt } from '../../src/table/poking.ts';

type Place = [x: number, y: number];

/** The picture of her as it stands on the stage at the table. */
const onStage = ([x, y]: Place): Place => [340 + 1.1 * x, 52 + 1.1 * y];
const poke = (...place: Place) => partAt(place, onStage);

describe('poking her', () => {
  it('finds her mouth, both antennae up to the tips, and both wings', () => {
    expect(poke(961, 569)).toBe('mouth');
    expect([poke(810, 185), poke(690, 140)]).toEqual(['antennae', 'antennae']);
    expect([poke(1115, 185), poke(1240, 140)]).toEqual(['antennae', 'antennae']);
    expect([poke(600, 400), poke(1340, 400)]).toEqual(['wings', 'wings']);
  });

  it('finds nothing on her forehead, on her eyes and beside her', () => {
    // Her eyes blink wherever she is, not only at the table: see src/ui/poke.ts.
    for (const place of [
      [960, 330],
      [885, 480],
      [1030, 475],
      [300, 500],
    ] as Place[])
      expect(poke(...place)).toBeUndefined();
  });
});
