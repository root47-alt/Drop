/** What she holds in front of you in two of her scenes: her ID card, and a spoon with her in it. One at a time. */
import { kiss } from '../art/cards.ts';
import { ID_CARD } from '../content/idcard.ts';
import type { CutName } from '../content/types.ts';
import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { paperShape } from './ink.ts';
import { whole } from './loud.ts';
import { reflection } from './spoon.ts';

interface CutIn {
  /** Its place on the stage in pixels, and how crooked it lies, in degrees. */
  x: number;
  y: number;
  width: number;
  turn: number;
  sound: string;
  make: (g: Game) => HTMLElement;
}

const CUT_INS: Record<CutName, CutIn> = {
  id: { x: 70, y: 120, width: 660, turn: -4, sound: 'page', make: idCard },
  spoon: { x: 90, y: 120, width: 540, turn: -3, sound: 'tap', make: spoon },
};

let shown: HTMLElement | null = null;

/** Shows this picture, or takes the last one away with null. */
export function cutin(g: Game, name: CutName | null): void {
  takeAway();
  if (!name) return;
  const { x, y, width, turn, sound, make } = CUT_INS[name];
  const place = { left: `${x}px`, top: `${y}px`, width: `${width}px`, transform: `rotate(${turn}deg)` };
  shown = h('div.cutin', { style: place }, make(g));
  g.ui.hud.append(shown);
  g.snd.sfx(sound, { vol: 0.6 });
  shown.animate(
    [
      { opacity: 0, transform: `rotate(${turn * 3 + 5}deg) translateY(90px) scale(1.06)` },
      { opacity: 1, transform: `rotate(${turn - 1.5}deg) translateY(-10px) scale(1)`, offset: 0.7 },
      { opacity: 1, transform: `rotate(${turn}deg)` },
    ],
    { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1)' },
  );
}

function takeAway(): void {
  const old = shown;
  shown = null;
  if (!old?.isConnected) return;
  const sinks = { opacity: 0, transform: `${old.style.transform} translateY(40px)` };
  old.animate([{ opacity: 1 }, sinks], { duration: 180, fill: 'forwards' }).onfinish = () => old.remove();
}

const painting = (name: CutName): HTMLElement =>
  h('img', { src: `art/cut/${name}.webp`, alt: '', draggable: 'false' });

/** The photo on it is the only official one in which somebody holds toast. */
function idCard(g: Game): HTMLElement {
  const row = (label: string, value: string): HTMLElement =>
    h('div.ci-row', null, h('small', null, label), h('b', null, ...whole(value)));
  const signature = h('img.ci-kiss', { src: kiss().toDataURL(), alt: '' });
  return h(
    'div.ci-card',
    { style: { backgroundImage: paperShape(660, 430, 5, '#ffd9e6') } },
    h('div.ci-photo', null, painting('id')),
    h(
      'div.ci-rows',
      null,
      row(g.tr(ID_CARD.name), g.tr(ID_CARD.lumi)),
      row(g.tr(ID_CARD.age), ID_CARD.hers),
      row(g.tr(ID_CARD.eyes), g.tr(ID_CARD.allOfThem)),
      row(g.tr(ID_CARD.address), g.tr(ID_CARD.nearestLight)),
      h('div.ci-row.sign', null, h('small', null, g.tr(ID_CARD.signature)), signature),
    ),
  );
}

/** The spoon, with her in it. */
function spoon(g: Game): HTMLElement {
  return h('div.ci-spoon', null, painting('spoon'), reflection(g));
}
