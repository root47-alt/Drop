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
  /** One moon for every round. */
  readonly moons = h('div.tb-moons');

  constructor(private readonly g: Game) {}

  show(run: Run): void {
    const { g, el } = this;
    clear(el);
    this.showMoons(run);
    el.append(h('header', null, h('h3', null, g.tr(TABLE.night, { n: run.night + 1 })), this.moons));
    for (const id of run.tonight) {
      const rule = houseRule(id);
      el.append(h('p.tb-rule', null, h('b', null, g.tr(rule.name)), g.tr(rule.text)));
    }
    requestAnimationFrame(() => note(el, { seed: 7, drop: 9 }));
  }

  /** Where the rounds of this night stand, on the stage. */
  get moonsAt(): [number, number] {
    return middleOf(this.g, this.moons);
  }

  private showMoons({ round, rounds }: Run): void {
    const moons = Array.from({ length: rounds }, (_, i) =>
      h(`i${i < round ? '.gone' : i === round ? '.now' : ''}`),
    );
    this.moons.replaceChildren(...moons);
  }
}
