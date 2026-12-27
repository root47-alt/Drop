/** Shorter words for small ink drawings, on top of ui/scrawl.ts. */
import type { P2, P3 } from '../art/brush.ts';
import { at, INK, line, poly } from '../ui/scrawl.ts';

/** '10,20 30,40' as places. */
export const points = (list: string): P2[] =>
  list.split(' ').map((place): P2 => {
    const [x, y] = place.split(',').map(Number);
    return [x, y];
  });

/** An area with sharp corners. */
export const filled = (corners: readonly P2[], colour: string): string => at(poly(corners), colour);

/** An even ink line around a path. */
export const outline = (shape: string, width = 4): string =>
  at(shape, 'none', `stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"`);

/** One stroke through these places, thin at both ends. */
export function stroke(places: readonly P2[], width: number, colour = INK, seed = 1): string {
  const last = places.length - 1;
  const withWidth = places.map(([x, y], i): P3 => [x, y, i === 0 || i === last ? width * 0.4 : width]);
  return line(withWidth, colour, seed);
}
