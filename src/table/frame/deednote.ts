/** A deed was done in the middle of a run: a small paper says so and leaves again. Nothing waits for it. */
import { NOTE } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { DEEDS, type DeedId } from '../../rules/deeds.ts';
import { doodlePic, note } from '../../ui/parts.ts';
import { FrameSounds } from './sounds.ts';
import './deednote.css';

const SHOWN_FOR = 4200;

export function showDeedNote(g: Game, deed: DeedId): void {
  const paper = h(
    'div.fr-deed',
    null,
    h('h3', null, doodlePic('tick', 44, '#1d7a4a', 13), g.tr(NOTE.done)),
    h('p', null, g.tr(DEEDS[deed].text)),
    h('p.later', null, g.tr(NOTE.later)),
  );
  pile(g).append(paper);
  note(paper, { seed: 17, drop: 9, line: 5 });
  new FrameSounds(g.snd).deedDone();
  const away = { transform: 'translateX(-110%) rotate(-8deg)' };
  const there = { transform: 'none' };
  paper
    .animate([away, { ...there, offset: 0.07 }, { ...there, offset: 0.94 }, away], {
      duration: SHOWN_FOR,
      easing: 'cubic-bezier(.3,1.3,.5,1)',
    })
    .finished.then(() => paper.remove());
}

/** Two deeds at once stand below each other. */
function pile(g: Game): HTMLElement {
  const there = g.ui.top.querySelector<HTMLElement>('.fr-deeds');
  if (there) return there;
  const pile = h('div.fr-deeds');
  g.ui.top.append(pile);
  return pile;
}
