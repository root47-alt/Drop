/** The way of the arrow keys over the table: nobody should have to search for the switch. */
import { describe, expect, it } from 'vitest';
import { beside, middleOf, onlyChoices, rowsFrom, type OnTheTable } from '../../src/table/walking.ts';

const cards = ['card 1', 'card 2', 'card 3'];
const around = { up: ['tube'], left: ['night', 'notebook'], right: ['dust', 'charge'] };
const empty = {
  ...{ around, lamps: ['lamp', 'kissed'], gifts: [], tricks: [] },
  ...{ middle: cards, lever: 'switch', wayOut: [], parts: [], pictures: ['cat', 'key'] },
};
const withTricks = { ...empty, tricks: ['letter', 'photo'] };
const duel = {
  ...{ ...withTricks, gifts: ['kissed'], pictures: [] },
  ...{ middle: ['mine', 'yours'], parts: ['eyes', 'wings'] },
};
/** The rows one can really go to. */
const rowsOf = (at: string | null, table: OnTheTable<string>): string[][] =>
  rowsFrom(at, table).filter((row) => row.length);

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
    const firsts = rowsOf('card 1', withTricks).map(([first]) => first);
    expect(firsts).toEqual(['tube', 'lamp', 'card 1', 'cat']);
  });

  it('goes up to the lamp that helps in a duel, and from there to all the others', () => {
    for (const at of [null, 'mine', 'yours']) expect(rowsFrom(at, duel)[1]).toEqual(['kissed']);
    for (const at of ['kissed', 'tube']) expect(rowsFrom(at, duel)[1]).toEqual(['lamp', 'kissed']);
  });

  it('begins in the middle, and on the side of the arrow if there is no middle', () => {
    expect([middleOf(7, 'left'), middleOf(7), middleOf(7, 'right')]).toEqual([3, 3, 3]);
    expect([middleOf(2, 'left'), middleOf(2, 'right')]).toEqual([0, 1]);
  });

  it('finds the notebook to the left of the words, and the tricks to the right', () => {
    expect(beside('mine', 'left', duel)[0]).toBe('eyes');
    expect(beside('wings', 'right', duel)[0]).toBe('mine');
    expect(beside('yours', 'right', duel)[0]).toBe('letter');
    expect(beside('letter', 'left', duel)).toEqual(['yours']);
    expect(beside('mine', 'right', duel)).toEqual([]);
  });

  it('walks through the notebook from top to bottom', () => {
    expect(rowsOf('mine', duel).slice(-2)).toEqual([['eyes'], ['wings']]);
  });

  it('comes to what only says what it is where nothing more can be chosen', () => {
    expect(beside('card 1', 'left', empty)).toEqual(['notebook']);
    expect(beside('switch', 'right', empty)).toEqual(['charge']);
    expect(beside('photo', 'right', withTricks)).toEqual(['charge']);
    expect(beside('card 3', 'right', empty)).toEqual(['charge']); // the switch cannot be used yet
    expect(beside('wings', 'left', duel)).toEqual(['notebook']);
    expect(beside('mine', 'left', { ...duel, parts: [] })).toEqual(['notebook']);
  });

  it('stops at the switch, at the first card and at the lamps while an arrow is held down', () => {
    const table = onlyChoices(empty);
    expect(beside('switch', 'right', table)).toEqual([]);
    expect(beside('card 1', 'left', table)).toEqual([]);
    expect(rowsOf('card 1', table).map(([first]) => first)).toEqual(['lamp', 'card 1']);
  });

  it('goes from the switch to the way out of a lost night, but not with one long press', () => {
    const lost = { ...withTricks, wayOut: ['let her win'] };
    expect(rowsFrom('card 3', lost)).toContainEqual([...cards, 'switch', 'let her win']);
    expect(beside('let her win', 'right', lost)).toEqual(['charge']);
    expect(rowsOf('let her win', lost)).toContainEqual(['letter', 'photo']);
    expect(rowsFrom('card 3', onlyChoices(lost))).toContainEqual([...cards, 'switch']);
  });

  it('goes up and down there, and back to the cards or to the switch', () => {
    expect(rowsFrom('notebook', empty)).toEqual([['night'], ['notebook']]);
    expect(rowsFrom('charge', withTricks)).toEqual([['dust'], ['charge']]);
    expect(beside('night', 'right', empty)[0]).toBe('card 1');
    expect(beside('dust', 'left', empty)).toEqual(['switch', 'card 3']);
  });
});
