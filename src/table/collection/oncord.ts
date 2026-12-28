/** How a thing of the collection hangs in front of her: large, on a cord. What is not yours yet stays dark. */
import { h } from '../../engine/dom.ts';
import type { LampId } from '../../rules/lamps.ts';
import type { StringId } from '../../rules/strings.ts';
import type { TrickId } from '../../rules/tricks.ts';
import { line, peg, svg } from '../../ui/scrawl.ts';
import { Garland } from '../frame/garland.ts';
import { hangingLamp, type LampLook } from '../frame/hanglamp.ts';
import { onPaper } from '../frame/onpaper.ts';
import { trickUrl } from '../trickart.ts';
import type { State } from './exhibit.ts';
import './oncord.css';

export const LOOKS: Record<State, LampLook> = { yours: 'lit', seen: 'off', unknown: 'shape' };

/** Larger than over the table, and its cable goes up through the ceiling. */
const LAMP = { size: 1.62, cable: 420 };
/** Both ends of a little string are tied to the cord. */
const STRING = { width: 300, size: 0.8, sag: 22, tied: 74 };

export function lampOnCord(id: LampId, state: State): HTMLElement {
  const lamp = hangingLamp(id, { look: LOOKS[state], ...LAMP });
  lamp.classList.add('co-large');
  return lamp;
}

export const trickOnCord = (id: TrickId, state: State): HTMLElement =>
  pictureOnCord(`url(${trickUrl(id)})`, state);

/** On a card: a trick, or a sticker. */
export function pictureOnCord(picture: string, state: State): HTMLElement {
  const small = h('i.co-picture', { style: { backgroundImage: picture } });
  const card = onPaper(h('span.co-card', null, small), { seed: 31, fill: '#d9caf3', drop: 9, line: 5 });
  return onCord(card, state);
}

export function stringOnCord(id: StringId, state: State): HTMLElement {
  const { width, size, sag, tied } = STRING;
  const garland = new Garland(id, { look: LOOKS[state], width, size, sag });
  const ends = line(
    [
      [0, tied, 5],
      [width / 2, 0, 5],
      [width, tied, 5],
    ],
    '#17101f',
    2,
    0.2,
  );
  const cords = h('i', { html: svg(width, tied, ends, 'style="overflow:visible"') });
  return h(
    'span.co-large.co-string',
    { style: `--wide:${width}px;--tied:${tied}px` },
    cord(),
    cords,
    garland.el,
  );
}

/** Held by a clothespin: paper, or a photo. */
export function onCord(thing: HTMLElement, state: State): HTMLElement {
  const clothespin = h('i.co-pin', { html: svg(60, 110, peg(5)) });
  return h(`span.co-large.is-${state}`, null, cord(), thing, clothespin);
}

/** A photo is wide: it hangs between the wall and her. */
export function photoOnCord(photo: HTMLElement): HTMLElement {
  const hung = onCord(photo, 'yours');
  hung.classList.add('co-photo');
  return hung;
}

const cord = (): HTMLElement => h('i.co-cord');
