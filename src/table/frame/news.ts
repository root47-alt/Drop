/** What a run has left you: new things come down from the ceiling and light up, one after the other. */
import { clear, h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { News } from '../../rules/books.ts';
import { DEEDS } from '../../rules/deeds.ts';
import { doodlePic, note } from '../../ui/parts.ts';
import { swing } from './hanglamp.ts';
import { countNovelties, noveltiesOf, type Novelty } from './novelties.ts';
import type { FrameSounds } from './sounds.ts';
import './news.css';

const WIDTH = 560;
/** The more there is, the closer it hangs. */
const DENSITIES = [
  { upTo: 1, columns: 1, size: 1.25 },
  { upTo: 3, columns: 3, size: 1 },
  { upTo: 4, columns: 4, size: 0.86 },
  { upTo: 8, columns: 4, size: 0.8 },
  { upTo: Infinity, columns: 6, size: 0.68 },
];
const ROW = 178;

export class NewsWall {
  readonly el = h('div.fr-news');
  private readonly paper = h('div.fr-tells.off');
  /** Below the things: the paper about the chosen one, and whatever else belongs there. */
  private readonly papers = h('div.fr-papers', null, this.paper);
  private readonly things: Novelty[];
  private readonly columns: number;
  private readonly size: number;

  constructor(
    private readonly g: Game,
    private readonly sounds: FrameSounds,
    news: News,
    /** A new lamp shines, and the room gets a little brighter. */
    private readonly onLight: () => void,
  ) {
    const count = countNovelties(news);
    ({ columns: this.columns, size: this.size } = DENSITIES.find(({ upTo }) => count <= upTo)!);
    this.things = noveltiesOf(g, news, this.size);
    this.things.forEach((thing, nth) => this.hang(thing, nth));
    if (this.rows) this.papers.style.top = `${this.rows * ROW * this.size + 26}px`;
    this.el.append(this.papers);
  }

  get buttons(): HTMLElement[] {
    return this.things.map(({ el }) => el);
  }

  get rows(): number {
    return Math.ceil(this.things.length / this.columns);
  }

  addBelow(...papers: HTMLElement[]): void {
    this.papers.append(...papers);
  }

  /** They come down dark. Then each of them lights up and tells what it is. */
  async reveal(): Promise<void> {
    const { g, sounds, things } = this;
    const timeToRead = Math.max(420, Math.min(1500, 6500 / things.length - 420));
    for (const [nth, thing] of things.entries()) {
      thing.el.classList.add('there');
      thing.el.removeAttribute('disabled');
      swing(thing.el, nth % 2 ? -8 : 8);
      sounds.comesDown();
      await g.wait(420);
      thing.lightUp();
      sounds.lightsUp(nth);
      this.onLight();
      this.tellOf(thing);
      await g.wait(timeToRead);
    }
  }

  /** Every second row hangs in the gaps of the one above it, so that no cord crosses a lamp. */
  private hang(thing: Novelty, nth: number): void {
    const { columns, size, things } = this;
    const row = Math.floor(nth / columns);
    const inFirstRow = Math.min(columns, things.length);
    const column = (nth % columns) - (inFirstRow - 1) / 2 + (row % 2) / 2;
    thing.el.style.left = `${WIDTH / 2 + column * (WIDTH / Math.max(columns, 2))}px`;
    thing.el.style.top = `${row * ROW * size}px`;
    thing.el.addEventListener('pick', () => this.tellOf(thing));
    this.el.append(thing.el);
  }

  private tellOf(thing: Novelty): void {
    const { g, paper } = this;
    const { kind, name, text, deed } = thing;
    for (const { el } of this.things) el.classList.toggle('told', el === thing.el);
    clear(paper);
    paper.append(h('span', null, kind), h('h3', null, name), h('p', null, g.tr(text)));
    if (deed) paper.append(h('p.deed', null, doodlePic('tick', 34, '#1d7a4a', 12), g.tr(DEEDS[deed].text)));
    paper.classList.remove('off');
    note(paper, { seed: 21, drop: 10, line: 5 });
    paper.animate([{ rotate: '-3deg' }, { rotate: '1.4deg', offset: 0.6 }, {}], { duration: 260 });
  }
}
