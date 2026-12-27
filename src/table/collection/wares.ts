/** What stands on the paper about a thing that Watt sells: a lamp, a trick or a sticker. */
import { COLLECTION } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { DEEDS, type DeedId } from '../../rules/deeds.ts';
import { doodlePic } from '../../ui/parts.ts';
import type { State } from './exhibit.ts';

export interface Ware {
  name: T;
  text: T;
  deed?: DeedId;
}

export function linesAbout(g: Game, ware: Ware, state: State): HTMLElement[] {
  if (state === 'unknown') return [h('h2', null, g.tr(COLLECTION.unknown)), h('hr'), ...wayToIt(g, ware)];
  const lines: HTMLElement[] = [h('h2', null, g.tr(ware.name)), h('p', null, g.tr(ware.text))];
  if (state === 'seen') lines.push(h('hr'), h('p.fr-red', null, g.tr(COLLECTION.neverOwned)));
  else if (ware.deed) lines.push(h('hr'), earnedWith(g, ware.deed));
  return lines;
}

const earnedWith = (g: Game, deed: DeedId): HTMLElement =>
  h('p.co-earned', null, doodlePic('tick', 40, '#1d7a4a', 12), g.tr(DEEDS[deed].text));

/** The deed that brings it, or the advice to keep an eye on Watt's counter. */
function wayToIt(g: Game, { deed }: Ware): HTMLElement[] {
  const { deeds, arrived } = g.data.profile;
  if (!deed || arrived.includes(deed)) return [h('p', null, g.tr(COLLECTION.askWatt))];
  if (deeds.includes(deed)) return [h('p', null, g.tr(COLLECTION.comesSoon))];
  return [h('h3', null, g.tr(COLLECTION.needsDeed)), h('p', null, g.tr(DEEDS[deed].text))];
}
