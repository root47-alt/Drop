/** Words outside of the typed lines: which of them are loud, that nothing tears them, and that they fit on their paper. */
import { h } from '../engine/dom.ts';
import { getLang, marked, tr, type T } from '../engine/i18n.ts';
import { spaceless, words, type Word } from '../engine/words.ts';
import { settle, settleSoon } from './loud/lineends.ts';

export { settle };

/** Pieces of a text for `h(…)` and `append(…)`. */
type Piece = Node | string;

// ---------------------------------------------------------------- texts
/** A text for everything that is not typed sign by sign: answers, headlines. Loud words stand in <b>. */
export function loud(text: T | string): Piece[] {
  const lang = getLang();
  const list = words(marked(text), lang);
  return spaceless(lang) ? withoutSpaces(list) : withSpaces(list);
}

/** The same where a capital is just a capital (your answers): there only languages without them need the colour. */
export const caps = (text: T | string): Piece[] => (spaceless(getLang()) ? loud(text) : [tr(text)]);

/** One sentence or a label. Nothing in it is loud, but Chinese and Japanese words are not torn. Where the text begins a new line, it does so in every language. */
export function whole(text: string): Piece[] {
  if (!spaceless(getLang())) return [text];
  return text.split('\n').flatMap((line, i) => {
    const pieces = words(line, getLang()).map(uncut);
    return i ? ['\n', ...pieces] : pieces;
  });
}

function withSpaces(list: readonly Word[]): Piece[] {
  const pieces: Piece[] = [];
  for (const word of list) {
    const before = pieces.at(-1);
    if (word.loud) pieces.push(h('b', null, word.s));
    else if (typeof before === 'string') pieces[pieces.length - 1] = before + word.s;
    else pieces.push(word.s);
  }
  return pieces;
}

/**
 * Where a line may end is up to the browser, but it may not tear a word: in Chinese it would cut anywhere, 真|人, and in Japanese it looks for the end of a phrase
 * (word-break: auto-phrase) and guesses wrong in one text out of seven, も|うじき.
 */
function withoutSpaces(list: readonly Word[]): Piece[] {
  const pieces: Piece[] = [];
  /** Loud words side by side are one loud piece. This is the one at the end. */
  let lastLoud: HTMLElement | null = null;
  for (const word of list) {
    const before = pieces.at(-1);
    if (word.hangs && before instanceof Node) {
      // Of a long loud piece only the last word goes along.
      const isLong = before === lastLoud && before.childNodes.length > 1;
      const held = isLong ? h('b', null, before.lastChild) : pieces.pop();
      pieces.push(h('word.whole', null, held, word.loud ? h('b', null, uncut(word)) : word.s));
      lastLoud = null;
    } else if (word.loud && lastLoud) {
      lastLoud.append(uncut(word));
    } else if (word.loud) {
      lastLoud = h('b', null, uncut(word));
      pieces.push(lastLoud);
    } else {
      pieces.push(uncut(word));
      lastLoud = null;
    }
  }
  return pieces;
}

/**
 * A word that may not be cut. Long ones may, or they would hang out of a narrow note.
 * It is a tag of its own, because many a style sheet has plans for every span.
 */
function uncut({ s, space }: Word): Piece {
  if (space) return s;
  const isShort = s.length > 1 && s.length < 8;
  const word = h(isShort ? 'word.whole' : 'word', null, s);
  settleSoon(word);
  return word;
}

// ---------------------------------------------------------------- its size
/** No text of the game is smaller than this (docs/BUILD.md). Japanese signs need a little more. */
const SMALLEST = 28;
const SMALLEST_IN_JAPANESE = 30;

/**
 * A translation may be longer than its paper. Makes the letters smaller until they are no higher than `high` and no wider than `wide`, but never too small to read.
 * The element has to be on the page already.
 */
export function snug(
  text: HTMLElement,
  high: number,
  wide = Infinity,
  smallest = getLang() === 'ja' ? SMALLEST_IN_JAPANESE : SMALLEST,
): void {
  for (const end of text.querySelectorAll('br')) end.remove();
  const usual = text.style.height;
  text.style.height = 'auto';
  let size = parseFloat(getComputedStyle(text).fontSize);
  while (size > smallest && (text.offsetHeight > high || text.scrollWidth > wide)) {
    size--;
    text.style.fontSize = `${size}px`;
  }
  text.style.height = usual;
  settle(text);
}

// ---------------------------------------------------------------- letters on a canvas, which does not know CSS variables
/** The letters of the chosen language by their role. */
export const face = (role: 'title' | 'num' | 'body' | 'hand'): string => variable(role) || 'serif';

/** How much thicker her pen has to be in this language, as a part of the type size (see cjk.css). */
export const thick = (): number => parseFloat(variable('thick')) || 0;

const variable = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
