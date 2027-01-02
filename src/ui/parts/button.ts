/** A button is one stroke of ink, or one scrap of paper, with crooked letters on it. */
import { h } from '../../engine/dom.ts';
import { whole } from '../loud.ts';
import { CREAM, INK, paper, PINK, swash, type Doodle } from '../scrawl.ts';
import { skins } from './background.ts';
import { cap, type CapName } from './keycap.ts';
import { lettering } from './lettering.ts';
import { doodlePic } from './pictures.ts';
import './button.css';

export interface BtnOpt {
  seed?: number;
  /** PINK for the answer that we suggest: it is pink until something else is chosen. Paper may also have another colour. */
  fill?: string;
  icon?: Doodle;
  /** Where it leads. The robot looks for this (see Nav). */
  go?: string;
  danger?: boolean;
  cls?: string;
  /** Smaller words behind the others. */
  sub?: string;
  /** Paper instead of a brush stroke. */
  paper?: boolean;
  /** The key that does the same. */
  key?: CapName;
}

export function btn(text: string, onPress: (button: HTMLElement) => void, o: BtnOpt = {}): HTMLElement {
  const { seed = 1 } = o;
  const kind = `${o.paper ? '.scrap' : ''}${o.fill === PINK ? '.hot' : ''}${o.cls ? `.${o.cls}` : ''}`;
  const button: HTMLElement = h(
    `button.tm-btn${kind}`,
    { onclick: () => onPress(button), 'data-go': o.go, 'data-danger': o.danger },
    o.icon && doodlePic(o.icon, 56, o.paper ? INK : CREAM, 7, seed, 'ic'),
    h('span.tx', null, lettering(text, seed)),
    o.sub ? h('small', null, ...whole(o.sub)) : null,
    o.key && cap(o.key),
  );
  const dress = (): void => (o.paper ? dressInPaper(button, seed, o.fill) : dressInInk(button, seed));
  requestAnimationFrame(dress);
  // The cap of the key comes and goes with the keys, and the stroke has to grow with it.
  if (o.key) requestAnimationFrame(() => whenItsSizeChanges(button, dress));
  return button;
}

function dressInInk(button: HTMLElement, seed: number): void {
  skins(
    button,
    (width, height) => swash(width, height, { seed, fill: INK, edge: PINK, run: 0.16 }),
    (width, height) => swash(width, height, { seed, fill: PINK, edge: INK, run: 0.16 }),
  );
}

function dressInPaper(button: HTMLElement, seed: number, fill = CREAM): void {
  const sheet = { seed: seed + 2, bow: 0.8 };
  skins(
    button,
    (width, height) => paper(width, height, { ...sheet, fill, drop: 7, line: 4.5 }),
    (width, height) => paper(width, height, { ...sheet, fill: '#ff8fb8', drop: 9, line: 6 }),
  );
}

/** As long as it is on the page. */
function whenItsSizeChanges(button: HTMLElement, then: () => void): void {
  new ResizeObserver((_, observer) => {
    if (button.isConnected) then();
    else observer.disconnect();
  }).observe(button);
}
