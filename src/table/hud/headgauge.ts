/** The numbers over her head: how much light is in there, and how much she can take tonight. The tube shows the same. */
import { h } from '../../engine/dom.ts';
import { clamp } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';
import { TABLE } from '../../content/table.ts';
import { amount } from '../numbers.ts';
import type { HeadTube } from '../tube.ts';

/** From here on the numbers say how many times over she has had enough. */
const OVERLOADS = [2, 5, 10];

export class HeadGauge {
  readonly el: HTMLElement;
  private readonly number = h('b');
  private readonly limit = h('span');
  private readonly over = h('em');

  constructor(
    private readonly g: Game,
    private readonly tube: HeadTube,
  ) {
    this.el = h('div.tb-head', { title: g.tr(TABLE.inHerHead) }, this.number, this.limit, this.over);
  }

  show(head: number, limit: number): void {
    const times = head / limit;
    this.number.textContent = amount(head);
    this.limit.textContent = ` / ${amount(limit)} W`;
    this.tube.fill = times;
    this.el.classList.toggle('full', times >= 1);
    const overload = OVERLOADS.filter((x) => times >= x).at(-1);
    this.over.textContent = overload ? `x${overload}` : '';
  }

  /** The light runs into her head. */
  async fill(before: number, after: number, limit: number): Promise<void> {
    this.tube.flash();
    const ms = 700 + 500 * clamp((after - before) / limit);
    await this.g.dir.tween(ms, (k) => this.show(before + (after - before) * k, limit));
    this.show(after, limit);
  }
}
