/** The paper about tomorrow: which night it is, how much light she can take, and which house rule waits for you. */
import { tomorrowsText } from '../../content/nights.ts';
import { SHOP } from '../../content/shop.ts';
import { TABLE } from '../../content/table.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { houseRule, type HouseRuleId } from '../../rules/houserules.ts';
import type { Run } from '../../rules/model.ts';
import { play } from '../../rules/run.ts';
import { note } from '../../ui/parts.ts';
import { amount } from '../numbers.ts';

export class Tomorrow {
  readonly el = h('div.sp-tomorrow');

  constructor(private readonly g: Game) {}

  show(run: Run): void {
    const { g, el } = this;
    const { night, limit, tonight } = nextNightOf(run);
    el.replaceChildren(
      h('h4', null, g.tr(SHOP.tomorrow)),
      h('h3', null, g.tr(run.again ? SHOP.onceMore : TABLE.night, { n: night + 1 })),
      h('p.training', null, h('b', null, g.tr(SHOP.trainedWith)), g.tr(tomorrowsText(run).training)),
      h('p.limit', null, g.tr(SHOP.sheCanTake), h('b', null, `${amount(limit)} W`)),
      ...tonight.map((id) => this.rule(id, tonight.length > 1)),
    );
    requestAnimationFrame(() => note(el, { seed: 7, drop: 9 }));
  }

  /** With two rules in one night there is no room for good advice. */
  private rule(id: HouseRuleId, isShort: boolean): HTMLElement {
    const { name, text, advice } = houseRule(id);
    const { g } = this;
    return h(
      'p.sp-rule',
      null,
      h('b', null, g.tr(name)),
      h('span', null, g.tr(text)),
      isShort ? null : h('em', null, g.tr(advice)),
    );
  }
}

/** Goes there in a copy of the run and looks around. */
function nextNightOf(run: Run): Run {
  const later = structuredClone(run);
  play(later, { do: 'next night' });
  return later;
}
