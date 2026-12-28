/** The two papers about the run of the day: what is on the table, and what your try is worth. */
import { DAILY } from '../../content/daily.ts';
import { START } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { daysInARow } from '../../rules/daily.ts';
import type { DayResult } from '../../rules/profile.ts';
import { stringKind } from '../../rules/strings.ts';
import { onPaper } from '../frame/onpaper.ts';
import { PaperSlip } from '../frame/paperslip.ts';
import { stampMark } from '../frame/stamp.ts';
import { inWatts } from '../numbers.ts';
import { nightOf } from '../shop/ahead.ts';
import { IN_PLAIN_WORDS } from './plaintariff.ts';
import type { Today } from './today.ts';

/** The string, and the tariff in plain words. */
export class SlipOfTheDay extends PaperSlip {
  constructor(g: Game, { start, tariff, fullMoon }: Today) {
    super();
    const { name, text } = stringKind(start);
    const lines = IN_PLAIN_WORDS[tariff - 1].map((line) => h('li', null, g.tr(line)));
    const why = fullMoon && h('small.fr-red', null, g.tr(DAILY.fullMoon));
    requestAnimationFrame(() =>
      this.write(
        h('h2', null, g.tr(name)),
        h('p', null, g.tr(text)),
        h('hr'),
        h('h3', null, g.tr(START.tariff, { n: tariff }), why),
        h('ul', null, ...lines),
      ),
    );
  }
}

const WON = '#d9155a';
const NOT_WON = '#5b3fae';

/** The same for everybody, once. And your result, as soon as there is one. */
export class RulesOfTheDay {
  readonly el: HTMLElement;

  constructor(
    private readonly g: Game,
    { day, running, result }: Today,
  ) {
    const rows = daysInARow(g.data.profile.days, day);
    this.el = h(
      'div.da-rules',
      null,
      h('p', null, g.tr(DAILY.forEverybody)),
      h('p.once', null, g.tr(DAILY.firstTry)),
      running && !result && h('p.still-on', null, g.tr(DAILY.stillRunning, { n: nightOf(running) })),
      result && this.yourTry(result),
      rows > 1 && h('p.small', null, g.tr(DAILY.inARow, { n: rows })),
    );
    onPaper(this.el, { seed: 31, torn: 'b', drop: 10, line: 5 });
  }

  private yourTry({ won, night, watts }: DayResult): HTMLElement {
    const { g } = this;
    const stamp = stampMark(g.tr(won ? DAILY.won : DAILY.night, { n: night }), {
      size: 54,
      colour: won ? WON : NOT_WON,
      turn: -5,
      seed: 4,
    });
    return h(
      'section',
      null,
      h('h3', null, g.tr(DAILY.yourTry)),
      stamp,
      h('p', null, g.tr(DAILY.atOnce, { watts: inWatts(watts).join(' ') })),
      h('p.small', null, g.tr(DAILY.aNewOne)),
    );
  }
}
