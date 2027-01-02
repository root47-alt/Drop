/** Hand lettering: every letter stands a little crooked. */
import { h } from '../../engine/dom.ts';
import { getLang } from '../../engine/i18n.ts';
import { words } from '../../engine/words.ts';
import { wob } from '../scrawl.ts';
import './lettering.css';

/** A line ends between words, also where words have no spaces. `crooked`: how much, 1 is usual. */
export function lettering(text: string, seed = 1, crooked = 1): HTMLElement {
  const lettered = h('span.tm-let', { 'aria-label': text });
  let nth = seed * 17;
  for (const { s: word, space } of words(text, getLang())) {
    if (space) {
      lettered.append(' ');
      continue;
    }
    const letters = [...word].map((letter) => crookedLetter(letter, nth++, crooked));
    lettered.append(h('span.tm-w', { 'aria-hidden': 'true' }, ...letters));
  }
  return lettered;
}

function crookedLetter(letter: string, nth: number, crooked: number): HTMLElement {
  const down = (wob(nth, 3) * 0.035 * crooked).toFixed(3);
  const lean = (wob(nth, 5) * 3.4 * crooked).toFixed(1);
  return h('i', { style: `transform:translateY(${down}em) rotate(${lean}deg)` }, letter);
}
