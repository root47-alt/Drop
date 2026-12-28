/** The papers of the counter: how they are cut, and the one that you hold closer to your eyes. */
import { h } from '../../engine/dom.ts';
import { snug } from '../../ui/loud.ts';
import { PINK, paper, uri, type Sheet } from '../../ui/scrawl.ts';
import './paper.css';

/** A long name is written smaller, so that it stays on one line. */
const ONE_LINE = 48;
const SMALLEST_NAME = 30;

/** A sheet that lies in the dark, because you cannot have what it says. */
const IN_THE_DARK = '#c3b8d6';

/** Puts a cut sheet behind the words: `--rest`, `--on` with a pink edge while somebody looks at it, and `--poor`. */
export function onPaper(el: HTMLElement, seed: number): void {
  const sheet = { seed, drop: 8, line: 4.5 };
  requestAnimationFrame(() => {
    if (!el.offsetWidth) return;
    for (const name of el.querySelectorAll<HTMLElement>('.sp-name'))
      snug(name, ONE_LINE, Infinity, SMALLEST_NAME);
    const [w, high] = [el.offsetWidth, el.offsetHeight];
    const put = (name: string, more: Sheet): void =>
      el.style.setProperty(name, uri(w, high, paper(w, high, { ...sheet, ...more })));
    put('--rest', {});
    put('--on', { ink: PINK, line: 7, fill: '#fffaf0' });
    put('--poor', { fill: IN_THE_DARK });
  });
}

/** The same for a paper that is longer at one time than at another. */
export function keepOnPaper(el: HTMLElement, seed: number): void {
  new ResizeObserver(() => onPaper(el, seed)).observe(el);
}

/** A larger paper, only there while you look at something that is yours. `where` is one of its two places, see paper.css. */
export function closeUp(
  where: 'of-my-string' | 'of-my-pockets',
  words: (Node | string | false)[],
): HTMLElement {
  const sheet = h(`div.sp-paper.sp-closeup.${where}`, null, ...words);
  onPaper(sheet, 60);
  return sheet;
}

/** `+4 A`, `12 V` or `x3`: the full stop behind it belongs to the sentence. */
const NUMBERS = /([+]?\d[\d.,]*\s[VA]\b|x\d+(?:[.,]\d+)?)/;

/** Numbers have the colours of the meter, so that they can be found without reading. */
export function inColours(text: string): (Node | string)[] {
  const pieces = text.split(NUMBERS);
  return pieces.map((piece, i) => (i % 2 ? h(`b.${unitOf(piece)}`, null, piece) : piece));
}

/** The first number of a sentence, in its colour: what a lamp does, in one word. */
export function firstNumber(text: string): HTMLElement | null {
  const number = NUMBERS.exec(text)?.[0];
  return number ? h(`b.${unitOf(number)}`, null, number) : null;
}

function unitOf(number: string): 'times' | 'volts' | 'amps' {
  if (number.startsWith('x')) return 'times';
  return number.endsWith('V') ? 'volts' : 'amps';
}
