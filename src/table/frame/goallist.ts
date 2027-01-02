/**
 * The list of what there is to do: what it takes, how far you are, and a picture of the thing that it brings.
 * It is the same paper on the start page, in the pause and after a run. Whoever hangs it up says where and how wide.
 */
import { GOALS } from '../../content/goals.ts';
import { h } from '../../engine/dom.ts';
import { plural } from '../../engine/i18n.ts';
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
  const { doneEarly } = g.data.profile;
  const list = h(
    'div.gl',
    null,
    h('h2', null, g.tr(GOALS.toDo)),
    ...goals.map((goal) => goalLine(g, goal)),
    onTheirWay(g, doneEarly.length) ?? h('p.gl-why', null, g.tr(GOALS.why)),
  );
  return onPaper(list, sheet);
}

/** Things that were done before they were on the list. Null: none. */
export function onTheirWay(g: Game, waiting: number): HTMLElement | null {
  if (!waiting) return null;
  const { oneOnItsWay, moreOnTheirWay } = GOALS;
  return h('p.gl-why', null, plural(waiting, g.tr(oneOnItsWay), g.tr(moreOnTheirWay)));
}

/** A long list is written smaller, until it is no higher than this. It has to hang on the page already. */
export const fitGoals = (list: HTMLElement, high: number): boolean =>
  writeSmaller(list, () => list.offsetHeight <= high);

/** One line of it. What is done keeps its place, with a tick across its picture. `remark`: a word above the number. */
export function goalLine(g: Game, goal: Goal, remark = ''): HTMLElement {
  const isDone = goal.have >= goal.need;
  const line = listLine(
    [...broughtBy(g, goal).map(({ picture }) => picture), isDone && tickMark()],
    g.tr(DEEDS[goal.deed].text),
    remark,
    progressOf(g, goal),
  );
  line.classList.toggle('done', isDone);
  return line;
}

/** A picture, some words, and at the end of the line how far you are. */
export function listLine(
  picture: (HTMLElement | false)[],
  text: string,
  remark: string,
  progress: string,
): HTMLElement {
  const mark = (remark || progress) && h('b', null, remark && h('em', null, remark), progress);
  const words = h('span.gl-words', null, h('span', null, text), mark || null);
  return h('p.gl-goal', null, h('i.gl-brings', null, ...picture), words);
}

/** "4 of 8". A deed that is done or not done at all needs no number, and neither does one that has not begun. */
export function progressOf(g: Game, { have, need }: Goal): string {
  const isOnTheWay = need > 1 && have > 0 && have < need;
  return isOnTheWay ? countOf(g, have, need) : '';
}

export const countOf = (g: Game, have: number, need: number): string =>
  g.tr(GOALS.count, { have: amount(have), need: amount(need) });
