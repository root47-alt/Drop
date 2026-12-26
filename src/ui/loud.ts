/** Words outside of the typed lines. */
import { h } from '../engine/dom.ts';
import { getLang, marked, tr, type T } from '../engine/i18n.ts';
import { spaceless, words } from '../engine/words.ts';

/** A text for everything that is not typed sign by sign: posts, messages, notices, buttons. Loud words stand in <b>, all the rest stays in one piece, because the browser knows best where a line may end. */
export function loud(text: T | string, v?: Record<string, string | number>): (Node | string)[] {
  const out: (Node | string)[] = [], whole = spaceless(getLang()); // *two words* are one loud piece there
  for (const w of words(marked(text, v), getLang())) { const i = out.length - 1, p = out[i]; if (!w.loud) { if (typeof p === 'string') out[i] = p + w.s; else out.push(w.s); } else if (whole && p instanceof Node) p.appendChild(document.createTextNode(w.s)); else out.push(h('b', null, w.s)); }
  return out;
}
/** The same where a capital is just a capital (answers, a friend's messages): there only languages without them need the colour. */
export const caps = (text: T | string, v?: Record<string, string | number>): (Node | string)[] => (spaceless(getLang()) ? loud(text, v) : [tr(text, v)]);
/** A translation may be longer than its paper. Makes the letters smaller until they are no higher than `high` (and no wider than `wide`), but never too small to read. The element has to be on the page already. */
export function snug(e: HTMLElement, high: number, wide = Infinity, least = getLang() === 'ja' ? 30 : 28): void {
  const keep = e.style.height; e.style.height = 'auto'; let s = parseFloat(getComputedStyle(e).fontSize); while (s > least && (e.offsetHeight > high || e.scrollWidth > wide)) e.style.fontSize = `${--s}px`; e.style.height = keep;
}
const css = (v: string): string => getComputedStyle(document.documentElement).getPropertyValue(`--${v}`).trim();
/** The letters of the chosen language by their role: a canvas does not know CSS variables. */
export const face = (v: 'title' | 'num' | 'body' | 'hand'): string => css(v) || 'serif';
/** How much thicker her pen has to be in this language, as a part of the type size (see cjk.css). */
export const thick = (): number => parseFloat(css('thick')) || 0;
