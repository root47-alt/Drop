import { describe, expect, it } from 'vitest';
import { LAMP_IDS, lampKind, type LampId } from '../../src/rules/lamps.ts';
import { PARTS } from '../../src/rules/model.ts';
import { friendsOf, partsOf } from '../../src/table/shop/matches.ts';

type LampString = readonly (LampId | null)[];

/** The lamps on this string that would like a new one, if it hung in the socket `place`. */
const friends = (id: LampId, string: LampString, place = string.indexOf(null)): LampId[] =>
  friendsOf(id, string, place).map((socket) => string[socket]!);

/** What these lamps say depends on their place, or on the whole string. */
const LOOK_AROUND: readonly LampId[] = ['fairy', 'mirror', 'twin', 'chandelier'];

describe('lamps that like each other', () => {
  it('knows which part of her lies more often in the light of a lamp', () => {
    expect(partsOf('rose')).toEqual(['eyes']);
    expect(partsOf('warm')).toEqual([]);
    expect(partsOf('rainbow')).toEqual(PARTS);
  });

  it('shows the lamps that live on these lies, and no others', () => {
    expect(friends('rose', ['eye', 'radio', 'neon', 'toast', 'ghost', null])).toEqual(['eye', 'neon']);
    expect(friends('eye', ['rose', 'mint', 'red', null])).toEqual(['rose']);
    expect(friends('neon', ['warm', 'mint', 'candle', null])).toEqual(['mint']);
  });

  it('does not depend on which of the two hangs there first', () => {
    const lamps = LAMP_IDS.filter((id) => !LOOK_AROUND.includes(id));
    for (const one of lamps)
      for (const other of lamps)
        expect(friends(one, [other, null]).length, `${one} and ${other}`).toBe(
          friends(other, [one, null]).length,
        );
  });

  it('leaves clear lamps alone that want nothing from her', () => {
    expect(friends('ghost', ['red', 'rose', 'neon', 'gold', null])).toEqual([]);
  });

  it('knows that dust makes a piggy bank happy', () => {
    expect(friends('piggy', ['genie', 'plasma', 'exit', null])).toEqual(['genie', 'plasma']);
  });

  it('looks to the left of fairy lights and to the right of a mirror', () => {
    const string: LampString = ['toast', 'moon', null, 'timer', 'ghost'];
    expect(friends('fairy', string)).toEqual(['moon']);
    expect(friends('mirror', string)).toEqual(['timer']);
    expect(friends('fairy', [null, 'moon'])).toEqual([]);
  });

  it('counts colours for the twin bulb, and clear glass is no colour', () => {
    expect(friends('twin', ['warm', 'candle', 'taped', 'mint', 'exit', 'red', null])).toEqual([
      'mint',
      'exit',
    ]);
    expect(friends('twin', ['warm', 'candle', null])).toEqual([]);
    expect(friends('twin', ['mint', 'exit', 'rainbow', null])).toEqual(['mint', 'exit', 'rainbow']);
  });

  it('lights up everything for a chandelier', () => {
    expect(friends('chandelier', ['warm', null, 'moon', 'ghost'])).toEqual(['warm', 'moon', 'ghost']);
  });

  it('says the same before and after the lamp hangs there, and never means the lamp itself', () => {
    for (const id of LAMP_IDS) {
      const before = friendsOf(id, ['rose', 'neon', null, 'genie', 'moon'], 2);
      expect(friendsOf(id, ['rose', 'neon', id, 'genie', 'moon'], 2), id).toEqual(before);
      expect(before).not.toContain(2);
    }
  });

  it('never points at an empty socket', () => {
    const string: LampString = ['rose', null, null, 'neon', null];
    for (const id of LAMP_IDS)
      for (const socket of friendsOf(id, string, 1))
        expect(string[socket], lampKind(id).name.en).not.toBeNull();
  });
});
