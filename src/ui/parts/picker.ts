/** One of a few words. The chosen one is circled. */
import type { P3 } from '../../art/places.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { dice, line } from '../scrawl.ts';
import { paint } from './background.ts';
import { lettering } from './lettering.ts';
import { onLeftRight } from './leftright.ts';
import './picker.css';

interface Item<A> {
  /** The value, and the word for it. */
  v: A;
  t: string;
  cls?: string;
}

/** Type sizes of the words, and the room for all of them side by side. */
const BIGGEST = 42;
const SMALLEST = 32;
const ROOM = 604;

/**
 * With a mouse every word is a button. With keys the whole row is one stop and left and right move the circle, so that nothing else on the page can look chosen.
 * `late`: with keys it waits so many milliseconds until the circle stands still, for something that takes a while.
 */
export function picker<A>(
  items: readonly Item<A>[],
  get: () => A,
  set: (value: A) => void,
  label: string,
  g: Game,
  seed = 1,
  late = 0,
): HTMLElement {
  let chosen = Math.max(0, items.map(({ v }) => v).indexOf(get()));
  let waiting = 0;
  const words = items.map(({ t, cls }, i) => {
    const onclick = (event: Event): void => {
      event.stopPropagation();
      choose(i);
    };
    return h(`button.tm-opt${cls ? `.${cls}` : ''}`, { onclick }, lettering(t, seed + i, 0.6));
  });
  const row = h('span.opts', null, ...words);
  const element = h('div.tm-pick.hit', null, h('span.lb', null, label), row);

  const choose = (i: number, wait = 0): void => {
    chosen = (i + items.length) % items.length;
    g.snd.sfx('pencil', { vol: 0.7 });
    draw();
    const { v } = items[chosen];
    clearTimeout(waiting);
    if (!wait) set(v);
    else {
      waiting = window.setTimeout(() => {
        if (element.isConnected) set(v);
      }, wait);
    }
  };
  const draw = (): void =>
    words.forEach((word, i) => {
      const isChosen = i === chosen;
      word.classList.toggle('yes', isChosen);
      word.setAttribute('aria-pressed', String(isChosen));
      if (!isChosen) word.style.backgroundImage = '';
      else {
        requestAnimationFrame(() => {
          if (i === chosen) paint(word, (width, height) => loop(width, height, seed + i));
        });
      }
    });

  onLeftRight(element, (step) => choose(chosen + step, late));
  element.addEventListener('click', () => choose(chosen + 1, late));
  requestAnimationFrame(() => {
    if (!element.classList.contains('rows')) fitSideBySide(row);
    draw();
  });
  return element;
}

function fitSideBySide(row: HTMLElement): void {
  for (let size = BIGGEST - 1; size >= SMALLEST && row.offsetWidth > ROOM; size--) {
    row.style.setProperty('--fs', `${size}px`);
  }
}

/** A word circled in one go with a red pen, a little more than once round. Fuller than an ellipse, so that it keeps off the first and the last letter. */
export function loop(width: number, height: number, seed = 1, colour = '#d9155a'): string {
  const [middleX, middleY] = [width / 2, height / 2];
  const places = Array.from({ length: 17 }, (_, i): P3 => {
    const t = i / 16;
    const angle = -2.5 + t * 6.9;
    const reachX = middleX - 6 - 5 * dice(i, seed) - t * 3;
    const reachY = middleY - 9 - 5 * dice(i, seed + 3) - t * 4;
    return [
      middleX + fuller(Math.cos(angle)) * reachX,
      middleY + fuller(Math.sin(angle)) * reachY,
      3 + 3.4 * Math.sin(t * 3.1),
    ];
  });
  return line(places, colour, seed);
}

const fuller = (value: number): number => Math.sign(value) * Math.abs(value) ** 0.72;
