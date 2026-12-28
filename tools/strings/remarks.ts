/** What a script can notice about a translated line. Every rule looks at one line and says what is wrong, or nothing. */
import { words } from '../../src/engine/words.ts';
import type { Entry } from './collect.ts';

/** `spaceless`: Chinese and Japanese have no spaces and no capital letters, and a sign says as much as half a word. */
interface Line extends Entry {
  text: string;
  lang: string;
  spaceless: boolean;
}

/** The most signs, by voice. */
const LIMITS: Record<string, number> = { say: 105, write: 125, tell: 170, choice: 38 };
const LIMITS_SPACELESS: Record<string, number> = { say: 48, write: 56, tell: 84, choice: 17 };
/** The longest piece of a Chinese or Japanese line that may stay in one row. */
const LONGEST_PIECE = 12;

type Rule = (line: Line) => string | false | undefined;

const RULES: readonly Rule[] = [
  ({ text, en }) => !text.trim() && !!en.trim() && 'empty',
  ({ text, en }) => slotsIn(text) !== slotsIn(en) && 'the {slots} are not the same',
  ({ text }) => text.split('*').length % 2 === 0 && 'a * without its partner',
  isTooLong,
  ({ text }) => /[—–]/.test(text) && 'dash',
  ({ text, spaceless }) =>
    spaceless &&
    /[,.!?](?=\p{sc=Han}|\p{sc=Hiragana}|\p{sc=Katakana}|$)/u.test(text) &&
    !isAscii(text) &&
    'use 。，！？ instead of . , ! ?',
  ({ text, voice, spaceless }) =>
    voice === 'write' && !spaceless && /\p{Lu}/u.test(text) && 'capital letter in her own handwriting',
  ({ text, lang, spaceless }) => spaceless && cannotBeBroken(text, lang),
];

/** `text` is undefined as long as nobody has translated the line. */
export function remarksOn(entry: Entry, text: string | undefined, lang: string): string[] {
  if (text === undefined) return ['not translated'];
  const line = { ...entry, text, lang, spaceless: isSpaceless(lang) };
  return RULES.map((rule) => rule(line)).filter((remark) => typeof remark === 'string');
}

const isSpaceless = (lang: string): boolean => lang === 'zh' || lang === 'ja';
const isAscii = (text: string): boolean => /^[\x00-\x7f]*$/.test(text);
/** The game puts a number or a name there: {n}, {name}. */
const slotsIn = (text: string): string => (text.match(/\{\w+\}/g) ?? []).sort().join();

function isTooLong({ text, voice, spaceless }: Line): string | false {
  const limit = (spaceless ? LIMITS_SPACELESS : LIMITS)[voice];
  const shown = [...text.replaceAll('*', '')].length;
  return !!limit && shown > limit && `too long: ${[...text].length} signs, at most ${limit}`;
}

function cannotBeBroken(text: string, lang: string): string | false {
  const long = words(text, lang as 'zh' | 'ja').find(
    ({ s: piece }) => [...piece].length > LONGEST_PIECE && !isAscii(piece),
  );
  return !!long && `a piece of ${[...long.s].length} signs cannot be broken: ${long.s}`;
}
