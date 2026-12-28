/** The way of the arrow keys over the table: nobody should have to search for the switch. */
import { describe, expect, it } from 'vitest';
import { beside, rowsFrom } from '../../src/table/walking.ts';

const cards = ['card 1', 'card 2', 'card 3'];
const empty = { lamps: ['lamp'], tricks: [], middle: cards, lever: 'switch', parts: [] };
const withTricks = { ...empty, tricks: ['letter', 'photo'] };
const duel = { ...withTricks, middle: ['mine', 'yours'], parts: ['eyes', 'wings'] };

describe('walking over the table', () => {
  it('goes from the last card to the switch, with and without a trick', () => {
    for (const table of [empty, withTricks]) {
      const row = rowsFrom('card 3', table).find((things) => things.includes('card 3'))!;
      expect(row.at(-1)).toBe('switch');
    }
  });

  it('goes from the switch up to the tricks, and down again', () => {
    for (const at of ['switch', 'photo']) {
      const rows = rowsFrom(at, withTricks);
      const switchRow = rows.findIndex((row) => row.includes('switch'));
      expect(rows[switchRow - 1]).toEqual(['letter', 'photo']);
    }
  });

  it('goes from a card straight up to the lamps', () => {
    const rows = rowsFrom('card 1', withTricks).filter((row) => row.length);
    expect(rows.map(([first]) => first)).toEqual(['lamp', 'card 1']);
  });

  it('finds the notebook to the left of the words, and the tricks to the right', () => {
    expect(beside('mine', 'left', duel)).toBe('eyes');
    expect(beside('wings', 'right', duel)).toBe('mine');
    expect(beside('yours', 'right', duel)).toBe('letter');
    expect(beside('letter', 'left', duel)).toBe('yours');
    expect(beside('mine', 'right', duel)).toBeUndefined();
  });

  it('walks through the notebook from top to bottom', () => {
    const rows = rowsFrom('mine', duel);
    expect(rows.slice(-2)).toEqual([['eyes'], ['wings']]);
  });
});
