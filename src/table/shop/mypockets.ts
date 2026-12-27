/** Your pockets at Watt's counter. They are the ones of the table: here you fill them, and look at what is in them. */
import { h } from '../../engine/dom.ts';
import { trickKind, type TrickId } from '../../rules/tricks.ts';
import type { CardTable } from '../cardtable.ts';
import type { Flights, Place } from './flights.ts';
import { closeUp, inColours } from './paper.ts';
import { Purse } from './purse.ts';

/** Where the paper about a trick hangs: below the pockets, beside the last lamp. */
const BELOW_POCKETS: Place = [1714, 512];

const stop = (press: Event): void => press.stopPropagation();

export class MyPockets {
  readonly purse: Purse;
  private readonly el: HTMLElement;

  constructor(
    private readonly table: CardTable,
    flights: Flights,
  ) {
    this.el = table.hud.pockets.el;
    this.purse = new Purse(this.find('.tb-dust'), () => this.middleOf('.tb-dust'), flights);
    // At the table a press uses a trick. Here you only have it.
    this.el.addEventListener('click', stop, true);
  }

  close(): void {
    this.el.removeEventListener('click', stop, true);
  }

  /** Shows your tricks and your fuse. The dust counts for itself. */
  fill(): void {
    this.table.hud.pockets.show(this.table.run);
    this.purse.refresh();
  }

  /** Everything in them that can be looked at. */
  get tricks(): HTMLElement[] {
    return [...this.el.querySelectorAll<HTMLElement>('button')];
  }

  /** What the trick in this pocket does. */
  read(pocket: HTMLElement): HTMLElement {
    const { g } = this.table;
    const { name, text } = trickKind(pocket.dataset.trick as TrickId);
    const words = [h('b.sp-name', null, g.tr(name)), h('p', null, ...inColours(g.tr(text)))];
    return closeUp(BELOW_POCKETS, words);
  }

  placeOfTrick(pocket: number): Place {
    return this.middleOf('.tb-trick', pocket);
  }

  get placeOfFuse(): Place {
    return this.middleOf('.tb-fuse');
  }

  private find(selector: string, n = 0): HTMLElement {
    return this.el.querySelectorAll<HTMLElement>(selector)[n];
  }

  private middleOf(selector: string, n = 0): Place {
    return this.middle(this.find(selector, n));
  }

  private middle(el: HTMLElement): Place {
    const box = el.getBoundingClientRect();
    const { x, y } = this.table.g.stage.map(box.left + box.width / 2, box.top + box.height / 2);
    return [x, y];
  }
}
