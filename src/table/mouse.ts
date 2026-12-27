/**
 * The mouse at the table. Her cards and the lamps are painted on the stage, so it has to ask what lies under it.
 * What is lifted is what a click takes.
 */
import type { Pt } from '../engine/stage.ts';
import type { Nav } from '../ui/nav.ts';
import type { CardTable } from './cardtable.ts';
import type { Spots } from './spots.ts';

/** A mouse that moves less than this between looking and clicking has not moved at all. */
const SAME_PLACE = 2;

const isPainted = (thing: HTMLElement | null): thing is HTMLElement => !!thing?.classList.contains('tb-spot');

export class Mouse {
  /** Where it was when it looked for the last time. */
  private last: Pt | null = null;

  constructor(
    private readonly table: CardTable,
    private readonly spots: Spots,
    private readonly nav: Nav,
  ) {}

  /** The card under it is lifted, or the lamp glows. Her fan waits for a mouse that lies on it. */
  look(p: Pt): HTMLElement | null {
    const thing = this.spots.at(p);
    this.last = { ...p };
    if (thing) this.nav.focus(thing);
    else if (isPainted(this.nav.el)) this.nav.focus(null);
    this.table.fan.keepStill(!!thing && this.spots.cards.includes(thing));
    this.table.g.stage.root.style.cursor = thing ? 'pointer' : '';
    return thing;
  }

  /** What a press at this place is meant for. */
  thingAt(p: Pt): HTMLElement | null {
    const { last, nav, table } = this;
    const isFinger = table.g.input.mode === 'touch';
    const hasLooked = !isFinger && !!last && Math.hypot(p.x - last.x, p.y - last.y) < SAME_PLACE;
    return hasLooked && isPainted(nav.el) ? nav.el : this.spots.at(p);
  }

  /** You have chosen, and there is nothing to point at any more. */
  end(): void {
    this.table.fan.keepStill(false);
    this.table.g.stage.root.style.cursor = '';
  }
}
