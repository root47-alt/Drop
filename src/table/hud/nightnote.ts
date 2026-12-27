/** The paper on the wall: which night it is, what is different tonight, and how many rounds are left. */
import { clear, h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { houseRule } from '../../rules/houserules.ts';
import { TABLE } from '../../content/table.ts';
import { note } from '../../ui/parts.ts';
import { middleOf } from './middleof.ts';

export class NightNote {
  readonly el = h('div.tb-night');

  constructor(private readonly g: Game) {}

  show(run: Run): void {
    const { g, el } = this;
    clear(el);
    el.append(h('h3', null, g.tr(TABLE.night, { n: run.night + 1 })), this.moons(run));
    for (const id of run.tonight) {
      const rule = houseRule(id);
      el.append(h('p.tb-rule', null, h('b', null, g.tr(rule.name)), g.tr(rule.text)));
    }
    requestAnimationFrame(() => note(el, { seed: 7, drop: 9 }));
  }

  /** Where the rounds of this night stand, on the stage. */
  get moonsAt(): [number, number] {
    return middleOf(this.g, this.el.querySelector('.tb-moons') ?? this.el);
  }

  /** One moon for every round. */
  private moons({ round, rounds }: Run): HTMLElement {
    const moons = Array.from({ length: rounds }, (_, i) =>
      h(`i${i < round ? '.gone' : i === round ? '.now' : ''}`),
    );
    return h('div.tb-moons', null, ...moons);
  }
}
