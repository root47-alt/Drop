/** Your dust runs to Watt's till, and his runs to your purse. The number follows the grains, never the other way round. */
import type { Flights, Place } from './flights.ts';

export class Purse {
  /** What the purse shows. The run already knows better: some grains are still in the air. */
  private shown = 0;
  private readonly number: HTMLElement;

  constructor(
    private readonly el: HTMLElement,
    private readonly place: () => Place,
    private readonly flights: Flights,
  ) {
    this.number = el.querySelector('b')!;
  }

  show(dust: number): void {
    this.shown = dust;
    this.refresh();
  }

  /** Somebody else has written on the purse. */
  refresh(): void {
    this.number.textContent = String(this.shown);
  }

  /** The number goes down at once, and the grains leave. */
  pay(dust: number, till: Place): void {
    this.count(-dust);
    void this.flights.dust(dust, this.place(), till, () => {});
  }

  /** Every grain that lands counts. */
  earn(dust: number, till: Place): void {
    void this.flights.dust(dust, till, this.place(), () => this.count(1));
  }

  /** Not enough in it. */
  shake(): void {
    this.el.animate(
      [{ translate: '-9px 0' }, { translate: '8px 0' }, { translate: '-5px 0' }, { translate: '0 0' }],
      240,
    );
  }

  private count(change: number): void {
    this.show(this.shown + change);
    const size = change > 0 ? 1.2 : 0.86;
    this.el.animate([{ transform: `scale(${size})` }, { transform: 'none' }], {
      duration: 220,
      easing: 'ease-out',
    });
  }
}
