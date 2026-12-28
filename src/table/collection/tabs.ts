/** Paper tags on a cable: the pages of the collection, and how much of each you have found. */
import { NEWS } from '../../content/collection.ts';
import { COLLECTION } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { cap, note } from '../../ui/parts.ts';
import { peg, svg } from '../../ui/scrawl.ts';
import { cable } from '../frame/garland.ts';
import './tabs.css';

export const PAGES = ['lamps', 'things', 'deeds', 'endings', 'news', 'her'] as const;
export type PageId = (typeof PAGES)[number];

const NAMES: Record<PageId, T> = { ...COLLECTION, news: NEWS.tab };

/** So many are found, of so many that there are. */
export type Count = readonly [found: number, all: number];

export class Tabs {
  readonly el = h('div.co-tabs', null, h('span.co-line', { html: cable(1140, 14) }));
  private readonly tags: Record<PageId, HTMLElement>;

  constructor(g: Game, counts: Record<PageId, Count>, onTurn: (page: PageId) => void) {
    this.tags = Object.fromEntries(
      PAGES.map((page, nth) => [page, tag(g.tr(NAMES[page]), counts[page], nth, () => onTurn(page))]),
    ) as Record<PageId, HTMLElement>;
    this.el.append(cap('prev'), ...Object.values(this.tags), cap('next'));
  }

  /** The page that is open: its tag is white and hangs lower. */
  mark(open: PageId): void {
    PAGES.forEach((page, nth) => {
      const isOpen = page === open;
      this.tags[page].classList.toggle('open', isOpen);
      note(this.tags[page], { seed: nth * 5 + 2, fill: isOpen ? '#fff3dc' : '#b7a9cc', drop: 6, line: 4.5 });
    });
  }
}

function tag(name: string, [found, all]: Count, nth: number, turn: () => void): HTMLElement {
  return h(
    `button.co-tab${found >= all ? '.complete' : ''}`,
    { onclick: turn, 'data-go': 'tab' },
    h('i.co-peg', { html: svg(60, 110, peg(nth + 3)) }),
    h('b', null, name),
    h('small', null, `${found}/${all}`),
  );
}
