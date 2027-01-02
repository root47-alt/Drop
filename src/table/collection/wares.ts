/** What stands on the paper about a thing that Watt sells: a lamp, a trick or a sticker. */
import { ON_ITS_WAY } from '../../content/collection.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { DeedId } from '../../rules/deeds.ts';
import { goalsOf, type Goal } from '../../rules/goals.ts';
import type { Met } from '../../rules/profile.ts';
import type { State } from './exhibit.ts';
import { howFar, whatItTook } from './ways.ts';

export interface Ware {
  name: T;
  text: T;
  deed?: DeedId;
  /** What stands beside its name: the colour of a lamp. */
  sign?: HTMLElement | null;
}

export function stateOf<Id>(g: Game, { owned, seen }: Met<Id>, id: Id, ware: Ware): State {
  if (owned.includes(id)) return 'yours';
  return seen.includes(id) || openGoal(g, ware) ? 'seen' : 'unknown';
}

/** What an open goal brings is painted on its list, so everybody knows what it is. */
const openGoal = (g: Game, { deed }: Ware): Goal | undefined =>
  goalsOf(g.data.profile, null).find((goal) => goal.deed === deed);

/** `memories`: what you have been through with it, if it is yours. */
export function linesAbout(g: Game, ware: Ware, state: State, ...memories: HTMLElement[]): HTMLElement[] {
  if (state === 'unknown') return [h('h2', null, g.tr(ON_ITS_WAY.notSeen)), h('hr'), whereItIs(g, ware)];
  const lines = [h('h2', null, g.tr(ware.name), ware.sign ?? null), h('p', null, g.tr(ware.text))];
  const goal = openGoal(g, ware);
  if (goal) return [...lines, h('hr'), howFar(g, goal)];
  if (state === 'seen') return [...lines, h('hr'), h('p.fr-red', null, g.tr(ON_ITS_WAY.neverYours))];
  if (ware.deed) memories.unshift(whatItTook(g, ware.deed));
  return memories.length ? [...lines, h('hr'), ...memories] : lines;
}

/** Watt can only sell what a deed has brought. Which deed that is, nobody says before its turn has come or you have done it. */
function whereItIs(g: Game, { deed }: Ware): HTMLElement {
  const { deeds, doneEarly } = g.data.profile;
  if (deed && doneEarly.includes(deed)) return h('p', null, g.tr(ON_ITS_WAY.comesSoon));
  const isWithWatt = !deed || deeds.includes(deed);
  return h('p', null, g.tr(isWithWatt ? ON_ITS_WAY.nowAndThen : ON_ITS_WAY.stillLooking));
}
