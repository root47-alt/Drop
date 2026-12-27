/** The fourteen last pictures, as files and as photos on white paper. */
import { h } from '../../engine/dom.ts';
import type { EndingId } from '../../rules/endings.ts';
import { print } from '../../ui/parts.ts';
import { paintClip } from '../tags.ts';
import './endingphoto.css';

export const pictureOf = (id: EndingId): string => `art/end/${id}.webp`;

/** The paintings are 2016 x 1152. */
const SHAPE = 1152 / 2016;
const CLIPPED = { width: 196, foot: 20, seed: 8 };

/** `foot`: how much white there is below the picture. */
export function endingPhoto(id: EndingId, width: number, seed = 1, foot?: number): HTMLElement {
  return asPhoto(h('img', { src: pictureOf(id), alt: '', draggable: false }), width, seed, foot);
}

/** For an ending that this player has not seen yet. */
export const emptyPhoto = (width: number, seed = 1, foot?: number): HTMLElement =>
  asPhoto(h('div.fr-nophoto', null, '?'), width, seed, foot);

/** A small one that is clipped to another paper. It has to be put `on` before anybody can look at it. */
export function clippedPhoto(id: EndingId): HTMLElement {
  const photo = endingPhoto(id, CLIPPED.width, CLIPPED.seed, CLIPPED.foot);
  return h('button.fr-clipped', { disabled: true }, photo, paintClip());
}

const asPhoto = (picture: HTMLElement, width: number, seed: number, foot = 14): HTMLElement =>
  print(picture, width, Math.round(width * SHAPE), {
    seed,
    foot,
    pad: Math.max(7, Math.round(width * 0.03)),
  });
