/** Cuts a text without spaces into pieces. Most of it a dictionary knows, and the rest is in chinese.ts and japanese.ts. */
import { CLOSES, ONLY_OPENS, OPENS, STOPS } from './signs.ts';
import type { Grammar, Part, Piece, Word } from './word.ts';

const dictionaries = new Map<string, Intl.Segmenter>();

function dictionaryOf({ locale }: Grammar): Intl.Segmenter {
  let dictionary = dictionaries.get(locale);
  if (!dictionary) {
    dictionary = new Intl.Segmenter(locale, { granularity: 'word' });
    dictionaries.set(locale, dictionary);
  }
  return dictionary;
}

/** What is *between stars* is loud. A star may also stand in the middle of a word, 真*巧*, and no line ends there. */
export function cutWithoutSpaces(text: string, grammar: Grammar): Word[] {
  const plain = text.replaceAll('*', '');
  const unbroken = placesWithin(grammar.unbroken ? [...plain.matchAll(grammar.unbroken)].map(placeOf) : []);
  const inAWord = placesWithin(wordsWithPlaces(plain, grammar));
  const pieces: Piece[] = [];
  let begin = 0;
  text.split('*').forEach((run, i) => {
    const isLoud = i % 2 === 1;
    let isSecondHalf = inAWord.has(begin) || unbroken.has(begin);
    let at = begin;
    begin += run.length;
    for (const part of grammar.parts(run)) {
      for (const { word, rest, isNew } of wordsOf(part, grammar)) {
        const isHeld = unbroken.has(at);
        at += word.length;
        const before = pieces.at(-1);
        if (/^\s+$/.test(word)) {
          if (before && !before.space) pieces.push({ s: ' ', loud: false, space: true, bits: [] });
          continue;
        }
        const last = before?.space ? undefined : before;
        const isSameVoice = last?.loud === isLoud;
        if (
          last &&
          (holdsAnyway(last.s, word) ||
            (isSameVoice && (isHeld || (!isNew && belongs(last.s, word, rest, grammar)))))
        )
          append(last, word, isLoud, isHeld);
        else {
          const hangs =
            last &&
            (grammar.hangs(last, word, isLoud, part.text) ||
              (isSecondHalf && last.s.length + word.length < 8));
          pieces.push({
            s: word,
            loud: isLoud,
            space: false,
            bits: [word],
            ...(hangs ? { hangs: true } : {}),
          });
        }
        isSecondHalf = false;
      }
    }
  });
  return grammar.finish(pieces).map(({ bits, ...word }) => word);
}

/** Signs and numbers hold together in every voice. */
function holdsAnyway(before: string, next: string): boolean {
  const isBreathAfterAStop = /^[…‥—–]/.test(next) && /[。！？]$/.test(before);
  return (
    (CLOSES.test(next) && !isBreathAfterAStop) ||
    OPENS.test(before) ||
    (/[\d:.〜～]$/.test(before) && /^[\d:.]/.test(next))
  );
}

/** 第3夜, 1回, 3時4分: a number keeps what it counts. */
function belongs(before: string, next: string, rest: string, grammar: Grammar): boolean {
  return (
    (/\d$/.test(before) && /^\p{L}/u.test(next)) ||
    (/第$|\d[時时点]$|^その$/.test(before) && /^\d/.test(next)) ||
    grammar.clings(before, next, rest)
  );
}

function append(piece: Piece, word: string, isLoud: boolean, isHeld: boolean): void {
  if (ONLY_OPENS.test(piece.s)) piece.loud = isLoud; // a bracket is as loud as what it opens
  piece.s += word;
  if (isHeld) piece.bits.push(piece.bits.pop() + word);
  else piece.bits.push(word);
}

function* wordsOf(part: Part, grammar: Grammar): Generator<{ word: string; rest: string; isNew: boolean }> {
  const { text, isOneWord, isNew = false } = part;
  if (isOneWord) {
    yield { word: text, rest: text, isNew };
    return;
  }
  for (const { segment, index } of dictionaryOf(grammar).segment(text))
    yield { word: segment, rest: text.slice(index), isNew: isNew && index === 0 };
}

// ------------------------------------------------------------------ places in the text without its stars

interface Place {
  at: number;
  length: number;
}

const placeOf = (match: RegExpExecArray): Place => ({ at: match.index, length: match[0].length });

function wordsWithPlaces(plain: string, grammar: Grammar): Place[] {
  const places: Place[] = [];
  let at = 0;
  for (const part of grammar.parts(plain)) {
    for (const { word } of wordsOf(part, grammar)) {
      places.push({ at, length: word.length });
      at += word.length;
    }
  }
  return places;
}

/** Every place between the first and the last sign of something. */
function placesWithin(places: Place[]): Set<number> {
  const within = new Set<number>();
  for (const { at, length } of places) for (let i = 1; i < length; i++) within.add(at + i);
  return within;
}
