/** How it works, as a comic of a few pages with four panels each. The words: src/content/howto.ts, the pictures: panels.ts. */
import { loadGestures } from '../../art/load.ts';
import { BUTTONS } from '../../content/buttons.ts';
import { HOW_IT_WORKS, LAMPS_SHE_TAKES, type PanelWords } from '../../content/howto.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { BRIBE } from '../../rules/round.ts';
import { TARIFFS, termsOf } from '../../rules/tariffs.ts';
import { snug } from '../../ui/loud.ts';
import type { Dir } from '../../ui/nav.ts';
import { btn, lettering, win, type Pane } from '../../ui/parts.ts';
import { edges, svg } from '../../ui/scrawl.ts';
import { loadLampMeasures } from '../frame/hanglamp.ts';
import { loadLamps, type LampPictures } from '../lampart.ts';
import { withMarks } from '../lessons/marks.ts';
import { PICTURES, type PanelId } from './panels.ts';
import { FRAME } from './props.ts';
import { standStill } from './still.ts';
import './howto.css';

interface Page {
  title: T;
  panels: Partial<Record<PanelId, PanelWords>>;
}

const PAGES: readonly Page[] = Object.values(HOW_IT_WORKS);
/** The words of a panel are never higher than this. */
const WORDS_HIGH = 262;
const TURN_MS = 190;

/** From this tariff on the first card of a round is not free. The number follows the rules by itself. */
const NO_FREE_CARD = TARIFFS.findIndex((_, nth) => !termsOf(nth + 1).firstCardIsFree) + 1;

/** What stands between braces in the words. Some of it is different on the harder tariffs: it is about your own run. */
function gapsFor(g: Game): Record<string, string | number> {
  const { lampsSheTakes } = termsOf(g.data.table?.tariff ?? 1);
  return { bribe: BRIBE, lamps: g.tr(LAMPS_SHE_TAKES[lampsSheTakes]), noFreeCard: NO_FREE_CARD };
}

/** Everything in the pictures that has to be fetched. Whoever may open the comic soon asks for it early: then it opens at once. */
export async function getComicReady(g: Game): Promise<LampPictures> {
  const [lamps] = await Promise.all([loadLamps(g.gfx), loadLampMeasures(), herHands(g)]);
  return lamps;
}

/** In two of the pictures a lamp dangles from her fingers. The game itself fetches that gesture later than others. */
let hands: Promise<void> | null = null;
const herHands = (g: Game): Promise<void> => (hands ??= loadGestures(g.gfx, g.world.lumi, ['dangle']));

/** Resolves when the reader has had enough. */
export async function openHowItWorks(g: Game): Promise<void> {
  await new Comic(g, await getComicReady(g)).closed;
}

/** The same from the table or out of a scene, which stands still meanwhile. */
export async function lookItUp(g: Game): Promise<void> {
  standStill(g, true);
  await openHowItWorks(g);
  standStill(g, false);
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
      turn: (by) => this.turn(by),
      edge: (towards) => this.leafOver(towards),
    });
    this.closed = this.sheet.done;
    this.write();
  }

  /** `by`: 1 leads to the next page, -1 to the one before. Before the first and after the last one there is nothing. */
  private turn(by: number): void {
    const next = this.at + by;
    if (!PAGES[next]) return this.refuse(by);
    this.at = next;
    this.g.snd.sfx('page');
    this.write();
    const { nav, page } = this.sheet;
    if (this.g.input.mode === 'keys') nav.focus(page.querySelector<HTMLElement>('.hot'), true);
    nav.grace.begin();
    this.page.animate([{ transform: `translateX(${by * 120}px) rotate(${by * 1.5}deg)`, opacity: 0.2 }, {}], {
      duration: TURN_MS,
      easing: 'cubic-bezier(.2,1.2,.4,1)',
    });
  }

  /** Where the buttons end, the arrow keys go on with the next page. */
  private leafOver(towards: Dir): boolean {
    if (towards === 'up' || towards === 'down') return false;
    this.turn(towards === 'right' ? 1 : -1);
    return true;
  }

  /** There is no page on this side. */
  private refuse(by: number): void {
    this.g.snd.sfx('ui_deny');
    this.page.animate([{}, { transform: `translateX(${by * -18}px)` }, {}], 160);
  }

  private get page(): HTMLElement {
    return this.sheet.page.querySelector('.hw-page')!;
  }

  private write(): void {
    const { g, at, sheet } = this;
    const { title, panels } = PAGES[at];
    sheet.page.querySelector('.hw-page')?.remove();
    const entries = Object.entries(panels) as [PanelId, PanelWords][];
    sheet.page.append(
      h(
        'div.hw-page',
        null,
        h('h1', null, lettering(g.tr(title), 3), h('small', null, `${at + 1} / ${PAGES.length}`)),
        h('div.hw-strip', null, ...entries.map(([id, words]) => this.panel(id, words))),
        this.buttons(),
      ),
    );
    for (const words of this.page.querySelectorAll<HTMLElement>('.hw-words')) snug(words, WORDS_HIGH);
  }

  private panel(id: PanelId, { words, small }: PanelWords): HTMLElement {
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
      h('div.hw-words', null, this.sentence('p', words), small && this.sentence('p.small', small)),
    );
  }

  private sentence(tag: string, text: T): HTMLElement {
    return h(tag, null, ...withMarks(this.g.tr(text, gapsFor(this.g))));
  }

  /** The pink one leads to the next page, and from the last page back to the game. */
  private buttons(): HTMLElement {
    const { g, at, sheet } = this;
    const [before, next] = [PAGES[at - 1], PAGES[at + 1]];
    const back =
      before && btn('', () => this.turn(-1), { seed: 5, icon: 'arrow', key: 'prev', cls: 'hw-back' });
    const close = btn(g.tr(BUTTONS.back), sheet.close, {
      seed: 8,
      key: 'back',
      cls: next ? 'hw-close' : 'hot',
    });
    const on =
      next && btn(g.tr(next.title), () => this.turn(1), { seed: 5, icon: 'arrow', key: 'next', cls: 'hot' });
    return h('div.hw-buttons', null, back, close, on);
  }
}
