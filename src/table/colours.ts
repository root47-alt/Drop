/**
 * The four colours of the game, for the page: a sign on its ground, a word in its colour, a dot.
 * The ground is defined once (art/icons.ts), so that a lamp, a tag, the notebook and a paper never disagree.
 */
import { iconUrl, STAMP } from '../art/icons.ts';
import { h } from '../engine/dom.ts';
import type { Part } from '../rules/model.ts';

/** The same four, dark enough for words on paper. */
export const ON_PAPER: Record<Part, string> = {
  mouth: '#c4231a',
  eyes: '#cf3480',
  antennae: '#1d7a4a',
  wings: '#6a43c9',
};

/** Her sign on the ground of its colour, as a background. */
export const signUrl = (part: Part, size = 132): string => iconUrl(part, size, STAMP[part]);

/** A spot of one colour. It is hollow as long as the colour is missing. */
export function colourDot(part: Part, isThere: boolean): HTMLElement {
  const dot = h(`i.colour-dot${isThere ? '' : '.missing'}`);
  dot.style.setProperty('--dot', STAMP[part]);
  return dot;
}
