/** A deed was done in the middle of a run: a small paper says so and leaves again. Nothing waits for it. */
import { NOTE } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { DEEDS, type DeedId } from '../../rules/deeds.ts';
import { rewardOf } from '../../rules/goals.ts';
import { doodlePic, note } from '../../ui/parts.ts';
import { noveltiesOf } from './novelties.ts';
import { FrameSounds } from './sounds.ts';
import './deednote.css';

const SHOWN_FOR = 3800;
/** Every page says in its own style sheet where the paper hangs, how wide it is and from which side it comes. */
const AWAY = { transform: 'var(--away)' };
const THERE = { transform: 'none' };
/** It swings in, lies there, and is pulled out again. */
const IN_AND_OUT: Keyframe[] = [
  { ...AWAY, easing: 'cubic-bezier(.3,1.3,.5,1)' },
  { ...THERE, offset: 0.09 },
  { ...THERE, offset: 0.94, easing: 'ease-in' },
  AWAY,
];

export function showDeedNote(g: Game, deed: DeedId): void {
  const paper = h(
    'div.fr-deed',
    null,
    h('h3', null, doodlePic('tick', 44, '#1d7a4a', 13), g.tr(NOTE.done)),
    h('p', null, g.tr(DEEDS[deed].text)),
    ...noveltiesOf(g, [rewardOf(deed)], 1).map(({ kind, name }) => h('p.later', null, `${kind}: ${name}`)),
  );
  const place = placeFor(g);
  const delay = untilItsTurn(place);
  place.append(paper);
  note(paper, { seed: 17, drop: 9, line: 5 });
  setTimeout(() => paper.isConnected && new FrameSounds(g.snd).deedDone(), delay);
  paper
    .animate(IN_AND_OUT, { duration: SHOWN_FOR, delay, fill: 'backwards' })
    .finished.then(() => paper.remove());
}

/** One of these papers hangs there, or waits for its turn. */
export const isDeedNoteUp = (g: Game): boolean => !!g.ui.top.querySelector('.fr-deed');

/** The page of the result tells everything itself. */
export const takeDeedNotesAway = (g: Game): void => g.ui.top.querySelector('.fr-deeds')?.remove();

function placeFor(g: Game): HTMLElement {
  const there = g.ui.top.querySelector<HTMLElement>('.fr-deeds');
  if (there) return there;
  const place = h('div.fr-deeds');
  g.ui.top.append(place);
  return place;
}

/** One paper after the other, because behind them lies what you need for playing. */
function untilItsTurn({ dataset }: HTMLElement): number {
  const now = performance.now();
  const start = Math.max(now, Number(dataset.freeAt ?? 0));
  dataset.freeAt = String(start + SHOWN_FOR);
  return start - now;
}
