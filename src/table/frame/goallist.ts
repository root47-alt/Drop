/**
 * The list of what there is to do: what it takes, how far you are, and a picture of the thing that it brings.
 * It is the same paper on the start page, in the pause and after a run. Whoever hangs it up says where and how wide.
 */
import { GOALS } from '../../content/goals.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { DEEDS } from '../../rules/deeds.ts';
import type { Goal } from '../../rules/goals.ts';
import type { Sheet } from '../../ui/scrawl.ts';
import { amount } from '../numbers.ts';
import { broughtBy } from './brought.ts';
import { tickMark } from './checkbox.ts';
import { onPaper } from './onpaper.ts';
import { writeSmaller } from './writesmaller.ts';
import './goallist.css';

const SHEET: Sheet = { seed: 12, torn: 'b', drop: 12, line: 5 };

/** Whoever has done everything has no list. */
export function goalList(g: Game, goals: readonly Goal[], sheet: Sheet = SHEET): HTMLElement | null {
  if (!goals.length) return null;
  const list = h(
    'div.gl',
    null,
    h('h2', null, g.tr(GOALS.toDo)),
    ...goals.map((goal) => goalLine(g, goal)),
    h('p.gl-why', null, g.tr(GOALS.why)),
  );
  return onPaper(list, sheet);
}

/** A long list is written smaller, until it is no higher than this. It has to hang on the page already. */
export const fitGoals = (list: HTMLElement, high: number): boolean =>
  writeSmaller(list, () => list.offsetHeight <= high);

/** One line of it. What is done keeps its place, with a tick across its picture. */
export function goalLine(g: Game, goal: Goal): HTMLElement {
  const isDone = goal.have >= goal.need;
  return h(
    `p.gl-goal${isDone ? '.done' : ''}`,
    null,
    h('i.gl-brings', null, ...broughtBy(g, goal).map(({ picture }) => picture), isDone && tickMark()),
    h('span', null, g.tr(DEEDS[goal.deed].text)),
    progressOf(g, goal),
  );
}

/** "4 of 8". A deed that is done or not done at all needs no number, and neither does one that has not begun. */
export function progressOf(g: Game, { have, need }: Goal): HTMLElement | false {
  const isOnTheWay = need > 1 && have > 0 && have < need;
  return isOnTheWay && h('b', null, g.tr(GOALS.count, { have: amount(have), need: amount(need) }));
}
