/** "Just cards" has no endings. Where the photo of an ending hangs on other bills, this player's farthest night hangs on a card. */
import { RESULT } from '../../content/frame.ts';
import { JUST_CARDS } from '../../content/justcards.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { paintClip } from '../tags.ts';
import { onPaper } from './onpaper.ts';
import { stampMark } from './stamp.ts';
import './recordcard.css';

/** `isNew`: this run has gone farther than all the others. */
export function recordCard(g: Game, night: number, isNew: boolean): HTMLElement {
  const card = h(
    'div.fr-recordcard',
    null,
    h('b', null, String(night)),
    h('small', null, g.tr(JUST_CARDS.farthest)),
    isNew && stampMark(g.tr(RESULT.record), { size: 32, colour: '#d9155a', turn: -9, seed: 6 }),
  );
  onPaper(card, { seed: 17, drop: 8, line: 4.5 });
  return h('button.fr-clipped', { disabled: true }, card, paintClip());
}
