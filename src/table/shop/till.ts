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
  private readonly offer = h('b.sp-pays');
  private receipt: HTMLElement | null = null;
  /** 0 shut, 1 open. */
  private readonly pull = new Spring(0, 0, 330, 0.62);
  private drawn = 0;

  constructor(
    private readonly g: Game,
    private readonly sounds: CounterSounds,
  ) {
    this.el.append(this.picture, this.offer);
  }

  /** Prints a new receipt. The last one is torn off. `item` stands on top with its price. */
  print(words: string, item?: Item): void {
    this.tearOff();
    const receipt = h(
      'div.sp-receipt',
      null,
      item && h('div.item', null, h('span', null, item.name), h('b', null, item.price)),
      h('p', null, words),
    );
    this.receipt = receipt;
    this.el.append(receipt);
    paint(receipt, (w, high) => paper(w, high, { seed: 31, torn: 'b', drop: 7, line: 4, fill: '#fffdf4' }));
    receipt.animate([{ clipPath: 'inset(0 -20px 100% -20px)' }, { clipPath: 'inset(0 -20px -20px -20px)' }], {
      duration: 420,
      easing: 'steps(7)',
    });
    this.sounds.receipt();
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

  /** Opens the drawer and says what Watt would pay. */
  open(price: number): void {
    if (!this.pull.to) this.sounds.drawer(true);
    this.pull.to = 1;
    this.offer.textContent = this.g.tr(SHOP.wattPays, { n: price });
    this.el.classList.add('open');
    this.tearOff();
  }

  shut(): void {
    if (this.pull.to) this.sounds.drawer(false);
    this.pull.to = 0;
    this.el.classList.remove('open', 'hot');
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
