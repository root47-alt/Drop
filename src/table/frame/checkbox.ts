/** A box drawn by hand, empty or with a green tick in it. */
import { h } from '../../engine/dom.ts';
import { doodle, edges, INK, svg } from '../../ui/scrawl.ts';

const GREEN = '#1d7a4a';

export function checkbox(isDone: boolean): HTMLElement {
  const box = edges(
    [
      [14, 16],
      [86, 14],
      [87, 86],
      [13, 85],
    ],
    7,
    3,
    2,
    INK,
  );
  return h('i', { html: svg(100, 100, box + (isDone ? tick(GREEN) : '')) });
}

/** Only the tick. It has a white edge, so that it can lie across a picture. */
export const tickMark = (): HTMLElement =>
  h('i.fr-tick', { html: svg(100, 100, tick('#fff6e6', 24) + tick(GREEN)) });

const tick = (colour: string, thick = 13): string => doodle('tick', colour, thick, 2);
