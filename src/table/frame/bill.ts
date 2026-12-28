/** The electricity bill after a run: how far you came, your brightest moment, and what became of her lies. */
import { ENDING_WORDS } from '../../content/endinglines.ts';
import { RESULT } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { News } from '../../rules/books.ts';
import type { Run } from '../../rules/model.ts';
import { snug } from '../../ui/loud.ts';
import { mouthOf } from '../hermouth.ts';
import { inWatts } from '../numbers.ts';
import { headOf, liesOf, LOST_RED, nightsOf } from './billparts.ts';
import { clippedPhoto } from './endingphoto.ts';
import { onPaper } from './onpaper.ts';
import type { FrameSounds } from './sounds.ts';
import { press, stampMark, tighten } from './stamp.ts';
import './bill.css';

export interface BillFacts {
  run: Run;
  news: News;
  /** One or two more lines at the foot: runs won in a row, or what the run of the day counts for. */
  foot: string[];
  /** Everybody has the same cards, so "Again!" cannot count. */
  isOfTheDay: boolean;
}

const WON_VIOLET = '#6a3fc4';
/** How long the big number runs up. */
const COUNTING = 700;
/** These sentences become smaller rather than longer, or there would be no room for the stamp. */
const ONE_LINE = 40;

/** The name of the ending. A long one gets smaller letters and two lines. All of it stays on the paper. */
const STAMP = { size: 62, turn: -4, seed: 3 };
const STAMP_HIGH = 100;

export class Bill {
  readonly el = h('div.fr-bill');
  /** The picture in which the run has ended. */
  readonly photo: HTMLElement;
  private readonly watts = h('b');
  private readonly unit = h('u');
  private readonly lines: HTMLElement[];

  constructor(
    private readonly g: Game,
    private readonly sounds: FrameSounds,
    private readonly facts: BillFacts,
  ) {
    const { run, news, foot } = facts;
    this.lines = [
      headOf(g, run),
      nightsOf(g, run),
      this.brightest(),
      liesOf(g, run, news.fooled),
      foot.length ? h('footer', null, ...foot.map((line) => h('p.one-line', null, line))) : null,
    ].filter((line) => line !== null);
    this.photo = clippedPhoto(news.ending.id, mouthOf(g));
    this.el.append(...this.lines, this.photo);
    onPaper(this.el, { seed: 14, torn: 'b', drop: 12, line: 5 });
  }

  /** It is printed line by line, the big number runs up, a photo is clipped to it, and the stamp comes down. */
  async print(): Promise<void> {
    const { g, sounds } = this;
    for (const line of this.el.querySelectorAll<HTMLElement>('.one-line')) snug(line, ONE_LINE);
    this.el.classList.add('there');
    sounds.paper();
    await g.wait(260);
    for (const [nth, each] of this.lines.entries()) {
      each.classList.add('printed');
      sounds.printLine();
      if (each.contains(this.watts)) await this.countUp();
      await g.wait(110);
    }
    this.clipThePhoto();
    await g.wait(280);
    this.stamp();
  }

  private brightest(): HTMLElement {
    const { g, facts } = this;
    const big = h('div.fr-watts', null, this.watts, this.unit);
    this.writeWatts(0);
    if (facts.news.records.includes('watts')) big.append(this.record());
    return h('section', null, big, h('p', null, g.tr(RESULT.mostWatts)));
  }

  private record(): HTMLElement {
    const text = this.g.tr(RESULT.record);
    return h('span.fr-record', null, stampMark(text, { size: 34, colour: LOST_RED, turn: 9, seed: 6 }));
  }

  private countUp(): Promise<void> {
    const { g, sounds } = this;
    const goal = this.facts.run.stats.bestWatts;
    let step = 0;
    return g.dir.tween(COUNTING, (part) => {
      this.writeWatts(goal * part);
      if (part < 1 && Math.floor(part * 8) === step) sounds.count(step++);
    });
  }

  private writeWatts(watts: number): void {
    [this.watts.textContent, this.unit.textContent] = inWatts(watts);
  }

  private clipThePhoto(): void {
    const { photo, sounds } = this;
    photo.removeAttribute('disabled');
    photo.classList.add('on');
    photo.animate([{ translate: '90px -40px', rotate: '24deg', opacity: 0 }, {}], {
      duration: 220,
      easing: 'cubic-bezier(.2, 1.4, .4, 1)',
    });
    sounds.paper();
  }

  private stamp(): void {
    const { g, sounds, facts } = this;
    const { name } = ENDING_WORDS[facts.news.ending.id];
    const colour = facts.run.phase === 'won' ? WON_VIOLET : LOST_RED;
    const mark = stampMark(g.tr(name), { ...STAMP, colour });
    mark.classList.add('fr-verdict');
    this.el.append(mark);
    snug(mark, STAMP_HIGH);
    tighten(mark);
    press(mark, this.el);
    sounds.stamp();
  }
}
