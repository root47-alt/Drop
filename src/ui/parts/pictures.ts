/** Small drawings as elements. Whoever has the page read aloud hears nothing of them. */
import { h } from '../../engine/dom.ts';
import { doodle, INK, svg, type Doodle } from '../scrawl.ts';
import './pictures.css';

export const pic = (drawing: string, width: number, height: number, cls = ''): HTMLElement =>
  picture(svg(width, height, drawing), cls);

/** One of the small drawings that exist already, by its name. */
export function doodlePic(
  name: Doodle,
  size: number,
  colour = INK,
  thickness = 5,
  seed = 1,
  cls = '',
): HTMLElement {
  const drawing = doodle(name, colour, thickness, seed);
  // Its lines may be thick, so there is a little room around the 100 x 100.
  return picture(`<svg viewBox="-6 -6 112 112" width="${size}" height="${size}">${drawing}</svg>`, cls);
}

const picture = (html: string, cls: string): HTMLElement =>
  h(`span.tm-pic${cls && `.${cls}`}`, { html, 'aria-hidden': 'true' });
