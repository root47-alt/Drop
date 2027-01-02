/** The last picture of a run as a photo on white paper. */
import type { Drawn } from '../../art/drawnmouth.ts';
import { h } from '../../engine/dom.ts';
import type { EndingId } from '../../rules/endings.ts';
import { print } from '../../ui/parts.ts';
import { paintClip } from '../tags.ts';
import { endingPicture, heightOf } from './endingpicture.ts';
import './endingphoto.css';

const CLIPPED = { width: 196, foot: 20, seed: 8 };
/** A drawn mouth stays sharp on a large screen. */
const SHARP = 2;

export interface Paper {
  width: number;
  seed?: number;
  /** How much white there is below the picture. */
  foot?: number;
}

/** `mouth`: the one that you had drawn for her when she was photographed. Until the picture is loaded, the photo has not developed yet. */
export function endingPhoto(id: EndingId, mouth: Drawn | null, paper: Paper): HTMLElement {
  const { el, ready } = endingPicture(id, mouth, paper.width * SHARP);
  el.classList.add('fr-photo', 'is-blank');
  void ready.then(() => el.classList.remove('is-blank'));
  return asPhoto(el, paper);
}

/** For an ending that this player has not seen yet. */
export const emptyPhoto = (paper: Paper): HTMLElement => asPhoto(h('div.fr-nophoto', null, '?'), paper);

/** Earned, but not seen yet: it hangs in the red light of a darkroom, and nobody can quite make it out. */
export function developingPhoto(id: EndingId, paper: Paper): HTMLElement {
  const photo = endingPhoto(id, null, paper);
  photo.classList.add('fr-developing');
  return photo;
}

/** A small one that is clipped to another paper. It has to be put `on` before anybody can look at it. */
export const clippedPhoto = (id: EndingId, mouth: Drawn | null): HTMLElement =>
  h('button.fr-clipped', { disabled: true }, endingPhoto(id, mouth, CLIPPED), paintClip());

const asPhoto = (picture: HTMLElement, { width, seed = 1, foot = 14 }: Paper): HTMLElement =>
  print(picture, width, heightOf(width), { seed, foot, pad: Math.max(7, Math.round(width * 0.03)) });
