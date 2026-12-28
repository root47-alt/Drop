/** The electricity bill after a run: how far you came, your brightest moment, the lies you caught. */
import { iconUrl } from '../../art/icons.ts';
import { ENDING_WORDS } from '../../content/endinglines.ts';
import { RESULT, START } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { lastNightOf, type News } from '../../rules/books.ts';
import { PARTS, type Part, type Run } from '../../rules/model.ts';
import { NIGHTS } from '../../rules/night.ts';
import { bestLiar } from '../../rules/profile.ts';
import { stringKind } from '../../rules/strings.ts';
import { snug } from '../../ui/loud.ts';
import { lettering } from '../../ui/parts.ts';
import { INK, line, ring, spot, svg } from '../../ui/scrawl.ts';
import { inWatts } from '../numbers.ts';
import { clippedPhoto } from './endingphoto.ts';
import { mouthOf } from '../hermouth.ts';
import { onPaper } from './onpaper.ts';
import type { FrameSounds } from './sounds.ts';
import { press, stampMark, tighten } from './stamp.ts';
import './bill.css';

export interface BillFacts {
  run: Run;
  news: News;
  /** One more sentence at the foot: runs won in a row, or what the run of the day counts for. */
  foot: string | null;
}

const LOST_RED = '#d9155a';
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
    this.lines = [this.head(), this.nights(), this.brightest(), this.lies(), this.liar()];
    if (facts.foot) this.lines.push(h('p.fr-foot.one-line', null, facts.foot));
    this.photo = clippedPhoto(facts.news.ending.id, mouthOf(g));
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

  private head(): HTMLElement {
    const { g, facts } = this;
    const { start, tariff } = facts.run;
    const string = g.tr(stringKind(start).name);
    return h(
      'header',
      null,
      h('h2', null, lettering(g.tr(RESULT.bill), 4, 0.6)),
      h('p.one-line', null, `${string}, ${g.tr(START.tariff, { n: tariff })}`),
    );
  }

  /** Seven moons: full for a night that was won, crossed out for the one that was not, and what was missing in it. */
  private nights(): HTMLElement {
    const { g } = this;
    const { run } = this.facts;
    const last = lastNightOf(run);
    const wonNights = run.phase === 'won' ? last : last - 1;
    const moons = Array.from({ length: NIGHTS }, (_, night) =>
      moon(night < wonNights ? 'won' : night < last ? 'lost' : 'ahead', night),
    );
    return h(
      'section.fr-nights',
      null,
      h('span.fr-moons', { html: moons.join('') }),
      h('div.fr-howfar', null, h('strong', null, g.tr(RESULT.night, { n: last })), this.missing()),
    );
  }

  /** Whoever gave up does not want to know. */
  private missing(): HTMLElement | null {
    const { phase, gaveUp, limit, head } = this.facts.run;
    if (phase !== 'lost' || gaveUp) return null;
    const watts = inWatts(Math.ceil(limit - head)).join(' ');
    return h('span', null, this.g.tr(RESULT.short, { watts }));
  }

  private brightest(): HTMLElement {
    const { g, facts } = this;
    const big = h('div.fr-watts', null, this.watts, this.unit);
    this.writeWatts(0);
    const row = h('section', null, big, h('p', null, g.tr(RESULT.mostWatts)));
    if (facts.news.records.includes('watts')) big.append(this.record());
    return row;
  }

  private record(): HTMLElement {
    const text = this.g.tr(RESULT.record);
    return h('span.fr-record', null, stampMark(text, { size: 34, colour: LOST_RED, turn: 9, seed: 6 }));
  }

  private lies(): HTMLElement {
    const { caught } = this.facts.run.stats;
    const parts = PARTS.map((part) =>
      h(`span${caught[part] ? '' : '.zero'}`, null, partIcon(part), String(caught[part])),
    );
    return h('section', null, h('p', null, this.g.tr(RESULT.liesCaught)), h('div.fr-parts', null, ...parts));
  }

  private liar(): HTMLElement {
    const { g } = this;
    const { fooled } = this.facts.news;
    const part = bestLiar(fooled);
    if (!part) return h('p.fr-liar', null, g.tr(RESULT.nobodyFooled));
    return h('p.fr-liar', null, g.tr(RESULT.fooledYou), partIcon(part), h('em', null, `x${fooled[part]}`));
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

const partIcon = (part: Part): HTMLElement =>
  h('i.fr-part', { style: `background-image:${iconUrl(part, 128)}` });

function moon(state: 'won' | 'lost' | 'ahead', seed: number): string {
  const middle = 28;
  const face =
    state === 'won'
      ? spot(middle, middle, 21, INK, seed) + spot(middle, middle, 16, '#ffd45c', seed + 3)
      : ring(middle, middle, 18, state === 'lost' ? 6 : 4, INK, seed + 5);
  const cross = line(
    [
      [8, 46, 5],
      [28, 27, 9],
      [50, 9, 4],
    ],
    LOST_RED,
    seed,
  );
  return svg(56, 56, face + (state === 'lost' ? cross : ''), state === 'ahead' ? 'opacity=".32"' : '');
}
