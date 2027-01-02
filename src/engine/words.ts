/** Cuts a line into words: which of them are loud, which of them she sings, and where the line may end. */
import { STAR, type Lang } from './i18n.ts';
import { CHINESE } from './words/chinese.ts';
import { cutWithoutSpaces } from './words/cutting.ts';
import { JAPANESE } from './words/japanese.ts';
import type { Word } from './words/word.ts';

export { fold } from './words/fold.ts';
export type { Word } from './words/word.ts';

/** Chinese and Japanese are written without spaces and say more with every sign, so they are typed more slowly. */
export const spaceless = (lang: Lang): boolean => lang === 'zh' || lang === 'ja';

/** The sign she sings with, unless it stands between two numbers. */
export const TILDE = /[~～〜](?!\d)/;
const STOP = /[.!?…,:;。！？，、：；]["'”’」』)）]*$/;

/** Words in CAPITALS are loud. Languages without capitals mark them *like this*. */
export function words(text: string, lang: Lang): Word[] {
  if (!spaceless(lang)) return sing(cutAtSpaces(text.replaceAll(STAR, '*')));
  const list = cutWithoutSpaces(text, lang === 'zh' ? CHINESE : JAPANESE);
  return sing(list.map((word) => ({ ...word, s: word.s.replaceAll(STAR, '*') })));
}

function cutAtSpaces(text: string): Word[] {
  return text
    .split(/(\s+)/)
    .filter(Boolean)
    .map((s) =>
      /^\s+$/.test(s) ? { s: ' ', loud: false, space: true } : { s, loud: isLoud(s), space: false },
    );
}

/** At least two letters, and all of them capitals. */
function isLoud(word: string): boolean {
  const letters = word.replace(/[^\p{L}\p{N}]/gu, '');
  const isUpperCase = letters === letters.toUpperCase() && letters !== letters.toLowerCase();
  return isUpperCase && /\p{L}{2}/u.test(letters);
}

/** From the last stop to the ~ everything is sung. */
function sing(list: Word[]): Word[] {
  let from = 0;
  list.forEach(({ s }, i) => {
    const isWave = TILDE.test(s);
    if (isWave) for (const word of list.slice(from, i + 1)) word.sung = true;
    if (isWave || STOP.test(s)) from = i + 1;
  });
  return list;
}

/** Sentences on one line, one after the other. Only alphabets need a space between them; Japanese takes one after ！ and ？. */
export function glue(lang: Lang, ...sentences: string[]): string {
  return sentences.filter(Boolean).reduce((text, next) => {
    const needsSpace = !spaceless(lang) || (lang === 'ja' && /[！？]$/.test(text));
    return text + (text && needsSpace ? ' ' : '') + next;
  }, '');
}

/** How long a text takes to read, counted in Latin letters. A Chinese or Japanese sign says about as much as two of them. Stars say nothing. */
export function weigh(text: string): number {
  let weight = 0;
  for (const sign of text) {
    if (sign === '*') continue;
    weight += /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}ー]/u.test(sign) ? 2.1 : 1;
  }
  return weight;
}
