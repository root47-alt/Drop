/** The list of deeds. What a deed brings hangs in front of her, and on the paper stands what this player has reached so far. */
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
import { amount } from '../numbers.ts';
import type { Board, Exhibit } from './exhibit.ts';
import type { Showcase } from './showcase.ts';
import './deedlist.css';

/** The place for all deeds, and the height of a line if there is room enough. */
const LIST = { width: 910, height: 800, line: 58 };
const REWARD_SIZE = 1.2;

export class DeedList implements Board {
  readonly el = h('div.co-deeds');
  readonly first: HTMLElement;

  constructor(
    private readonly g: Game,
    private readonly showcase: Showcase,
  ) {
    const line = Math.min(LIST.line, LIST.height / DEED_IDS.length);
    const rows = DEED_IDS.map((id) => this.row(id));
    this.el.style.cssText = `--line:${line}px`;
    this.el.append(...rows);
    this.first = rows.find((_, nth) => !this.isDone(DEED_IDS[nth])) ?? rows[0];
    requestAnimationFrame(() => {
      note(this.el, { seed: 9, torn: 'b', drop: 12, line: 5 });
      for (const row of rows) snug(row.querySelector('span')!, line, LIST.width);
    });
  }

  private isDone = (id: DeedId): boolean => this.g.data.profile.deeds.includes(id);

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

function recordsOf(profile: Profile): [name: T, value: string][] {
  const { runs, wins, bestNight, bestWatts, longestStreak, days } = profile;
  return [
    [COLLECTION.runs, amount(runs)],
    [COLLECTION.wins, amount(wins)],
    [COLLECTION.bestNight, amount(bestNight)],
    [COLLECTION.bestWatts, `${amount(bestWatts)} W`],
    [COLLECTION.streak, amount(longestStreak)],
    [COLLECTION.daysInARow, amount(daysInARow(days, dayOf(new Date())))],
  ];
}
