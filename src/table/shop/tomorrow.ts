/** The paper about tomorrow: which night it is, and what she has trained with. Her two notes about it lie below. */
import { tomorrowsText } from '../../content/nights.ts';
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { tomorrowWith } from './ahead.ts';
import { limitLine, Notes } from './notes.ts';
import { keepOnPaper } from './paper.ts';
import './tomorrow.css';

/** The sheets are cut a little smaller than their boxes, so the boxes may lie over each other. */
const SHARED_MARGIN = 6;

export class Tomorrow {
  readonly el: HTMLElement;
  readonly notes: Notes;

  constructor(g: Game, run: Run, takeNote: (note: number) => void) {
    const { night, limit } = tomorrowWith(run);
    const title = run.again ? SHOP.onceMore : SHOP.tomorrow;
    this.notes = new Notes(g, run, takeNote);
    const areThereNotes = this.notes.all.length > 0;
    this.el = h(
      'div.sp-tomorrow',
      null,
      h('h3', null, g.tr(title, { n: night + 1 })),
      h('p.training', null, h('b', null, g.tr(SHOP.trainedWith)), ' ', g.tr(tomorrowsText(run).training)),
      // Each of her notes says its own number.
      !areThereNotes && limitLine(g, limit),
    );
    keepOnPaper(this.el, 7);
    requestAnimationFrame(() => this.makeRoom());
  }

  /** Her longest notes reach up to here. What she has trained with is the only thing that you can do without. */
  private makeRoom(): void {
    const { el, notes } = this;
    if (!notes.all.length) return;
    const bottom = el.offsetTop + el.offsetHeight;
    el.classList.toggle('short', bottom - notes.el.offsetTop > SHARED_MARGIN);
  }

  /** You have taken the other note. */
  show({ shop }: Run): void {
    this.notes.choose(shop!.chosenNote);
  }
}
