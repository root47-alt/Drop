/** Everything on the table that is made of paper, neon and numbers. */
import { h } from '../../engine/dom.ts';
import { TABLE } from '../../content/table.ts';
import { plural } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { picturesIn, willSayLess } from '../../rules/claims.ts';
import type { Magic, Run } from '../../rules/model.ts';
import type { HeadTube } from '../tube.ts';
import { BigSum } from './bigsum.ts';
import { ChalkLines } from './chalk.ts';
import { Floats } from './floats.ts';
import { HeadGauge } from './headgauge.ts';
import { ChargeMeter } from './meter.ts';
import { NightNote } from './nightnote.ts';
import { Pockets } from './pockets.ts';
import { SlipSheet } from './slipsheet.ts';

export class Hud {
  /** Nobody sees it before there is something to read on it. */
  readonly el = h('div.tb.gone');
  readonly labels = h('div.tb-labels');
  readonly head: HeadGauge;
  readonly meter: ChargeMeter;
  readonly slips: SlipSheet;
  readonly night: NightNote;
  readonly pockets: Pockets;
  readonly chalk: ChalkLines;
  readonly floats: Floats;
  readonly sum: BigSum;
  private readonly sign = h('div.tb-sign.off');

  constructor(
    private readonly g: Game,
    tube: HeadTube,
  ) {
    this.head = new HeadGauge(g, tube);
    this.meter = new ChargeMeter(g);
    this.slips = new SlipSheet(g);
    this.night = new NightNote(g);
    this.pockets = new Pockets(g);
    this.chalk = new ChalkLines(g);
    this.floats = new Floats(g, this.el);
    this.sum = new BigSum(g);
    this.el.append(
      this.sum.rays,
      this.labels,
      this.chalk.el,
      this.night.el,
      this.slips.el,
      this.pockets.el,
      this.meter.el,
      this.meter.herHand.el,
      this.head.el,
      this.sign,
      this.sum.el,
    );
    g.ui.hud.append(this.el);
  }

  /** Brings every number up to date. */
  show(run: Run): void {
    this.head.show(run.head, run.limit);
    this.meter.show(run);
    this.meter.showRow(run.inARow);
    this.slips.show(run.table.slips);
    this.night.show(run);
    this.pockets.show(run);
  }

  /**
   * The line on the edge of the table: what is going on, or what to do.
   * `edge` = between her hands and your cards, `low` = below her sleeves, when something bigger stands in the middle.
   * `more` is a second, quieter line.
   */
  say(text: string | null, place: 'edge' | 'low' = 'edge', more = ''): void {
    this.sign.classList.toggle('off', !text);
    this.sign.classList.toggle('low', place === 'low');
    this.sign.replaceChildren(text ?? '');
    if (more) this.sign.append(h('small', null, more));
  }

  /** What you have used and what still works: beside the switch, and in her list. */
  showTricks(magic: Magic): void {
    this.meter.showTricks(magic);
    this.slips.sweeten(magic);
  }

  /** It is your turn. */
  askForACard(run: Run): void {
    const { g } = this;
    const { table } = run;
    const tags = table.claims.length;
    const hasFewer = picturesIn(table) === 2 && tags > 0;
    const { one, many } = TABLE.fewerTags;
    const usual = g.tr(willSayLess(run) ? TABLE.nextTimeOneTag : TABLE.pickCard);
    const now = hasFewer ? plural(tags, g.tr(one), g.tr(many)) : usual;
    this.say(table.free ? g.tr(TABLE.freeCard) : now);
  }

  /** The night is over: the papers of the round and the switch slip off the table. Only the jar stays, for her dust. */
  sweepAway(): void {
    this.el.classList.add('swept');
  }

  /** They lie in their places again. */
  layOut(): void {
    this.el.classList.remove('swept');
  }

  /** For whoever has not read the line. */
  sayAgain(): void {
    this.sign.animate([{ scale: 1.12 }, { scale: 1 }], { duration: 240, easing: 'ease-out' });
  }

  /** The table shakes, and every paper on it. `strength`: 0 to 1. */
  quake(strength: number): void {
    if (!this.g.data.settings.shake) return;
    const far = 16 * strength;
    const places = [
      [0, 0],
      [1, -1],
      [-1, 0.6],
      [0.6, 0.4],
      [-0.4, -0.3],
      [0, 0],
    ];
    this.el.animate(
      places.map(([x, y]) => ({ translate: `${x * far}px ${y * far}px` })),
      { duration: 360 / this.g.dir.pace },
    );
  }
}
