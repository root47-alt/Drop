import { describe, expect, it } from 'vitest';
import type { T } from '../../src/engine/i18n.ts';
import type { Choice } from '../../src/rules/model.ts';
import { advice, certainty, stakes, waysOut } from '../../src/table/waysout.ts';
import { tableWith } from '../rules/table.ts';

type Values = Record<string, string | number>;

const fill = (text: string, values: Values = {}): string =>
  text.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name]));
const english = (text: T, values?: Values): string => fill(text.en, values);
const spanish = (text: T, values?: Values): string => fill(text.es, values);

const inEnglish = (price = 2) => ({ price, tr: english, language: 'en' });
const inSpanish = (price = 2) => ({ price, tr: spanish, language: 'es' });

const SAY: Choice[] = [
  { do: 'say', word: 'mine' },
  { do: 'say', word: 'yours' },
];
const PAY: Choice = { do: 'bribe', part: 'wings' };
const LAMP: Choice = { do: 'give', socket: 2 };
const LETTER: Choice = { do: 'trick', trick: 'letter' };

describe('the ways out of a Blackout', () => {
  it('names only what can be done right now, the cheapest first', () => {
    expect(waysOut(SAY)).toEqual([]);
    expect(waysOut([...SAY, LETTER, PAY])).toEqual(['pay', 'letter']);
    expect(waysOut([LETTER, LAMP, ...SAY, PAY])).toEqual(['pay', 'lamp', 'letter']);
  });

  it('knows whether she has kissed one lamp or several', () => {
    const second: Choice = { do: 'give', socket: 4 };
    expect(advice(waysOut([...SAY, LAMP]), inEnglish())).toBe('Not sure? Give her the kissed lamp.');
    expect(advice(waysOut([...SAY, LAMP, second]), inEnglish())).toBe('Not sure? Give her a kissed lamp.');
    expect(advice(waysOut([...SAY, LAMP, second]), inSpanish())).toBe('¿Dudas? Dale una lámpara que besó.');
  });

  it('puts them into one sentence in both languages', () => {
    expect(advice(['pay', 'lamp', 'letter'], inEnglish())).toBe(
      'Not sure? Pay a part 2 dust, give her the kissed lamp, or use your love letter.',
    );
    expect(advice(['pay', 'letter'], inSpanish())).toBe(
      '¿Dudas? Paga 2 de polvo a una parte o usa tu carta de amor.',
    );
  });

  it('names the price of this time', () => {
    expect(advice(['pay'], inEnglish(3))).toBe('Not sure? Pay a part 3 dust.');
    expect(advice(['pay'], inSpanish(4))).toBe('¿Dudas? Paga 4 de polvo a una parte.');
  });

  it('says nothing if one can only guess', () => {
    expect(advice([], inEnglish())).toBe('');
  });
});

describe('what you would buy from a part of her', () => {
  const { table } = tableWith([]);
  const withWings = (lies: number, truths: number) => ({
    ...table,
    slips: { ...table.slips, wings: { lies, truths } },
  });

  it('is the answer, if it has only lies left or none at all', () => {
    expect(certainty(withWings(2, 0), 'wings')?.en).toMatch(/right one/);
    expect(certainty(withWings(0, 2), 'wings')?.en).toMatch(/wrong one/);
  });

  it('is a tag like any other, if it can do both', () => {
    expect(certainty(withWings(1, 1), 'wings')).toBeNull();
  });

  it('is the truth after a glass of sugar water, whatever its row says', () => {
    const round = withWings(2, 0);
    const sweetened = { ...round, magic: { ...round.magic, sweet: 'wings' as const } };
    expect(certainty(sweetened, 'wings')?.en).toMatch(/wrong one/);
  });
});

describe('what is at stake', () => {
  const { table } = tableWith([]);
  const pointing = (count: number) =>
    (['mouth', 'eyes', 'wings', 'antennae'] as const)
      .slice(0, count)
      .map((part) => ({ part, word: 'mine' as const, lie: false }));

  it('explains the question and her tags when she asks for the first time', () => {
    const sign = stakes({ ...table, wordClaims: pointing(2) }, null, english);
    expect(sign).toContain('One word saves');
    expect(sign).toContain('not this one!');
  });

  it('says so when fewer parts point, and still what a tag means', () => {
    const one = stakes({ ...table, wordClaims: pointing(1) }, 1, english);
    expect(one).toContain('only one part');
    expect(one).toContain('not this one!');
    expect(stakes({ ...table, wordClaims: pointing(2) }, 2, english)).toContain('2');
  });

  it('no longer says "only two parts" once you have paid one of them yourself', () => {
    expect(stakes({ ...table, wordClaims: pointing(2) }, 1, english)).toContain('One word saves');
  });

  it('says after a present that she cannot lie, and which word is the wrong one then', () => {
    const round = { ...table, magic: { ...table.magic, honest: true }, wordClaims: pointing(2) };
    expect(stakes(round, 2, english)).toContain('cannot lie');
    expect(stakes(round, 2, english)).toContain('A word with a tag is the wrong word');
  });
});
