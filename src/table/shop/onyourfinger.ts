/** What you want to buy hangs on your finger while you choose where it goes: a sticker, or a kiss under glass. */
import { Spring } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';
import type { Nav } from '../../ui/nav.ts';
import type { Flying, Place } from './flights.ts';

/** There it waits until the keys have chosen something. */
const NOWHERE: Place = [960, 940];

export class OnYourFinger {
  private readonly x: Spring;
  private readonly y: Spring;

  constructor(
    private readonly g: Game,
    readonly el: HTMLElement,
    /** It comes from here. */
    [x, y]: Place,
    /** How large it is, and how far from the mouse, so that it covers nothing that you want to look at. */
    private readonly size = 1,
    private readonly below: Place = [0, 0],
  ) {
    el.classList.add('sp-in-hand');
    this.x = new Spring(x, x, 420, 0.8);
    this.y = new Spring(y, y, 420, 0.8);
  }

  update(dt: number, nav: Nav | null): void {
    [this.x.to, this.y.to] = this.goal(nav);
    const [x, y] = [this.x.step(dt), this.y.step(dt)];
    const turn = (this.x.to - this.x.x) * 0.08 - 8;
    this.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${turn}deg) scale(${this.size})`;
  }

  /** From here it flies on. */
  get flying(): Flying {
    return { place: [this.x.x, this.y.x], size: this.size };
  }

  /** The finger is where the mouse is, or beside the thing that you have chosen with the keys. */
  private goal(nav: Nav | null): Place {
    const { mode, p } = this.g.input;
    if (mode === 'mouse') return [p.x + this.below[0], p.y + this.below[1]];
    if (!nav?.el) return NOWHERE;
    const { x1, y1 } = nav.box(nav.el);
    return [x1 - 10, y1 - 20];
  }
}
