/** Watt's till. It prints his few words on a receipt, and its drawer opens for a lamp that you want to sell. */
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import { clamp, Spring } from '../../engine/ease.ts';
import type { Pt } from '../../engine/stage.ts';
import type { Game } from '../../game.ts';
import { paint } from '../../ui/parts.ts';
import { paper } from '../../ui/scrawl.ts';
import type { CounterSounds } from '../countersounds.ts';
import { drawer } from './drawings.ts';
import type { Place } from './flights.ts';
import './till.css';

/** Where dust goes in and comes out, on the stage. */
export const SLOT: Place = [1652, 700];
/** The middle of the open drawer. */
export const DRAWER: Place = [1580, 762];
/** Whatever you let go over the till falls into the drawer. */
const REACH = { left: 1420, top: 500, right: 1910, bottom: 900 } as const;

/** What you have bought or sold. The price is written as Watt writes it. */
export interface Item {
  name: string;
  price: string;
}

export class Till {
  readonly el = h('div.sp-till');
  private readonly picture = h('i.sp-drawer');
  private receipt: HTMLElement | null = null;
  /** 0 shut, 1 open. */
  private readonly pull = new Spring(0, 0, 330, 0.62);
  private drawn = 0;

  constructor(
    private readonly g: Game,
    private readonly sounds: CounterSounds,
  ) {
    this.el.append(this.picture);
  }

  /** A few words of Watt. What you have bought or sold stands above them with its price. */
  print(words: string, item?: Item): void {
    const bought = item && h('div.item', null, h('span', null, item.name), h('b', null, item.price));
    this.feed(h('div.sp-receipt', null, bought, h('p', null, words)));
    this.sounds.receipt();
  }

  /** What Watt would pay for the lamp in your hand. */
  offer(price: number): void {
    const words = h('span', null, this.g.tr(SHOP.wattPays));
    this.feed(h('div.sp-receipt.offer', null, words, h('b', null, String(price)), h('i.sp-jar')));
  }

  /** Paper comes out of the till, line after line. The last receipt is torn off. */
  private feed(receipt: HTMLElement): void {
    this.tearOff();
    this.receipt = receipt;
    this.el.append(receipt);
    paint(receipt, (w, high) => paper(w, high, { seed: 31, torn: 'b', drop: 7, line: 4, fill: '#fffdf4' }));
    receipt.animate([{ clipPath: 'inset(0 -20px 100% -20px)' }, { clipPath: 'inset(0 -20px -20px -20px)' }], {
      duration: 420,
      easing: 'steps(7)',
    });
  }

  private tearOff(): void {
    const old = this.receipt;
    this.receipt = null;
    const fall = old?.animate(
      [{ transform: 'rotate(2deg)' }, { transform: 'translate(-60px, 300px) rotate(-24deg)', opacity: 0 }],
      { duration: 300, easing: 'ease-in', fill: 'forwards' },
    );
    if (fall) fall.onfinish = () => old!.remove();
  }

  /** The drawer comes out. */
  open(): void {
    if (!this.pull.to) this.sounds.drawer(true);
    this.pull.to = 1;
  }

  /** An offer ends with it. */
  shut(): void {
    if (this.pull.to) this.sounds.drawer(false);
    this.pull.to = 0;
    this.warm(false);
    if (this.receipt?.classList.contains('offer')) this.tearOff();
  }

  /** The lamp hangs right over it. */
  warm(isOver: boolean): void {
    this.el.classList.toggle('hot', isOver);
  }

  isUnder({ x, y }: Pt): boolean {
    return x > REACH.left && x < REACH.right && y > REACH.top && y < REACH.bottom;
  }

  update(dt: number): void {
    const open = clamp(this.pull.step(dt), 0, 1.1);
    if (Math.abs(open - this.drawn) < 0.004) return;
    this.drawn = open;
    this.picture.innerHTML = open > 0.01 ? drawer(open) : '';
  }
}
