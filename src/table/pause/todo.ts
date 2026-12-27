/** A list on the sheet of the pause: what this run could still bring. The closest deeds stand first. */
import { PAUSE } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { DEEDS } from '../../rules/deeds.ts';
import type { Run } from '../../rules/model.ts';
import { openDeeds, type Nearly } from '../../rules/nearly.ts';
import { note } from '../../ui/parts.ts';
import { checkbox } from '../frame/checkbox.ts';
import { amount } from '../numbers.ts';

const MOST = 3;

/** Whoever has done everything has no list. */
export function toDoList(g: Game, run: Run): HTMLElement | null {
  const deeds = openDeeds(g.data.profile, run).slice(0, MOST);
  if (!deeds.length) return null;
  const list = h(
    'div.pa-todo',
    null,
    h('h2', null, g.tr(PAUSE.toDo)),
    ...deeds.map((deed) => lineFor(g, deed)),
    h('p.pa-why', null, g.tr(PAUSE.toDoWhy)),
  );
  requestAnimationFrame(() => note(list, { seed: 12, torn: 'b', drop: 12, line: 5 }));
  return list;
}

function lineFor(g: Game, { deed, have, need }: Nearly): HTMLElement {
  const isCounted = need > 1;
  return h(
    'p.pa-deed',
    null,
    checkbox(false),
    h('span', null, g.tr(DEEDS[deed].text)),
    isCounted && h('b', null, `${amount(have)}/${amount(need)}`),
  );
}
