/** The rules of docs/WRITING.md that a script can check. */
import { describe, expect, it } from 'vitest';
import { problemsOf, type Kind } from '../tools/textrules.ts';

const problems = (kind: Kind, en: string, es: string): string =>
  problemsOf({ where: 'here', kind, en, es }).join('; ');

describe('the checker of the texts', () => {
  it('has nothing against a good line', () => {
    expect(problems('bark', 'Wings. We TALKED about this.', 'Alas. Ya lo HABLAMOS.')).toBe('');
    expect(problems('note', 'you smell like toast. good.', 'hueles a pan tostado. qué bien.')).toBe('');
    expect(problems('label', '∿ is a lie, ▮ is the truth.', '∿ es mentira, ▮ es verdad.')).toBe('');
  });

  it('keeps the three voices apart', () => {
    expect(problems('note', 'Mommy knows.', 'Mami sabe.')).toContain('capital letter');
    expect(problems('note', 'good night~', 'buenas noches~')).toContain('tilde');
    expect(problems('rule', "Mommy's lamp: +2 A.", 'Lámpara de Mami: +2 A.')).toContain(
      'never uses her words',
    );
  });

  it('wants the same person in both languages', () => {
    expect(problems('bark', 'Mommy is here.', 'Aquí estoy.')).toContain('both or neither');
    expect(problems('bark', 'Hello.~', 'Hola.')).toContain('same number in both languages');
  });

  it('counts letters, and loud words', () => {
    expect(problems('bark', 'x'.repeat(62), 'x')).toContain('too long');
    expect(problems('bark', 'WHO ATE ALL THIS?', 'x')).toContain('shouting');
  });

  it('knows Spanish marks, dashes and words that do not belong here', () => {
    expect(problems('label', 'Who?', 'Quién?')).toContain('question marks');
    expect(problems('label', 'light — dark', 'luz, oscuridad')).toContain('dash');
    expect(problems('label', 'She is drunk.', 'Está mareada.')).toContain('forbidden word: drunk');
    expect(problems('label', 'Nice \u{1F600}', 'Bien')).toContain('emoji');
  });

  it('knows Spanish words that end in an accent, and whole words only', () => {
    expect(problems('label', 'Hello, you.', 'Hola, bebé.')).toContain('forbidden word: bebé');
    expect(problems('label', 'She caught one.', 'Cachó una.')).toContain('forbidden word: Cachó');
    expect(problems('label', 'My cheeks!', '¡Mis cachetes!')).toBe('');
  });
});
