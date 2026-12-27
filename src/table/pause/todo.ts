/** A list on the sheet of the pause: what this run could still bring. */
import { PAUSE } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { DEEDS } from '../../rules/deeds.ts';
import { goalsOf, type Goal } from '../../rules/goals.ts';
import type { Run } from '../../rules/model.ts';
import { checkbox } from '../frame/checkbox.ts';
import { onPaper } from '../frame/onpaper.ts';
import { amount } from '../numbers.ts';

const MOST = 3;

/** Whoever has done everything has no list. */
export function toDoList(g: Game, run: Run): HTMLElement | null {
  const open = goalsOf(g.data.profile, run).filter(({ have, need }) => have < need);
  if (!open.length) return null;
  const list = h(
    'div.pa-todo',
    null,
    h('h2', null, g.tr(PAUSE.toDo)),
    ...open.slice(0, MOST).map((goal) => lineFor(g, goal)),
    h('p.pa-why', null, g.tr(PAUSE.toDoWhy)),
  );
  return onPaper(list, { seed: 12, torn: 'b', drop: 12, line: 5 });
}

function lineFor(g: Game, { deed, have, need }: Goal): HTMLElement {
  const isCounted = need > 1;
  return h(
    'p.pa-deed',
    null,
    checkbox(false),
    h('span', null, g.tr(DEEDS[deed].text)),
    isCounted && h('b', null, `${amount(have)}/${amount(need)}`),
  );
}
