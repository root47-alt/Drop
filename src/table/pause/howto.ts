/** How it works, as a comic. One page is a round, the other one a night. */
import { HOW_IT_WORKS } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { snug } from '../../ui/loud.ts';
import { btn, lettering, win, type Pane } from '../../ui/parts.ts';
import { edges, svg } from '../../ui/scrawl.ts';
import { M } from '../../ui/strings_menu.ts';
import { loadLampMeasures } from '../frame/hanglamp.ts';
import { loadLamps, type LampPictures } from '../lampart.ts';
import { FRAME, PICTURES, type PanelId } from './panels.ts';
import './howto.css';

interface Page {
  title: T;
  panels: Partial<Record<PanelId, T>>;
}

const { round, roundSteps, night, nightSteps } = HOW_IT_WORKS;
const PAGES: readonly [Page, Page] = [
  { title: round, panels: roundSteps },
  { title: night, panels: nightSteps },
];
/** The words of a panel are never higher than this. */
const WORDS_HIGH = 262;
const TURN_MS = 190;

/** Resolves when the reader has had enough. */
export async function openHowItWorks(g: Game): Promise<void> {
  const [lamps] = await Promise.all([loadLamps(g.gfx), loadLampMeasures()]);
  await new Comic(g, lamps).closed;
}

class Comic {
  readonly closed: Promise<void>;
  private readonly sheet: Pane;
  private at = 0;

  constructor(
    private readonly g: Game,
    private readonly lamps: LampPictures,
  ) {
    this.sheet = win(g, {
      ...{ w: 1820, h: 1000, y: 40, rot: -0.5, tape: false, cls: 'hw' },
      sheet: { seed: 15, torn: 'b', drop: 16 },
      first: (page) => page.querySelector<HTMLElement>('.hot'),
      turn: () => this.turn(),
    });
    this.closed = this.sheet.done;
    this.write();
  }

  /** There are only two pages, so both directions lead to the other one. */
  private turn(): void {
    this.at = 1 - this.at;
    this.g.snd.sfx('page');
    this.write();
    const { nav, page } = this.sheet;
    if (this.g.input.mode === 'keys') nav.focus(page.querySelector<HTMLElement>('.hot'), true);
    const from = this.at ? 'translateX(120px) rotate(1.5deg)' : 'translateX(-120px) rotate(-1.5deg)';
    this.page.animate(
      [
        { transform: from, opacity: 0.2 },
        { transform: 'none', opacity: 1 },
      ],
      {
        duration: TURN_MS,
        easing: 'cubic-bezier(.2,1.2,.4,1)',
      },
    );
  }

  private get page(): HTMLElement {
    return this.sheet.page.querySelector('.hw-page')!;
  }

  private write(): void {
    const { g, at, sheet } = this;
    const { title, panels } = PAGES[at];
    sheet.page.querySelector('.hw-page')?.remove();
    const strip = (Object.entries(panels) as [PanelId, T][]).map(([id, words]) => this.panel(id, words));
    sheet.page.append(
      h(
        'div.hw-page',
        null,
        h('h1', null, lettering(g.tr(title), 3)),
        h('div.hw-strip', null, ...strip),
        this.buttons(),
      ),
    );
    for (const words of this.page.querySelectorAll<HTMLElement>('.hw-panel p')) snug(words, WORDS_HIGH);
  }

  private panel(id: PanelId, words: T): HTMLElement {
    const { g, lamps } = this;
    const { width, height } = FRAME;
    const corners = [
      [3, 4],
      [width - 4, 2],
      [width - 2, height - 4],
      [4, height - 2],
    ] as const;
    const frame = h('span.hw-frame', { html: svg(width, height, edges(corners, 8, words.en.length, 7)) });
    return h(
      'div.hw-panel',
      null,
      h('div.hw-picture', null, ...PICTURES[id](g, lamps), frame),
      h('p', null, g.tr(words)),
    );
  }

  /** The pink one leads to the other page, and from the last page back to the game. */
  private buttons(): HTMLElement {
    const { g, at, sheet } = this;
    const other = btn(g.tr(PAGES[1 - at].title), () => this.turn(), {
      ...{ seed: 5, icon: 'arrow', key: at ? 'prev' : 'next' },
      cls: at ? 'hw-back' : 'hot',
    });
    const close = btn(g.tr(M.back), sheet.close, { seed: 8, key: 'back', cls: at ? 'hot' : 'hw-close' });
    return h('div.hw-buttons', null, ...(at ? [other, close] : [close, other]));
  }
}
