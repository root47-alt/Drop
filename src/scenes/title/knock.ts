/** Nobody touches anything: she leans over and taps on the glass between you and her. */
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { CREAM, ring, svg } from '../../ui/scrawl.ts';
import { SEAT } from './seat.ts';
import './knock.css';

/** Ends with her fingertips still on the glass. What comes back takes the hand away again. */
export async function knockOnTheGlass(g: Game, root: HTMLElement): Promise<() => Promise<void>> {
  const { lumi } = g.world;
  lumi.pose({ eyes: 'wide', ant: 'up', wings: 'calm', body: 'lean' });
  lumi.hands = 'none';
  g.world.look(SEAT.x + 26, SEAT.y - 34, 1.62);
  g.snd.hum('curious');
  await g.wait(620);
  const hand = root.appendChild(handOnTheGlass());
  await g.wait(300);
  for (const nth of [0, 1]) {
    await tap(g, root, hand, nth);
    await g.wait(240);
  }
  return async () => {
    hand.classList.add('away');
    await g.wait(1800);
    hand.remove();
  };
}

/** Her fingertips touch the glass, and rings run over it. */
async function tap(g: Game, root: HTMLElement, hand: HTMLElement, nth: number): Promise<void> {
  hand.animate([{}, { translate: '-6px 16px', rotate: '-3deg', offset: 0.45 }, {}], 260);
  await g.wait(120);
  g.snd.sfx('tap', { vol: 1 });
  g.world.shake(0.35);
  const rings = h('div.tm-glass', null, h('i', { html: svg(360, 360, ripples(nth)) }));
  root.append(rings);
  setTimeout(() => rings.remove(), 1000);
}

/** It comes from below, in front of everything: hand, lace and sleeve. */
function handOnTheGlass(): HTMLElement {
  const part = (name: string): HTMLElement => h('img', { src: `art/lumi/reach_${name}.webp`, alt: '' });
  return h('div.tm-hand', null, part('fore'), part('open'));
}

const ripples = (seed: number): string =>
  [
    ring(180, 180, 60, 9, CREAM, seed + 1, 4.8, 0.4),
    ring(180, 180, 104, 6, CREAM, seed + 3, 4.2, 1.7),
    ring(180, 180, 148, 3.6, CREAM, seed + 5, 3.6, 3.1),
  ].join('');
