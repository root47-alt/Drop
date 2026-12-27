/** A new night: how much she can take, why it is more than yesterday, and what is different tonight. */
import { TABLE } from '../../content/table.ts';
import { h } from '../../engine/dom.ts';
import { houseRule, type HouseRuleId } from '../../rules/houserules.ts';
import type { Run } from '../../rules/model.ts';
import { note } from '../../ui/parts.ts';
import type { CardTable } from '../cardtable.ts';
import { amount } from '../numbers.ts';
import { payDust } from './flop.ts';

const SHOWN_MS = 1500;
/** Whoever has to read a house rule gets more time. */
const PER_RULE_MS = 1300;

export async function showNightCard(table: CardTable, run: Run, paid: number): Promise<void> {
  const { g, hud } = table;
  if (g.ui.fast) return;
  const card = nightCard(table, run, paid);
  hud.el.append(card);
  note(card, { seed: run.night + 3, drop: 14 });
  const come = card.animate(
    [
      { transform: 'translate(-50%, -900px) rotate(7deg)' },
      { transform: 'translate(-50%, 14px) rotate(-2.4deg)', offset: 0.75 },
      { transform: 'translate(-50%, 0) rotate(-1.4deg)' },
    ],
    { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' },
  );
  await g.wait(SHOWN_MS + PER_RULE_MS * run.tonight.length);
  if (paid) await payDust(table, paid);
  come.cancel();
  card.animate(
    [
      { transform: 'translate(-50%, 0) rotate(-1.4deg)', opacity: 1 },
      { transform: 'translate(-1170px, -70px) scale(.36) rotate(-6deg)', opacity: 0.2 },
    ],
    { duration: g.dir.hurried ? 60 : 260, easing: 'ease-in', fill: 'forwards' },
  ).onfinish = () => card.remove();
  await g.wait(180);
}

function nightCard({ g }: CardTable, run: Run, paid: number): HTMLElement {
  return h(
    'div.tb-nightcard',
    null,
    h('h2', null, g.tr(TABLE.night, { n: run.night + 1 })),
    h('p.limit', null, h('span', null, g.tr(TABLE.sheCanTake)), h('b', null, `${amount(run.limit)} W`)),
    ...run.tonight.map((id) => ruleLine(g, id)),
    paid > 0 && h('p.paid', null, h('i.jar'), `+${paid}`),
  );
}

function ruleLine(g: CardTable['g'], id: HouseRuleId): HTMLElement {
  const { name, sign, text } = houseRule(id);
  return h('div.rule', null, h('b', null, g.tr(name)), h('i', null, g.tr(sign)), h('p', null, g.tr(text)));
}
