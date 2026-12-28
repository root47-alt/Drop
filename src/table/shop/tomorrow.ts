/** The paper about tomorrow: which night it is, and what she has trained with. Her two notes about it lie below. */
import { tomorrowsText } from '../../content/nights.ts';
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { snug } from '../../ui/loud.ts';
import { tomorrowWith } from './ahead.ts';
import { limitLine, Notes } from './notes.ts';
import { keepOnPaper } from './paper.ts';
import './tomorrow.css';

/** The sheets are cut a little smaller than their boxes, so the boxes may lie over each other. */
const SHARED_MARGIN = 6;
/** From the tenth night on the heading is longer than its paper is wide. Then it is written smaller, but never smaller than this. */
const SMALLEST_HEADING = 28;

export class Tomorrow {
  readonly el: HTMLElement;
  readonly notes: Notes;

  constructor(g: Game, run: Run, takeNote: (note: number) => void) {
    const { night, limit } = tomorrowWith(run);
    const heading = h('h3', null, g.tr(run.again ? SHOP.onceMore : SHOP.tomorrow, { n: night + 1 }));
    this.notes = new Notes(g, run, takeNote);
    const areThereNotes = this.notes.all.length > 0;
    this.el = h(
      'div.sp-tomorrow',
      null,
      heading,
      h('p.training', null, h('b', null, g.tr(SHOP.trainedWith)), ' ', g.tr(tomorrowsText(run).training)),
      // Each of her notes says its own number.
      !areThereNotes && limitLine(g, limit),
    );
    keepOnPaper(this.el, 7);
    requestAnimationFrame(() => {
      snug(heading, Infinity, heading.clientWidth, SMALLEST_HEADING);
      this.makeRoom();
    });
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
