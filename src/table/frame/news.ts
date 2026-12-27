/** What a run has left you: new things come down from the ceiling and light up, one after the other. */
import { clear, h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { News } from '../../rules/books.ts';
import { DEEDS } from '../../rules/deeds.ts';
import { snug } from '../../ui/loud.ts';
import { doodlePic, note } from '../../ui/parts.ts';
import { swing } from './hanglamp.ts';
import { newTariff, noveltiesOf, type Label, type Novelty } from './novelties.ts';
import type { FrameSounds } from './sounds.ts';
import { writeSmaller } from './writesmaller.ts';
import './news.css';

const TOP = 250;
const HEIGHT = 178;
/** The gaps between your own lamps on the right side, measured from the left edge of the papers: no cord hangs in front of a lamp. */
const GAPS = [33, 163, 296, 429] as const;
/** Which gaps they take when one, two, three or four things are new. */
const TAKEN: readonly (readonly number[])[] = [[], [2], [1, 3], [1, 2, 3], [0, 1, 2, 3]];
/** What comes later peeps out above your lamps. */
const ABOVE_YOUR_LAMPS = [229, 362, 96] as const;
/** Neighbours need a little more room. */
const sizeOf = (count: number): number => (count > 2 ? 0.88 : 1);
/** A long text needs more time than a short one. Whoever is faster clicks. */
const readingTime = ({ name, text }: Label): number => 1100 + 26 * (name.length + text.length);
/** The last one stays anyway. */
const LAST_ONE_MS = 1100;
/** A name stands on one line. */
const NAME = { high: 64, wide: 484 };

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
    /** So far down may the papers reach. */
    private readonly lowest: number,
    /** A new lamp shines, and the room gets a little brighter. */
    private readonly onLight: () => void,
  ) {
    const count = arrived.length + (tariff ? 1 : 0);
    this.size = sizeOf(count);
    this.next = noveltiesOf(g, next, this.size);
    this.things = noveltiesOf(g, arrived, this.size);
    if (tariff) this.things.push(newTariff(g, tariff, this.size));
    this.next.forEach((thing, nth) => this.hang(thing, ABOVE_YOUR_LAMPS[nth % ABOVE_YOUR_LAMPS.length]));
    this.things.forEach((thing, nth) => this.hang(thing, GAPS[TAKEN[count][nth]]));
    // Without anything new the papers lie at the bottom, so that her words above them stay readable.
    if (count) this.papers.style.top = `${HEIGHT * this.size + 22}px`;
    else this.papers.style.bottom = `${TOP - lowest}px`;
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
    this.fit();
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
      await g.wait(thing === this.things.at(-1) ? LAST_ONE_MS : readingTime(thing));
    }
    this.next.forEach(({ el }, nth) => {
      el.classList.add('peeps');
      swing(el, nth % 2 ? -6 : 6);
    });
  }

  private hang(thing: Novelty, left: number): void {
    thing.el.style.left = `${left}px`;
    thing.el.addEventListener('pick', () => this.tellOf(thing));
    this.el.append(thing.el);
  }

  private tellOf(thing: Novelty): void {
    for (const { el } of this.things) el.classList.toggle('told', el === thing.el);
    this.write(thing);
  }

  write({ kind, name, text, deed }: Label): void {
    const { g, paper } = this;
    const heading = h('h3', null, name);
    clear(paper);
    paper.append(h('span', null, kind), heading, h('p', null, text));
    if (deed) paper.append(h('p.deed', null, doodlePic('tick', 34, '#1d7a4a', 12), g.tr(DEEDS[deed].text)));
    paper.classList.remove('off');
    snug(heading, NAME.high, NAME.wide);
    this.fit();
    note(paper, { seed: 21, drop: 10, line: 5 });
    paper.animate([{ rotate: '-3deg' }, { rotate: '1.4deg', offset: 0.6 }, {}], { duration: 260 });
  }

  /** The buttons below have to stay free: long texts are written smaller, and if that is not enough, everything moves up. */
  private fit(): void {
    const { style } = this.papers;
    style.marginTop = '0';
    const isFree = writeSmaller(this.papers, () => this.overlap <= 0);
    if (!isFree) style.marginTop = `${-this.overlap}px`;
  }

  /** So much of the buttons would be hidden. */
  private get overlap(): number {
    const { offsetTop, offsetHeight } = this.papers;
    return TOP + offsetTop + offsetHeight - this.lowest;
  }
}
