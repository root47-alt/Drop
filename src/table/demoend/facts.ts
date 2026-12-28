/** The paper at the end of the demo: four nights of seven, that this run goes on, and what else the full game has. */
import { MORE, NIGHTS_OF_THE_DEMO, THE_END } from '../../content/demo.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { ENDING_IDS } from '../../rules/endings.ts';
import { LAMP_IDS } from '../../rules/lamps.ts';
import type { Run } from '../../rules/model.ts';
import { LIMITS, NIGHTS } from '../../rules/night.ts';
import { STRING_IDS } from '../../rules/strings.ts';
import { HARDEST_TARIFF } from '../../rules/tariffs.ts';
import { lettering } from '../../ui/parts.ts';
import { moonsOf } from '../frame/billparts.ts';
import { onPaper } from '../frame/onpaper.ts';
import { keepUnits, watts } from '../numbers.ts';
import type { LastSounds } from './sounds.ts';
import '../frame/bill.css';

const SLIDES_IN_MS = 260;
const NEXT_LINE_MS = 90;

export class Facts {
  readonly el = h('div.fr-bill.de-facts');
  private readonly lines: HTMLElement[];

  constructor(
    private readonly g: Game,
    private readonly sounds: LastSounds,
    run: Run,
  ) {
    const { heading, itGoesOn, inTheFullGame } = THE_END;
    this.lines = [
      h('header', null, h('h2', null, lettering(g.tr(heading), 4, 0.6)), moonsOf(run, NIGHTS)),
      h('p', null, g.tr(itGoesOn)),
      h('section', null, h('h3', null, g.tr(inTheFullGame))),
      ...this.more(),
    ];
    this.el.append(...this.lines);
    onPaper(this.el, { seed: 14, torn: 'b', drop: 12, line: 5 });
  }

  /** Line by line, like the bill. */
  async print(): Promise<void> {
    const { g, sounds } = this;
    this.el.classList.add('there');
    sounds.paper();
    await g.wait(SLIDES_IN_MS);
    for (const line of this.lines) {
      line.classList.add('printed');
      sounds.printLine();
      await g.wait(NEXT_LINE_MS);
    }
  }

  private more(): HTMLElement[] {
    const { lamps, endings } = this.g.data.profile;
    const seen = endings.length;
    return [
      this.line(NIGHTS - NIGHTS_OF_THE_DEMO, MORE.nights, { watts: watts(LIMITS.at(-1)!) }),
      this.line('endless', MORE.endless),
      this.line(LAMP_IDS.length, MORE.lamps, { n: lamps.seen.length }),
      this.line(ENDING_IDS.length, seen ? MORE.endings : MORE.noEndingYet, { n: seen }),
      this.line(STRING_IDS.length, MORE.strings),
      this.line(HARDEST_TARIFF, MORE.tariffs),
      this.line(1, MORE.daily),
    ];
  }

  /** So many of what the words say. */
  private line(
    count: number | 'endless',
    words: T,
    values: Record<string, string | number> = {},
  ): HTMLElement {
    // An eight that has lain down is endless.
    const number = count === 'endless' ? h('b.lying', null, '8') : h('b', null, String(count));
    return h('p.de-more', null, number, h('span', null, keepUnits(this.g.tr(words, values))));
  }
}
