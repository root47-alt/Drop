/** Paper below everything that is written on these pages. */
import { note } from '../../ui/parts.ts';
import type { Sheet } from '../../ui/scrawl.ts';

/**
 * The paper gets its white in the same frame in which it appears, so nobody ever sees words in the air.
 * That is what a ResizeObserver is good for: it speaks up after the layout and before the painting,
 * as soon as the element has a size and again whenever that changes.
 */
export function onPaper(el: HTMLElement, sheet: Sheet): HTMLElement {
  new ResizeObserver(() => note(el, sheet)).observe(el);
  return el;
}
