/** Your pockets at Watt's counter. They are the ones of the table: here you fill them, and look at what is in them. */
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import { trickKind, type TrickId } from '../../rules/tricks.ts';
import type { CardTable } from '../cardtable.ts';
import type { Flights, Place } from './flights.ts';
import { closeUp, inColours } from './paper.ts';
import { Purse } from './purse.ts';

/** Where the paper about a trick or the fuse hangs: below the pockets, beside the last lamp. */
const BELOW_POCKETS: Place = [1714, 512];

const FUSE = { name: SHOP.fuse, text: SHOP.fuseText };

export class MyPockets {
  readonly purse: Purse;
  private readonly el: HTMLElement;

  constructor(
    private readonly table: CardTable,
    flights: Flights,
    private readonly look: (thing: HTMLElement) => void,
  ) {
    this.el = table.hud.pockets.el;
    this.purse = new Purse(this.find('.tb-dust'), () => this.middleOf('.tb-dust'), flights);
    this.el.addEventListener('click', this.press, true);
    this.fuse.classList.add('hit');
  }

  close(): void {
    this.el.removeEventListener('click', this.press, true);
    this.fuse.classList.remove('hit');
  }

  /** At the table a press uses a trick. Here you only have it, and look at it. */
  private readonly press = (event: Event): void => {
    event.stopPropagation();
    const thing = this.things.find((one) => one.contains(event.target as Node));
    if (thing) this.look(thing);
  };

  /** Shows your tricks and your fuse. The dust counts for itself. */
  fill(): void {
    this.table.hud.pockets.show(this.table.run);
    this.purse.refresh();
  }

  /** Everything in them that can be looked at: your tricks, and the fuse if you have one. */
  get things(): HTMLElement[] {
    const { run, hud } = this.table;
    return run.fuses ? [...hud.pockets.buttons, this.fuse] : hud.pockets.buttons;
  }

  /** What this trick does, or what the fuse is good for. */
  read(thing: HTMLElement): HTMLElement {
    const { g } = this.table;
    const { name, text } = thing === this.fuse ? FUSE : trickKind(thing.dataset.trick as TrickId);
    const words = [h('b.sp-name', null, g.tr(name)), h('p', null, ...inColours(g.tr(text)))];
    return closeUp(BELOW_POCKETS, words);
  }

  placeOfTrick(pocket: number): Place {
    return this.middleOf('.tb-trick', pocket);
  }

  get placeOfFuse(): Place {
    return this.middle(this.fuse);
  }

  private get fuse(): HTMLElement {
    return this.table.hud.pockets.fuse;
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
