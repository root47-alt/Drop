/** Two paper tags above the strings: the week with its scenes, or just cards. The second one is locked until a week was won. */
import { JUST_CARDS } from '../../content/justcards.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { cap, note } from '../../ui/parts.ts';
import { peg, svg } from '../../ui/scrawl.ts';
import { padlock } from './padlock.ts';
import './modes.css';

export type Mode = 'week' | 'just cards';

const PAPER = { open: '#fff3dc', closed: '#b7a9cc' };

export class ModeTags {
  readonly el = h('div.mo');
  private readonly tags: Record<Mode, HTMLElement>;

  constructor(
    private readonly g: Game,
    private readonly mayPlayJustCards: boolean,
    onPick: (mode: Mode) => void,
  ) {
    const tag = (mode: Mode, name: T, nth: number): HTMLElement =>
      h(
        'button.mo-tag',
        { onclick: () => onPick(mode), 'data-go': mode === 'week' ? 'week' : 'cards' },
        h('i.mo-peg', { html: svg(60, 110, peg(nth + 3)) }),
        h('b', null, this.g.tr(name)),
      );
    this.tags = {
      week: tag('week', JUST_CARDS.week, 0),
      'just cards': tag('just cards', JUST_CARDS.name, 1),
    };
    const { week, 'just cards': justCards } = this.tags;
    if (this.mayPlayJustCards) {
      this.el.append(cap('prev'), week, justCards, cap('next'));
    } else {
      justCards.append(padlock());
      this.el.append(week, justCards);
    }
  }

  /** The chosen one is white and hangs lower. */
  mark(chosen: Mode): void {
    Object.entries(this.tags).forEach(([mode, tag], nth) => {
      const isChosen = mode === chosen;
      tag.classList.toggle('open', isChosen);
      note(tag, { seed: nth * 5 + 2, fill: isChosen ? PAPER.open : PAPER.closed, drop: 6, line: 4.5 });
    });
  }

  /** It is not yours yet. */
  rattle(): void {
    this.tags['just cards'].querySelector('.sr-lock')?.animate(
      [0, -14, 12, -9, 6, 0].map((turn) => ({ rotate: `${turn}deg` })),
      { duration: 420 },
    );
  }
}
