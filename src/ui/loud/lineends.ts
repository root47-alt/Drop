/** Chinese and Japanese have no spaces: here the lines of a text end where a reader would stop, and not where the paper happens to end. */
import { h } from '../../engine/dom.ts';
import { getLang } from '../../engine/i18n.ts';
import { fold, spaceless } from '../../engine/words.ts';

/** What is never cut: the words of loud.ts and of a typed line (line.ts). */
const PIECE = 'word, .w, .whole';
/** So many frames long a word waits until its text stands on the page. */
const PATIENCE = 180;

/**
 * Sets the ends of the lines. `text` is the block that holds the pieces, on the page already.
 * There are as many lines as before, so everything that was measured before is still right; only a bubble that grows with its text has to be drawn afterwards.
 */
export function settle(text: HTMLElement): void {
  if (!spaceless(getLang()) || !text.offsetWidth || text.querySelector('br')) return;
  const pieces = piecesOf(text);
  if (!pieces || isOneLine(pieces)) return;
  for (const i of fold(onOneLine(text, pieces), innerWidthOf(text))) pieces[i].after(h('br'));
}

/** The pieces in the order of reading. None if something else stands between them: then the browser breaks the lines. */
function piecesOf(text: HTMLElement): HTMLElement[] | null {
  const pieces: HTMLElement[] = [];
  let isAtItsEnd = false;
  /** False as soon as something does not fit. */
  const collect = (parent: Element): boolean => {
    for (const node of parent.childNodes) {
      if (!(node instanceof HTMLElement)) {
        if (/[^ ]/.test(node.textContent!)) return false;
        continue;
      }
      const { display, position } = getComputedStyle(node);
      if (position === 'absolute' || display === 'none') continue;
      if (!display.startsWith('inline')) {
        // A heading may stand above the text, but nothing in the middle of it.
        isAtItsEnd ||= pieces.length > 0;
      } else if (node.matches(PIECE) || !node.querySelector(PIECE)) {
        if (isAtItsEnd) return false;
        pieces.push(node);
      } else if (!collect(node)) return false;
    }
    return true;
  };
  if (!collect(text) || !pieces.length) return null;
  const isInOnePlace = pieces.every((piece) => piece.offsetParent === pieces[0].offsetParent);
  return isInOnePlace ? pieces : null;
}

const isOneLine = (pieces: readonly HTMLElement[]): boolean =>
  pieces[pieces.length - 1].offsetTop - pieces[0].offsetTop < pieces[0].offsetHeight / 2;

/** Where the pieces would lie on one endless line, as `fold` wants to know it. */
function onOneLine(text: HTMLElement, pieces: readonly HTMLElement[]): { s: string; x: number; w: number }[] {
  const usual = text.style.whiteSpace;
  text.style.whiteSpace = 'nowrap';
  const places = pieces.map((piece) => ({
    s: piece.textContent!,
    x: piece.offsetLeft,
    w: piece.offsetWidth,
  }));
  text.style.whiteSpace = usual;
  return places;
}

function innerWidthOf(text: HTMLElement): number {
  const { paddingLeft, paddingRight } = getComputedStyle(text);
  return text.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
}

// ---------------------------------------------------------------- texts that are only just being written
/** Words that were made just now. Some papers are written first and put up later. */
let fresh: HTMLElement[] = [];

/** As soon as the text around this word stands on the page, its lines are settled. */
export function settleSoon(word: HTMLElement): void {
  if (!fresh.length) {
    queueMicrotask(() => {
      const words = fresh;
      fresh = [];
      settleTextsOf(words, PATIENCE);
    });
  }
  fresh.push(word);
}

function settleTextsOf(words: readonly HTMLElement[], frames: number): void {
  const texts = new Set<HTMLElement>();
  const waiting: HTMLElement[] = [];
  for (const word of words) {
    const text = word.isConnected ? blockAround(word) : null;
    if (text?.offsetWidth) texts.add(text);
    else waiting.push(word);
  }
  for (const text of texts) settle(text);
  if (waiting.length && frames) requestAnimationFrame(() => settleTextsOf(waiting, frames - 1));
}

function blockAround(word: HTMLElement): HTMLElement | null {
  let around = word.parentElement;
  while (around && getComputedStyle(around).display === 'inline') around = around.parentElement;
  return around;
}
