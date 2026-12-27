/** The paper about tomorrow: which night it is, what she has trained with, and how much light she can take. Her notes hang on it. */
import { tomorrowsText } from '../../content/nights.ts';
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { play } from '../../rules/run.ts';
import { amount } from '../numbers.ts';
import { Notes } from './notes.ts';
import { keepOnPaper } from './paper.ts';
import './tomorrow.css';

/** The number runs to its new value in this time. */
const COUNT_MS = 260;

export class Tomorrow {
  readonly el: HTMLElement;
  readonly notes: Notes;
  private readonly limit = h('b');
  private shown: number;

  constructor(
    private readonly g: Game,
    run: Run,
    takeNote: (note: number) => void,
  ) {
    const { night, limit } = nextNightOf(run);
    const title = run.again ? SHOP.onceMore : SHOP.tomorrow;
    this.shown = limit;
    this.limit.textContent = inWatts(limit);
    this.el = h(
      'div.sp-tomorrow',
      null,
      h('h3', null, g.tr(title, { n: night + 1 })),
      h('p.training', null, h('b', null, g.tr(SHOP.trainedWith)), ' ', g.tr(tomorrowsText(run).training)),
      h('p.limit', null, h('span', null, g.tr(SHOP.sheCanTake)), this.limit),
    );
    keepOnPaper(this.el, 7);
    this.notes = new Notes(g, run, takeNote);
  }

  /** You have taken the other note. Some house rules change how much she can take. */
  show(run: Run): void {
    this.notes.choose(run.shop!.chosenNote);
    const from = this.shown;
    const { limit: to } = nextNightOf(run);
    this.shown = to;
    if (from === to) return;
    this.limit.animate([{ scale: '1.25' }, { scale: '1' }], COUNT_MS);
    void this.g.dir.tween(COUNT_MS, (k) => {
      const isStillTrue = this.shown === to;
      if (isStillTrue) this.limit.textContent = inWatts(Math.round(from + (to - from) * k));
    });
  }
}

const inWatts = (limit: number): string => `${amount(limit)} W`;

/** Goes there in a copy of the run and looks around. */
function nextNightOf(run: Run): Run {
  const later = structuredClone(run);
  play(later, { do: 'next night' });
  return later;
}
