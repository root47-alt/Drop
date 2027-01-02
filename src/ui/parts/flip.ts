/** A lamp switch, for everything that is either on or off. */
import type { P3 } from '../../art/places.ts';
import { SWITCH } from '../../content/buttons.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { snug, whole } from '../loud.ts';
import { group, INK, line, PINK, spot, svg, wob } from '../scrawl.ts';
import { lampArt } from './lamp.ts';
import { onLeftRight } from './leftright.ts';
import './flip.css';

/** It jumps up under the finger. */
const JUMP = [{ transform: 'scale(1.18) rotate(-4deg)' }, { transform: 'none' }];

/** In a `panel` several of them stand side by side with the word below. */
export function flip(
  isOn: () => boolean,
  set: (isOn: boolean) => void,
  label: string,
  g: Game,
  seed = 1,
  panel = false,
): HTMLElement {
  const words = h('span.lb', null, ...(panel ? whole(label) : [label]));
  const lamp = h('span.sw');
  const state = h('em');
  const press = (): void => {
    set(!isOn());
    g.snd.sfx(isOn() ? 'bulb_on' : 'bulb_off', { vol: 0.5 });
    draw();
    lamp.animate(JUMP, { duration: 220, easing: 'cubic-bezier(.2,1.7,.4,1)' });
  };
  const button = h(`button.tm-flip${panel ? '.panel' : ''}`, { onclick: press }, words, lamp, state);
  const draw = (): void => {
    const on = isOn();
    lamp.innerHTML = svg(154, 104, switchArt(on, seed));
    button.classList.toggle('yes', on);
    button.setAttribute('aria-pressed', String(on));
    state.textContent = g.tr(on ? SWITCH.on : SWITCH.off);
  };
  if (panel) {
    requestAnimationFrame(() => {
      if (words.isConnected) snug(words, 120, words.clientWidth);
    });
  } else {
    onLeftRight(button, (step) => {
      if (step > 0 !== isOn()) button.click();
    });
  }
  draw();
  return button;
}

/** A lamp on a stroke of the brush: pushed to the right it is lit. */
function switchArt(on: boolean, seed: number): string {
  const x = on ? 110 : 42;
  const shine: P3[] = [
    [28, 52, 0],
    [60, 49, 6],
    [on ? 74 : 122, 51, 0],
  ];
  return [
    on ? spot(x, 60, 44, '#ffe7a3', seed + 5) : '',
    line(track(48, 0, seed), INK, seed, 0.9),
    line(track(33, 4, seed), on ? PINK : '#b7a9d6', seed, 0.9),
    line(shine, on ? '#ff9dc0' : '#e0d8ee', seed + 3),
    group(lampArt(x, on, seed), 0, 10),
  ].join('');
}

/** `shorter`: at both ends. */
const track = (width: number, shorter: number, seed: number): P3[] => [
  [22 + shorter, 61 + wob(seed, 6) * 2, width * 0.7],
  [34 + shorter, 60, width],
  [76, 62 + wob(seed, 2) * 2, width * 0.94],
  [120 - shorter, 60, width],
  [132 - shorter, 61 + wob(seed, 4) * 2, width * 0.68],
];
