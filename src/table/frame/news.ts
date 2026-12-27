/** What a run has left you: new things come down from the ceiling and light up, one after the other. */
import { clear, h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { News } from '../../rules/books.ts';
import { DEEDS } from '../../rules/deeds.ts';
import { countThings } from '../../rules/delivery.ts';
import { doodlePic, note } from '../../ui/parts.ts';
import { swing } from './hanglamp.ts';
import { newTariff, noveltiesOf, type Label, type Novelty } from './novelties.ts';
import type { FrameSounds } from './sounds.ts';
import './news.css';

const WIDTH = 560;
const HEIGHT = 178;
/** So large are the things if there are one, two, three or four of them. */
const SIZES = [1.25, 1, 1, 0.86];
const TIME_TO_READ = 1500;

export class NewsWall {
  readonly el = h('div.fr-news');
  private readonly paper = h('div.fr-tells.off');
  /** Below the things: the paper about the chosen one, and whatever else belongs there. */
  private readonly papers = h('div.fr-papers', null, this.paper);
  private readonly things: Novelty[];
  /** They come after the next run. Until then only their lower ends can be seen. */
  private readonly next: Novelty[];
  private readonly size: number;

  constructor(
    private readonly g: Game,
    private readonly sounds: FrameSounds,
    { arrived, next, tariff }: News,
    /** A new lamp shines, and the room gets a little brighter. */
    private readonly onLight: () => void,
  ) {
    const count = arrived.reduce((sum, each) => sum + countThings(each), tariff ? 1 : 0);
    this.size = SIZES[Math.max(0, count - 1)];
    this.next = noveltiesOf(g, next, this.size);
    this.things = noveltiesOf(g, arrived, this.size);
    if (tariff) this.things.push(newTariff(g, tariff, this.size));
    this.next.forEach((thing, nth) => this.hang(thing, nth - 0.5));
    this.things.forEach((thing, nth) => this.hang(thing, nth));
    if (count) this.papers.style.top = `${HEIGHT * this.size + 26}px`;
    this.el.append(this.papers);
  }

  get buttons(): HTMLElement[] {
    return this.things.map(({ el }) => el);
  }

  get isEmpty(): boolean {
    return !this.things.length;
  }

  addBelow(...papers: HTMLElement[]): void {
    this.papers.append(...papers);
  }

  /** They come down dark. Then each of them lights up and tells what it is. */
  async reveal(): Promise<void> {
    const { g, sounds } = this;
    for (const [nth, thing] of this.things.entries()) {
      thing.el.classList.add('there');
      thing.el.removeAttribute('disabled');
      swing(thing.el, nth % 2 ? -8 : 8);
      sounds.comesDown();
      await g.wait(420);
      thing.lightUp();
      sounds.lightsUp(nth);
      this.onLight();
      this.tellOf(thing);
      await g.wait(TIME_TO_READ);
    }
    this.next.forEach(({ el }, nth) => {
      el.classList.add('peeps');
      swing(el, nth % 2 ? -6 : 6);
    });
  }

  /** What comes later hangs in the gaps, so that no cord crosses a lamp. */
  private hang(thing: Novelty, place: number): void {
    const count = this.things.length;
    const step = WIDTH / Math.max(count, 2);
    thing.el.style.left = `${WIDTH / 2 + (place - (count - 1) / 2) * step}px`;
    thing.el.addEventListener('pick', () => this.tellOf(thing));
    this.el.append(thing.el);
  }

  private tellOf(thing: Novelty): void {
    for (const { el } of this.things) el.classList.toggle('told', el === thing.el);
    this.write(thing);
  }

  write({ kind, name, text, deed }: Label): void {
    const { g, paper } = this;
    clear(paper);
    paper.append(h('span', null, kind), h('h3', null, name), h('p', null, text));
    if (deed) paper.append(h('p.deed', null, doodlePic('tick', 34, '#1d7a4a', 12), g.tr(DEEDS[deed].text)));
    paper.classList.remove('off');
    note(paper, { seed: 21, drop: 10, line: 5 });
    paper.animate([{ rotate: '-3deg' }, { rotate: '1.4deg', offset: 0.6 }, {}], { duration: 260 });
  }
}
