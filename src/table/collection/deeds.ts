/**
 * What there is to do, and what is done. On the left hangs the same list as on the start page, on the right everything that your deeds have brought.
 * Whatever you choose hangs in front of her, and her paper tells what it is and what it takes.
 */
import { ON_ITS_WAY } from '../../content/collection.ts';
import { GOALS } from '../../content/goals.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { DeedId } from '../../rules/deeds.ts';
import { goalsOf, rewardOf, type Goal } from '../../rules/goals.ts';
import { lettering } from '../../ui/parts.ts';
import type { Sheet } from '../../ui/scrawl.ts';
import { broughtBy } from '../frame/brought.ts';
import { fitGoals, goalLine } from '../frame/goallist.ts';
import { onPaper } from '../frame/onpaper.ts';
import type { Board } from './exhibit.ts';
import { records } from './records.ts';
import { rewardAhead, rewardGot } from './rewards.ts';
import type { Showcase } from './showcase.ts';
import './deeds.css';

const LIST: Sheet = { seed: 12, torn: 'b', drop: 12, line: 5 };
/** The list ends above the button that leads back. */
const HIGHEST = 846;
/** The fewer things stand on a shelf, the larger they are. */
interface Shelf {
  width: number;
  height: number;
  largest: number;
}
/** The one beside the list. */
const BESIDE: Shelf = { width: 392, height: 790, largest: 130 };
/** Whoever has done everything needs no list any more. */
const WHOLE_WALL: Shelf = { width: 1010, height: 640, largest: 150 };

export class Deeds implements Board {
  readonly el = h('div.co-deeds');
  readonly first: HTMLElement;

  constructor(
    private readonly g: Game,
    private readonly showcase: Showcase,
  ) {
    const { profile } = g.data;
    const goals = goalsOf(profile, null).map((goal) => this.goal(goal));
    const latestFirst = [...profile.deeds].reverse().map((deed) => this.done(deed));
    const list = this.list(goals);
    this.el.append(list);
    this.el.classList.toggle('all-done', !goals.length);
    if (latestFirst.length) this.el.append(this.shelf(latestFirst, goals.length ? BESIDE : WHOLE_WALL));
    this.el.append(records(g));
    this.first = goals[0] ?? latestFirst[0];
    requestAnimationFrame(() => fitGoals(list, HIGHEST));
  }

  private list(goals: HTMLElement[]): HTMLElement {
    const { g } = this;
    const lines = goals.length ? goals : [h('p.co-nothing', null, g.tr(ON_ITS_WAY.nothingToDo))];
    return onPaper(h('div.gl', null, h('h2', null, g.tr(GOALS.toDo)), ...lines), LIST);
  }

  private shelf(things: HTMLElement[], shelf: Shelf): HTMLElement {
    const name = lettering(this.g.tr(ON_ITS_WAY.done), 3);
    const columns = columnsFor(things.length, shelf);
    const place = `--columns:${columns};--cell:${Math.min(shelf.largest, shelf.width / columns)}px`;
    return h('section.co-done', null, h('h2', null, name), h('div', { style: place }, ...things));
  }

  private goal(goal: Goal): HTMLElement {
    const line = h('button.co-goal', null, goalLine(this.g, goal));
    line.addEventListener('pick', () => this.showcase.show(rewardAhead(this.g, goal)));
    line.addEventListener('click', () => this.showcase.touch());
    return line;
  }

  private done(deed: DeedId): HTMLElement {
    const pictures = broughtBy(this.g, rewardOf(deed)).map(({ picture }) => picture);
    const button = h('button.co-got', null, ...pictures);
    button.addEventListener('pick', () => this.showcase.show(rewardGot(this.g, deed)));
    button.addEventListener('click', () => this.showcase.touch());
    return button;
  }
}

/** As few as there is room for. */
function columnsFor(count: number, { width, height }: Shelf): number {
  let columns = 3;
  while ((Math.ceil(count / columns) * width) / columns > height) columns++;
  return columns;
}
