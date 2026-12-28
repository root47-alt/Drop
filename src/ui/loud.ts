/** Words outside of the typed lines. */
import { h } from '../engine/dom.ts';
import { getLang, marked, tr, type T } from '../engine/i18n.ts';
import { fold, spaceless, words } from '../engine/words.ts';

/**
 * Chinese and Japanese: the lines of a text end where a reader would stop (see fold), not where the paper happens to end. `e` is the block that holds the pieces, on the page already.
 * There are as many lines as before, so everything that was measured before is still right; only a bubble that grows with its text has to be drawn afterwards.
 */
export function settle(e: HTMLElement): void {
  if (!spaceless(getLang()) || !e.offsetWidth || e.querySelector('br')) return;
  const l: HTMLElement[] = [],
    PIECE = 'word, .w, .whole';
  let odd = false,
    end = false; /* a heading may stand above the text, but nothing in the middle of it */
  const walk = (x: Element): void => {
    for (const n of x.childNodes) {
      if (!(n instanceof HTMLElement)) {
        if (/[^ ]/.test(n.textContent!)) odd = true;
        continue;
      }
      const { display, position } = getComputedStyle(n);
      if (position === 'absolute' || display === 'none') continue;
      if (!display.startsWith('inline')) end ||= l.length > 0;
      else if (n.matches(PIECE) || !n.querySelector(PIECE)) {
        l.push(n);
        odd ||= end;
      } else walk(n);
    }
  };
  walk(e);
  const one = l[0],
    end1 = l.at(-1);
  if (
    !one ||
    !end1 ||
    odd ||
    l.some((x) => x.offsetParent !== one.offsetParent) ||
    end1.offsetTop - one.offsetTop < one.offsetHeight / 2
  )
    return;
  /* nothing to do when all of it stands on one line */ const c = getComputedStyle(e),
    wide = e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
  const was = e.style.whiteSpace;
  e.style.whiteSpace = 'nowrap';
  const at = l.map((x) => ({ s: x.textContent!, x: x.offsetLeft, w: x.offsetWidth }));
  e.style.whiteSpace = was;
  for (const i of fold(at, wide)) l[i]!.after(h('br'));
}
/** The pieces that were made just now. As soon as their text stands on the page, its lines are settled; some papers are written first and put up later. */
let fresh: HTMLElement[] = [];
const block = (e: HTMLElement): HTMLElement | null => {
  let p = e.parentElement;
  while (p && getComputedStyle(p).display === 'inline') p = p.parentElement;
  return p;
};
const tidy = (l: HTMLElement[], left = 180): void => {
  const wait: HTMLElement[] = [],
    on = new Set<HTMLElement>();
  for (const e of l) {
    const b = e.isConnected ? block(e) : null;
    if (b?.offsetWidth) on.add(b);
    else wait.push(e);
  }
  for (const b of on) settle(b);
  if (wait.length && left) requestAnimationFrame(() => tidy(wait, left - 1));
};
/** A word that may not be cut. Long ones may, or they would hang out of a narrow note. Its own tag, because many a style sheet has plans for every span. */
function piece(s: string): Node | string {
  if (!s.trim()) return s.includes('\n') ? '\n' : ' ';
  const e = h(s.length > 1 && s.length < 8 ? 'word.whole' : 'word', null, s);
  if (!fresh.length)
    queueMicrotask(() => {
      const l = fresh;
      fresh = [];
      tidy(l);
    });
  fresh.push(e);
  return e;
}
/** One sentence or a label in pieces like that. Where the text begins a new line, it does so in every language. */
export const whole = (s: string): (Node | string)[] =>
  spaceless(getLang())
    ? s
        .split('\n')
        .flatMap((line, i) => [...(i ? ['\n'] : []), ...words(line, getLang()).map((w) => piece(w.s))])
    : [s];
/** A text for everything that is not typed sign by sign: answers, headlines. Loud words stand in <b>. Where a line may end is up to the browser, but it may not tear a word: in Chinese it would cut anywhere, 真|人, and in Japanese it looks for the end of a phrase (word-break: auto-phrase) and guesses wrong in one text out of seven, も|うじき. */
export function loud(text: T | string): (Node | string)[] {
  const out: (Node | string)[] = [],
    one = spaceless(getLang());
  let b: Node | null = null; // *two words* are one loud piece there
  for (const w of words(marked(text), getLang())) {
    const n = one ? piece(w.s) : w.s,
      p = out.at(-1);
    let i = out.length - 1;
    if (w.hangs && p instanceof Node) {
      const q = p === b && b.childNodes.length > 1 ? (i++, h('b', null, b.lastChild)) : p;
      /* of a loud piece only the last word */ out[i] = h(
        'word.whole',
        null,
        q,
        w.loud ? h('b', null, n) : w.s,
      );
      b = null;
      continue;
    }
    if (w.loud) {
      if (one && b) b.appendChild(typeof n === 'string' ? document.createTextNode(n) : n);
      else out.push((b = h('b', null, n)));
      continue;
    }
    b = null;
    if (typeof p === 'string' && typeof n === 'string') out[i] = p + n;
    else out.push(n);
  }
  return out;
}
/** The same where a capital is just a capital (your answers): there only languages without them need the colour. */
export const caps = (text: T | string): (Node | string)[] => (spaceless(getLang()) ? loud(text) : [tr(text)]);
/** A translation may be longer than its paper. Makes the letters smaller until they are no higher than `high` and no wider than `wide`, but never too small to read. The element has to be on the page already. */
export function snug(
  e: HTMLElement,
  high: number,
  wide = Infinity,
  least = getLang() === 'ja' ? 30 : 28,
): void {
  for (const x of e.querySelectorAll('br')) x.remove();
  const keep = e.style.height;
  e.style.height = 'auto';
  let s = parseFloat(getComputedStyle(e).fontSize);
  while (s > least && (e.offsetHeight > high || e.scrollWidth > wide)) e.style.fontSize = `${--s}px`;
  e.style.height = keep;
  settle(e);
}
const css = (v: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(`--${v}`).trim();
/** The letters of the chosen language by their role: a canvas does not know CSS variables. */
export const face = (v: 'title' | 'num' | 'body' | 'hand'): string => css(v) || 'serif';
/** How much thicker her pen has to be in this language, as a part of the type size (see cjk.css). */
export const thick = (): number => parseFloat(css('thick')) || 0;
