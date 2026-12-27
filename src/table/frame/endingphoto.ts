/** The fourteen last pictures, as files and as photos on white paper. */
import { h } from '../../engine/dom.ts';
import type { EndingId } from '../../rules/endings.ts';
import { print } from '../../ui/parts.ts';

export const pictureOf = (id: EndingId): string => `art/end/${id}.webp`;

/** The paintings are 2016 x 1152. */
const SHAPE = 1152 / 2016;

export function endingPhoto(id: EndingId, width: number, seed = 1): HTMLElement {
  return onPaper(h('img', { src: pictureOf(id), alt: '', draggable: false }), width, seed);
}

/** For an ending that this player has not seen yet. */
export const emptyPhoto = (width: number, seed = 1): HTMLElement =>
  onPaper(h('div.fr-nophoto', null, '?'), width, seed);

const onPaper = (picture: HTMLElement, width: number, seed: number): HTMLElement =>
  print(picture, width, Math.round(width * SHAPE), {
    seed,
    pad: Math.max(7, Math.round(width * 0.03)),
    foot: Math.max(14, Math.round(width * 0.07)),
  });
