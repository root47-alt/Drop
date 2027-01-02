/** A line on the paper of something that you have never had, while a goal on your list asks for different ones. */
import { COUNTER } from '../../content/counter.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { goalHelpedBy } from '../../rules/goals.ts';
import type { Run } from '../../rules/model.ts';
import { countOf } from '../frame/goallist.ts';
import './forthelist.css';

type Shelf = Parameters<typeof goalHelpedBy>[2];

/** "For your list: 4 of 6". Empty if it does not help. */
export function forTheList(g: Game, run: Run, shelf: Shelf, id: string): string {
  const goal = goalHelpedBy(g.data.profile, run, shelf, id);
  const words = shelf === 'lamps' ? COUNTER.forYourList : COUNTER.onYourList;
  return goal ? g.tr(words, { count: countOf(g, goal.have, goal.need) }) : '';
}

export const listLine = (words: string): HTMLElement => h('p.sp-list', null, words);
