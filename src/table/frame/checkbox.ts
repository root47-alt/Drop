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
  return h('i', { html: svg(100, 100, box + (isDone ? doodle('tick', GREEN, 13, 2) : '')) });
}
