/** The price of a lamp on Watt's cable. It hangs on a long thread beside the glass, so that nothing of the painting is hidden. */
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { INK, line, svg } from '../../ui/scrawl.ts';
import { PriceTag } from './paper.ts';

/** From the neck of the lamp down to the tag. */
const LONG = 98;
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

  show(price: number, dust: number, problem?: string): void {
    this.tag.show(price, dust, problem);
  }

  hangBeside(edge: number): void {
    this.edge = edge;
    this.tie();
  }

  swing(angle: number): void {
    this.el.style.transform = `rotate(${angle.toFixed(3)}rad)`;
  }

  /** A tag with many words needs more room. Then it rather covers its own lamp than the next one. */
  private tie(): void {
    const { tag, thread, edge } = this;
    const x = Math.min(edge, FURTHEST - tag.el.offsetWidth);
    Object.assign(tag.el.style, { left: `${x}px`, top: `${LONG}px` });
    thread.innerHTML = svg(FURTHEST, LONG, overTheShoulder(x));
  }
}

/** Around the neck, over the shoulder of the glass, and down. */
const overTheShoulder = (x: number): string =>
  line(
    [
      [-3, 0, 2.6],
      [x * 0.55, 22, 2.2],
      [x * 0.94, 60, 2.2],
      [x - 1, LONG + 2, 2.6],
    ],
    INK,
    7,
  );
