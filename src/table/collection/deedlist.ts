/**
 * The list of deeds, on both sides of a sheet, or of two. What a deed brings hangs in front of her,
 * and on her paper stands what this player has reached so far.
 */
import { COLLECTION } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { dayOf, daysInARow } from '../../rules/daily.ts';
import { DEEDS, DEED_IDS, type DeedId } from '../../rules/deeds.ts';
import { openedBy, type Profile } from '../../rules/profile.ts';
import { snug } from '../../ui/loud.ts';
import { note } from '../../ui/parts.ts';
import { checkbox } from '../frame/checkbox.ts';
import { noveltiesOf } from '../frame/novelties.ts';
import { amount, inWatts } from '../numbers.ts';
import type { Board, Exhibit } from './exhibit.ts';
import type { Showcase } from './showcase.ts';
import './deedlist.css';

/** So many deeds find room on one side, and a last line for turning the sheet over. All sides are about equally long. */
const MOST_ON_A_SIDE = 17;
const SIDES = Math.ceil(DEED_IDS.length / MOST_ON_A_SIDE);
const DEEDS_ON_A_SIDE = Math.ceil(DEED_IDS.length / SIDES);
/** The sheet is always as high as the wall. The fewer lines there are, the more room each of them has. */
const LIST = { width: 910, line: Math.floor(774 / (DEEDS_ON_A_SIDE + 1)) };
const REWARD_SIZE = 1.2;

export class DeedList implements Board {
  readonly el = h('div.co-deeds');
  readonly first: HTMLElement;
  private readonly rows: HTMLElement[];
  /** Which side of how many. */
  private readonly place = h('b');
  private side = 0;

  constructor(
    private readonly g: Game,
    private readonly showcase: Showcase,
  ) {
    const nextDeed = Math.max(
      0,
      DEED_IDS.findIndex((id) => !this.isDone(id)),
    );
    this.rows = DEED_IDS.map((id) => this.row(id));
    this.first = this.rows[nextDeed];
    this.el.style.cssText = `--line:${LIST.line}px`;
    this.el.append(...this.rows, this.turner());
    this.showSide(sideOf(nextDeed));
  }

  private showSide(side: number): void {
    this.side = side;
    this.place.textContent = `${side + 1}/${SIDES}`;
    for (const [nth, row] of this.rows.entries()) row.classList.toggle('off', sideOf(nth) !== side);
    requestAnimationFrame(() => {
      for (const row of this.rows) {
        if (!row.classList.contains('off')) snug(row.querySelector('span')!, LIST.line, LIST.width);
      }
      note(this.el, { seed: 9, ear: 'br', drop: 12, line: 5 });
    });
  }

  private turner(): HTMLElement {
    const { g } = this;
    const turnOver = (): void => {
      g.snd.sfx('page');
      this.showSide((this.side + 1) % SIDES);
      this.el.animate([{ scale: '0 1' }, { scale: '1 1' }], { duration: 160, easing: 'ease-out' });
    };
    const words = h('span', null, g.tr(COLLECTION.turnOver));
    return h('button.co-deed.co-turn', { onclick: turnOver }, words, this.place);
  }

  private isDone(id: DeedId): boolean {
    return this.g.data.profile.deeds.includes(id);
  }

  private row(id: DeedId): HTMLElement {
    const isDone = this.isDone(id);
    const row = h('button.co-deed', null, checkbox(isDone), h('span', null, this.g.tr(DEEDS[id].text)));
    row.classList.toggle('done', isDone);
    row.addEventListener('pick', () => this.showcase.show(this.reward(id)));
    row.addEventListener('click', () => this.showcase.touch());
    return row;
  }

  /** Until it has come, there are only black shapes. */
  private reward(id: DeedId): Exhibit {
    const { g } = this;
    const hasCome = g.data.profile.arrived.includes(id);
    const things = noveltiesOf(g, [{ deed: id, ...openedBy(id) }], REWARD_SIZE).map(
      ({ el, name, lightUp }) => {
        el.classList.add('there');
        if (hasCome) lightUp();
        const label = hasCome ? name : this.isDone(id) && g.tr(COLLECTION.onItsWay);
        return h('span.co-reward', null, el, label && h('b', null, label));
      },
    );
    return { state: hasCome ? 'yours' : 'unknown', things, lines: this.records() };
  }

  private records(): HTMLElement[] {
    const { g } = this;
    const rows = recordsOf(g.data.profile).map(([name, value]) =>
      h('p.co-record', null, h('span', null, g.tr(name)), h('i'), h('b', null, value)),
    );
    return [h('h2', null, g.tr(COLLECTION.records)), ...rows];
  }
}

const sideOf = (nth: number): number => Math.floor(nth / DEEDS_ON_A_SIDE);

function recordsOf(profile: Profile): [name: T, value: string][] {
  const { runs, wins, bestNight, bestWatts, longestStreak, days } = profile;
  return [
    [COLLECTION.runs, amount(runs)],
    [COLLECTION.wins, amount(wins)],
    [COLLECTION.bestNight, amount(bestNight)],
    [COLLECTION.bestWatts, inWatts(bestWatts).join(' ')],
    [COLLECTION.streak, amount(longestStreak)],
    [COLLECTION.daysInARow, amount(daysInARow(days, dayOf(new Date())))],
  ];
}
