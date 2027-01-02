/** The moth that sits beside the chosen entry of the title. */
import { h } from '../../engine/dom.ts';
import { mothArt } from '../../ui/parts.ts';
import { svg } from '../../ui/scrawl.ts';

/** Where she sits, seen from the upper left corner of a thing, and how big she is there. */
const PLACES = {
  entry: { x: -66, y: -38, size: 1 },
  small: { x: -54, y: -16, size: 0.74 },
  cord: { x: -34, y: -44, size: 0.9 },
} as const;
/** She never leaves the picture. */
const LEFTMOST = 16;

export class Moth {
  readonly el = h('div.tm-moth', { html: svg(92, 92, mothArt(3)) });

  /** She flies to the thing with this corner. */
  flyTo(corner: { x0: number; y0: number }, kind: keyof typeof PLACES): void {
    const { el } = this;
    const { x, y, size } = PLACES[kind];
    const left = Math.max(LEFTMOST, corner.x0 + x);
    el.style.transform = `translate(${left}px, ${corner.y0 + y}px) rotate(-16deg) scale(${size})`;
    el.classList.add('on');
    el.classList.remove('fly');
    void el.offsetWidth; // so that the flight begins anew
    el.classList.add('fly');
  }
}
