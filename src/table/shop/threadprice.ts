/** The price of a lamp on Watt's cable. It hangs on a long thread beside the glass, so that nothing of the painting is hidden. */
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { INK, line, svg } from '../../ui/scrawl.ts';
import { PriceTag } from './pricetag.ts';

/** From the neck of the lamp down to the lower edge of the tag. Right below it begins the name on the tallest of the papers. */
const DEEPEST = 150;
/** Further to the right hangs the next lamp. */
const FURTHEST = 188;

export class ThreadPrice {
  readonly el = h('span.sp-price');
  private readonly tag: PriceTag;
  private readonly thread = h('i.sp-thread');
  /** How far its lamp reaches to the right. */
  private edge = 0;

  constructor(g: Game, seed: number) {
    this.tag = new PriceTag(g, seed);
    this.el.append(this.thread, this.tag.el);
    // Its words change with your dust, and so does its width.
    new ResizeObserver(() => this.tie()).observe(this.tag.el);
  }

  show(price: number, dust: number): void {
    this.tag.show(price, dust);
  }

  hangBeside(edge: number): void {
    this.edge = edge;
    this.tie();
  }

  swing(angle: number): void {
    this.el.style.transform = `rotate(${angle.toFixed(3)}rad)`;
  }

  /** A tag with many words needs more room. Then it rather covers its own lamp than the next one or a name. */
  private tie(): void {
    const { tag, thread, edge } = this;
    const x = Math.min(edge, FURTHEST - tag.el.offsetWidth);
    const y = DEEPEST - tag.el.offsetHeight;
    Object.assign(tag.el.style, { left: `${x}px`, top: `${y}px` });
    thread.innerHTML = svg(FURTHEST, DEEPEST, overTheShoulder(x, y));
  }
}

/** Around the neck, over the shoulder of the glass, and down. */
const overTheShoulder = (x: number, y: number): string =>
  line(
    [
      [-3, 0, 2.6],
      [x * 0.55, y * 0.22, 2.2],
      [x * 0.94, y * 0.61, 2.2],
      [x - 1, y + 2, 2.6],
    ],
    INK,
    7,
  );
