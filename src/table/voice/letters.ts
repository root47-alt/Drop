/** Her sentences in single words and letters: every word can jump in on its own, and every letter can sway. */
import { h } from '../../engine/dom.ts';
import { getLang } from '../../engine/i18n.ts';
import { TILDE, words, type Word } from '../../engine/words.ts';
import { wob } from '../../ui/scrawl.ts';

/** How far a loud letter may lean (degrees) and hop (parts of its size). Her brush was in a hurry. */
const LEAN = 7;
const HOP = 0.045;

/** The pieces of a sentence. The spaces between them are plain text. */
export function lettered(text: string): (HTMLElement | string)[] {
  let index = 0;
  return words(text, getLang()).map((word) => {
    if (word.space) return ' ';
    const letters = [...word.s].map((letter) => letterOf(letter, word, index++));
    return h(
      'span.w',
      { class: [word.loud && 'loud', word.sung && 'sung'].filter(Boolean).join(' ') },
      letters,
    );
  });
}

function letterOf(letter: string, word: Word, index: number): HTMLElement {
  const isTilde = TILDE.test(letter);
  const style: Record<string, string> = { '--i': `${index}` };
  if (word.loud) {
    style['--lean'] = `${(wob(index, 3) * LEAN).toFixed(1)}deg`;
    style['--hop'] = `${(wob(index, 8) * HOP).toFixed(3)}em`;
  }
  return h(isTilde ? 'span.c.til' : 'span.c', { style }, letter);
}

/** A full stop is a pause, and the pause is half of the joke. In seconds. */
export function pauseAfter(word: string): number {
  if (/[.!?…]["”»)]*$/.test(word)) return 0.3;
  return /[,:;]$/.test(word) ? 0.14 : 0;
}
