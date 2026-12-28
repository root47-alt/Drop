/** The simple drawings that all others are made of: lines, areas, and solid things with an outline. */
import { dice, wob } from '../../art/chance.ts';
import { ahead, aside, curve, middle, wayTo, type P2, type P3 } from '../../art/places.ts';
import { INK } from './colours.ts';
import { blob, ink, poly } from './outlines.ts';
import { at, clip } from './svg.ts';

const FULL_CIRCLE = 6.283;

// ---------------------------------------------------------------- lines
export const line = (points: readonly P3[], colour = INK, seed = 1, rough = 0.45): string =>
  at(ink(points, seed, rough), colour);

/** A circle drawn in one go, whose ends miss each other. `turn`: how far it goes round, `start`: where it begins. */
export function ring(
  x: number,
  y: number,
  radius: number,
  width: number,
  colour = INK,
  seed = 1,
  turn = 6.7,
  start = -0.9,
): string {
  const points = Array.from({ length: 15 }, (_, i): P3 => {
    const t = i / 14;
    const angle = start + t * turn;
    const far = radius * (1 + 0.035 * wob(i, seed) + 0.05 * (t - 0.5));
    const pressure = 0.45 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08));
    return [x + Math.cos(angle) * far, y + Math.sin(angle) * far, width * pressure];
  });
  return line(points, colour, seed);
}

/** The outline of something with corners: every side is its own stroke and shoots a little past the end. */
export function edges(corners: readonly P2[], width: number, seed: number, over = 6, colour = INK): string {
  const sides = corners.map((from, i) => {
    const to = corners[(i + 1) % corners.length];
    const way = wayTo(from, to);
    const past = over * (0.3 + dice(i, seed));
    const bow = aside(middle(from, to), way, wob(i, seed) * 3);
    const stroke: P3[] = [
      [...ahead(from, way, -past), width * 0.5],
      [...bow, width * (1.1 + 0.3 * wob(i, seed + 2))],
      [...ahead(to, way, past), width * 0.4],
    ];
    return line(stroke, colour, seed + i, 0.4);
  });
  return sides.join('');
}

// ---------------------------------------------------------------- areas
export const area = (points: readonly P2[], colour: string, isSoft = true): string =>
  at(isSoft ? blob(points) : poly(points), colour);

/** A round spot. `flat`: how high it is, 1 is a circle. */
export function spot(x: number, y: number, radius: number, colour: string, seed = 1, flat = 1): string {
  const points = Array.from({ length: 9 }, (_, i): P2 => {
    const angle = (i / 9) * FULL_CIRCLE;
    const far = radius * (1 + 0.09 * wob(i, seed));
    return [x + Math.cos(angle) * far, y + Math.sin(angle) * far * flat];
  });
  return at(blob(points, 5), colour);
}

// ---------------------------------------------------------------- solid things
/** A solid thing the way she is drawn: one flat colour, light and shade as hard steps inside it, and an outline that swells on the side away from the lamp. */
export function solid(points: readonly P2[], fill: string, inner = '', width = 11, seed = 1): string {
  const outline = blob(points);
  return at(outline, fill) + (inner && clip(outline, inner)) + rim(points, width, 0.5, 0.8, seed);
}

/** The outline of a soft closed shape in one go, heavier on the side that looks to (dx, dy): that is what makes it ink and not a border. */
export function rim(
  points: readonly P2[],
  width: number,
  dx = 0.4,
  dy = 0.8,
  seed = 1,
  colour = INK,
): string {
  const outline = curve(points, 6, true);
  const { length } = outline;
  const stroke = outline.map(([x, y], i): P3 => {
    const [wayX, wayY] = wayTo(outline[(i + length - 1) % length], outline[(i + 1) % length]);
    return [x, y, width * (1 + 0.6 * (wayY * dx - wayX * dy))];
  });
  return at(ink([...stroke, stroke[0]], seed, 0.2, 1, 0.5), colour);
}
