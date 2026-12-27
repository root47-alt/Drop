/** A small piece of paper behind a word or a number. The big sheets (ui/scrawl.ts) keep a wide margin, and there would be nothing left of them. */
import type { P2 } from '../../art/brush.ts';
import { paint } from '../../ui/parts.ts';
import { at, edges, INK, PAPER, poly } from '../../ui/scrawl.ts';

/** Cuts it once the word has its size. */
export function onScrap(el: HTMLElement, seed: number, fill = PAPER): void {
  requestAnimationFrame(() => paint(el, (w, high) => scrap(w, high, seed, fill)));
}

function scrap(w: number, high: number, seed: number, fill: string): string {
  const lean = (seed % 5) - 2;
  const corners: P2[] = [
    [5, 6 + lean],
    [w - 7, 5 - lean],
    [w - 9 + lean, high - 10],
    [8 - lean, high - 8],
  ];
  const shape = poly(corners);
  return (
    at(shape, INK, 'transform="translate(4 6)"') +
    at(shape, fill) +
    edges(corners, 4, seed, Math.min(4, w / 30))
  );
}
