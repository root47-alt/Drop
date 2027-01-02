/** Backgrounds that are painted to measure. The element has to be on the screen already: before that it has no size, and nothing happens. */
import { paper, swash, uri, type Sheet } from '../scrawl.ts';

/** Gives back a drawing (SVG) of that size. */
type Painting = (width: number, height: number) => string;

export function paint(element: HTMLElement, painting: Painting): void {
  const { offsetWidth: width, offsetHeight: height } = element;
  if (width && height) element.style.backgroundImage = uri(width, height, painting(width, height));
}

/** The black or pink brush stroke behind a word. */
export const stripe = (element: HTMLElement, seed: number, fill: string, edge: string, dry: number): void =>
  paint(element, (width, height) => swash(width, height, { seed, fill, edge, dry, run: 0.3 }));

/** A piece of paper behind the words. */
export const note = (element: HTMLElement, sheet: Sheet): void =>
  paint(element, (width, height) => paper(width, height, sheet));

/** Two skins for one button: how it lies there, and how it looks while it is chosen. In every menu pink means: this one (button.css). */
export function skins(element: HTMLElement, atRest: Painting, chosen: Painting): void {
  const { offsetWidth: width, offsetHeight: height } = element;
  if (!width || !height) return;
  element.style.setProperty('--rest', uri(width, height, atRest(width, height)));
  element.style.setProperty('--on', uri(width, height, chosen(width, height)));
}
