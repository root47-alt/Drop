/** Words outside of the typed lines. */
import { h } from '../engine/dom.ts';
import { getLang, marked, tr, type T } from '../engine/i18n.ts';
import { spaceless, words } from '../engine/words.ts';

/** A word that may not be cut. Long ones may, or they would hang out of a narrow note. */
const piece = (s: string): Node | string => (s.length > 1 && s.length < 8 ? h('span.whole', null, s) : s);
/** One sentence or a label in pieces like that. */
export const whole = (s: string): (Node | string)[] => (spaceless(getLang()) ? words(s, getLang()).map((w) => piece(w.s)) : [s]);
/** A text for everything that is not typed sign by sign: posts, messages, notices, buttons. Loud words stand in <b>. Where a line may end is up to the browser, but it may not tear a word: in Chinese it would cut anywhere, 真|人, and in Japanese it looks for the end of a phrase (word-break: auto-phrase) and guesses wrong in one text out of seven, も|うじき. */
export function loud(text: T | string, v?: Record<string, string | number>): (Node | string)[] {
  const out: (Node | string)[] = [], one = spaceless(getLang()); let b: Node | null = null; // *two words* are one loud piece there
  for (const w of words(marked(text, v), getLang())) {
    const n = one ? piece(w.s) : w.s, i = out.length - 1, p = out[i]; if (w.hangs && b) { out[i] = h('span.whole', null, b, w.s); b = null; continue; } if (w.loud) { if (one && b) b.appendChild(typeof n === 'string' ? document.createTextNode(n) : n); else out.push((b = h('b', null, n))); continue; }
    b = null; if (typeof p === 'string' && typeof n === 'string') out[i] = p + n; else out.push(n);
  }
  return out;
}
/** The same where a capital is just a capital (answers, a friend's messages): there only languages without them need the colour. */
export const caps = (text: T | string, v?: Record<string, string | number>): (Node | string)[] => (spaceless(getLang()) ? loud(text, v) : [tr(text, v)]);
/** A translation may be longer than its paper. Makes the letters smaller until they (or all of `box`, when they share it) are no higher than `high` and no wider than `wide`, but never too small to read. The element has to be on the page already. */
export function snug(e: HTMLElement, high: number, wide = Infinity, least = getLang() === 'ja' ? 30 : 28, box = e): void {
  const keep = e.style.height; e.style.height = 'auto'; let s = parseFloat(getComputedStyle(e).fontSize); while (s > least && (box.offsetHeight > high || e.scrollWidth > wide)) e.style.fontSize = `${--s}px`; e.style.height = keep;
}
const css = (v: string): string => getComputedStyle(document.documentElement).getPropertyValue(`--${v}`).trim();
/** The letters of the chosen language by their role: a canvas does not know CSS variables. */
export const face = (v: 'title' | 'num' | 'body' | 'hand'): string => css(v) || 'serif';
/** How much thicker her pen has to be in this language, as a part of the type size (see cjk.css). */
export const thick = (): number => parseFloat(css('thick')) || 0;
