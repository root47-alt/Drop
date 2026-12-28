import { describe, expect, it } from 'vitest';
import { LAMP_IDS, lampKind, type LampId } from '../../src/rules/lamps.ts';
import { PARTS } from '../../src/rules/model.ts';
import { friendsOf, partsOf } from '../../src/table/shop/matches.ts';

type LampString = readonly (LampId | null)[];

/** The lamps on this string that would like a new one, if it hung in the socket `place`. */
const friends = (id: LampId, string: LampString, place: number | null = string.indexOf(null)): LampId[] =>
  friendsOf(id, string, place).map((socket) => string[socket]!);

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
    for (const one of LAMP_IDS)
      for (const other of LAMP_IDS)
        expect(friends(one, [null, other]).length, `${one} and ${other}`).toBe(
          friends(other, [one, null]).length,
        );
  });

  it('leaves clear lamps alone that want nothing from her', () => {
    expect(friends('ghost', ['red', 'rose', 'neon', 'gold', null])).toEqual([]);
  });

  it('knows that dust makes a piggy bank happy', () => {
    expect(friends('piggy', ['genie', 'plasma', 'exit', null])).toEqual(['genie', 'plasma']);
  });

  it('knows who gives volts to a transformer', () => {
    expect(friends('transformer', ['warm', 'neon', 'ghost', 'candle', null])).toEqual(['warm', 'ghost']);
    expect(friends('radio', ['transformer', 'globe', 'moon', null])).toEqual(['transformer', 'globe']);
  });

  it('counts every lamp with volts on its paper among those that give volts, or it lives on them', () => {
    const hasVolts = (id: LampId): boolean => /\bV\b|volts/.test(lampKind(id).text.en);
    const isAboutOneCard: LampId = 'dollhouse';
    for (const id of LAMP_IDS.filter((one) => hasVolts(one) && one !== isAboutOneCard))
      expect(friends(id, ['globe', 'warm', null]).length, id).toBeGreaterThan(0);
  });

  it('looks to the left of fairy lights and to the right of a mirror', () => {
    const string: LampString = ['toast', 'moon', null, 'timer', 'ghost'];
    expect(friends('fairy', string)).toEqual(['moon']);
    expect(friends('mirror', string)).toEqual(['timer']);
    expect(friends('fairy', [null, 'moon'])).toEqual([]);
  });

  it('has friends on a full string too, but no neighbours', () => {
    const full: LampString = ['rose', 'fairy', 'warm', 'mirror', 'mint'];
    expect(friends('neon', full, null)).toEqual(['rose', 'fairy', 'mirror', 'mint']);
    expect(friends('fairy', full, null)).toEqual([]);
    expect(friends('mirror', full, null)).toEqual([]);
    expect(friends('toast', full, null)).toEqual([]);
  });

  it('is copied by fairy lights on its right and by a mirror on its left', () => {
    expect(friends('toast', ['fairy', 'mirror', null, 'fairy', 'mirror'])).toEqual(['mirror', 'fairy']);
  });

  it('counts colours for the twin bulb, and clear glass is no colour', () => {
    expect(friends('twin', ['warm', 'candle', 'taped', 'mint', 'exit', 'red', null])).toEqual([
      'mint',
      'exit',
    ]);
    expect(friends('twin', ['warm', 'candle', null])).toEqual([]);
    expect(friends('twin', ['mint', 'exit', 'rainbow', null])).toEqual(['mint', 'exit', 'rainbow']);
  });

  it('knows that the twin bulb is violet itself', () => {
    expect(friends('twin', ['red', 'moth', null])).toEqual(['moth']);
    expect(friends('red', ['twin', 'violet', null])).toEqual([]);
    expect(friends('violet', ['twin', 'red', null])).toEqual(['twin']);
  });

  it('shows a prism the colours that only one lamp has', () => {
    expect(friends('prism', ['red', 'rose', 'mint', 'violet', null])).toEqual([
      'red',
      'rose',
      'mint',
      'violet',
    ]);
    expect(friends('prism', ['red', 'exit', 'mint', 'warm', null])).toEqual(['red']);
    expect(friends('prism', ['warm', 'candle', null])).toEqual([]);
  });

  it('lights up everything for a chandelier', () => {
    expect(friends('chandelier', ['warm', null, 'moon', 'ghost'])).toEqual(['warm', 'moon', 'ghost']);
    expect(friends('warm', ['chandelier', null, 'moon'])).toEqual(['chandelier']);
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
