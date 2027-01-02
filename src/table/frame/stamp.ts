/** A rubber stamp: letters in a worn double frame. */
import { h } from '../../engine/dom.ts';
import { paint } from '../../ui/parts.ts';
import { edges } from '../../ui/scrawl.ts';
import './stamp.css';

export interface StampOptions {
  /** Height of the letters in stage pixels. */
  size: number;
  colour: string;
  /** How crooked it stands, in degrees. */
  turn?: number;
  seed?: number;
}

/** Letters up to this height have to stay whole. */
const SMALL = 48;

/** Whoever puts a long text on a page may still make its letters smaller. The frame comes with the next picture. */
export function stampMark(text: string, { size, colour, turn = -8, seed = 1 }: StampOptions): HTMLElement {
  const look = `font-size:${size}px;color:${colour};rotate:${turn}deg`;
  const mark = h(`span.fr-stamp${size <= SMALL ? '.small' : ''}`, { style: look }, text);
  const letters = (): number => parseFloat(getComputedStyle(mark).fontSize);
  requestAnimationFrame(() => paint(mark, (w, height) => frame(w, height, letters(), colour, seed)));
  return mark;
}

/** Words on two lines leave room beside them. The frame comes as close to them as it does to a single line. */
export function tighten(mark: HTMLElement): void {
  const words = h('span', { style: 'all: unset' }, ...mark.childNodes);
  mark.append(words);
  mark.style.width = `calc(${words.offsetWidth + 1}px + 1em)`; // half a letter of paper on each side
}

/** Two frames, one inside the other: the outer one is heavy. */
function frame(w: number, height: number, size: number, colour: string, seed: number): string {
  const corners = (inset: number): [number, number][] => [
    [inset, inset],
    [w - inset, inset],
    [w - inset, height - inset],
    [inset, height - inset],
  ];
  const outer = Math.max(3, size * 0.1);
  return (
    edges(corners(outer), outer, seed, 2, colour) +
    edges(corners(outer * 2.4), outer * 0.45, seed + 5, 2, colour)
  );
}

/** Comes down hard. What it stands on gives way for a moment. */
export function press(mark: HTMLElement, under?: HTMLElement): void {
  mark.animate(
    [
      { transform: 'scale(2.6)', opacity: 0 },
      { transform: 'scale(.92)', opacity: 1, offset: 0.7 },
      { transform: 'scale(1)' },
    ],
    { duration: 240, easing: 'cubic-bezier(.5,0,.9,.6)' },
  );
  under?.animate(
    [{ translate: '0 0' }, { translate: '0 9px', offset: 0.3 }, { translate: '0 -3px', offset: 0.6 }, {}],
    { duration: 260, delay: 160 },
  );
}
