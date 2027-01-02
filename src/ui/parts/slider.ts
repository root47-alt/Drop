/** An ink line with a moth on it. The nearer she is to the lamp, the brighter the lamp. */
import type { P3 } from '../../art/places.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { boxOnStage } from '../nav/box.ts';
import { group, INK, line, spot, svg, wob } from '../scrawl.ts';
import { lampArt } from './lamp.ts';
import { onLeftRight } from './leftright.ts';
import { mothArt } from './moth.ts';
import './slider.css';

/** On the line: where the moth sits at 0, and where she sits at 1. */
const START = 24;
const END = 384;
/** The value goes in steps of a twentieth. */
const STEPS = 20;

/** For a number between 0 and 1. `done` is called after every change, and once more when the mouse lets go. */
export function slider(
  get: () => number,
  set: (value: number) => void,
  label: string,
  g: Game,
  seed = 1,
  done: () => void = () => {},
): HTMLElement {
  const moth = h('span.knob', { html: svg(92, 92, mothArt(seed)) });
  const bar = h('span.fill');
  const light = h('i', { html: lampPicture(true, seed) });
  const lamp = h('span.lamp', null, h('i', { html: lampPicture(false, seed) }), light);
  const rail = h('span.rail', { html: svg(470, 92, railArt(seed)) }, bar, lamp, moth);
  const number = h('em');
  const element = h('button.tm-slide', null, h('span.lb', null, label), rail, number);

  const draw = (): void => {
    const value = get();
    const x = START + value * (END - START);
    const y = -8 - Math.sin(value * 3.14) * 5;
    moth.style.transform = `translate(${x - 46}px, ${y}px) rotate(${8 + value * 14}deg)`;
    bar.style.width = `${x - 12}px`;
    light.style.opacity = value > 0.02 ? String(0.25 + value * 0.75) : '0';
    number.textContent = String(Math.round(value * 10));
  };
  const put = (wanted: number): void => {
    const value = Math.round(Math.max(0, Math.min(1, wanted)) * STEPS) / STEPS;
    if (value === get()) return;
    set(value);
    draw();
    g.snd.sfx('ui_move', { vol: 0.5, rate: 0.8 + value * 0.6 });
    done();
  };
  const valueAt = ({ clientX, clientY }: PointerEvent): number => {
    const { x } = g.stage.map(clientX, clientY);
    return (x - boxOnStage(g.stage, rail).x0 - START) / (END - START);
  };

  onLeftRight(element, (step) => put(get() + step * 0.1));
  whileHeld(rail, moth, (event) => put(valueAt(event)), done);
  draw();
  return element;
}

/** The mouse or a finger takes the moth along. It may leave the line meanwhile. */
function whileHeld(
  rail: HTMLElement,
  moth: HTMLElement,
  move: (event: PointerEvent) => void,
  letGo: () => void,
): void {
  let holder = -1;
  rail.addEventListener('pointerdown', (event) => {
    holder = event.pointerId;
    try {
      rail.setPointerCapture(holder);
    } catch {
      // Fine without.
    }
    moth.classList.add('hold');
    move(event);
    event.preventDefault();
  });
  rail.addEventListener('pointermove', (event) => {
    if (event.pointerId === holder) move(event);
  });
  const end = (event: PointerEvent): void => {
    if (event.pointerId !== holder) return;
    holder = -1;
    moth.classList.remove('hold');
    letGo();
  };
  rail.addEventListener('pointerup', end);
  rail.addEventListener('pointercancel', end);
}

// ---------------------------------------------------------------- the drawings
/** A line with five marks. */
function railArt(seed: number): string {
  // prettier-ignore
  const long: P3[] = [[14, 50, 3], [120, 47, 8], [260, 51, 8], [390, 48, 4]];
  const marks = [0, 1, 2, 3, 4].map((i) => {
    const x = START + i * 90;
    const mark: P3[] = [
      [x, 60, 2],
      [x + wob(i, seed) * 2, 72, 5],
    ];
    return line(mark, INK, i);
  });
  return line(long, INK, seed) + marks.join('');
}

function lampPicture(isLit: boolean, seed: number): string {
  const glow = isLit ? spot(0, 50, 47, '#ffe7a3', seed) : '';
  return svg(110, 110, group(glow + lampArt(0, isLit, seed), 55, 6));
}
