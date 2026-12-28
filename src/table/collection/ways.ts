/** What it takes to get a thing, as a line on her paper: a deed that is done, or one that is still to be done. */
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { DEEDS, type DeedId } from '../../rules/deeds.ts';
import type { Goal } from '../../rules/goals.ts';
import { checkbox } from '../frame/checkbox.ts';
import { countOf } from '../frame/goallist.ts';

export const whatItTook = (g: Game, deed: DeedId): HTMLElement => line(g, deed, true);

/** The empty box, and below it how far you are. */
export function howFar(g: Game, { deed, have, need }: Goal): HTMLElement[] {
  const box = line(g, deed, false);
  return need > 1 ? [box, h('h3.co-count', null, countOf(g, have, need))] : [box];
}

const line = (g: Game, deed: DeedId, isDone: boolean): HTMLElement =>
  h('p.co-earned', null, checkbox(isDone), h('span', null, g.tr(DEEDS[deed].text)));
