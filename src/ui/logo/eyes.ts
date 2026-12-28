/** Her eyes: they are the spots on the wings. */
import type { P2, P3 } from '../../art/places.ts';
import { area, line, PINK, spot } from '../scrawl.ts';
import type { Palette } from './palette.ts';
import { onSide, type Side } from './plan.ts';

/** On the right wing. */
const MIDDLE = [494, 110];
const RADIUS = 50;

// ---------------------------------------------------------------- the drawing, in radii: 1 to the right is outwards
// prettier-ignore
const LID = [[-1.24, 0.1], [-1.22, -0.5], [-0.8, -1.06], [-0.1, -1.32], [0.66, -1.14], [1.18, -0.62], [1.3, -0.08], [1.02, -0.2], [0.62, -0.54], [0, -0.68], [-0.6, -0.52], [-0.98, -0.12]];
/** With the width of the line. */
// prettier-ignore
const SHUT_LID = [[-1.1, 0.02, 0.12], [-0.6, 0.36, 0.3], [0.1, 0.48, 0.36], [0.74, 0.28, 0.34], [1.18, -0.06, 0.2]];
/** From there, to there. */
type Lashes = readonly (readonly [from: P2, to: P2])[];
// prettier-ignore
const LASHES: Lashes = [[[0.92, -0.5], [1.62, -0.78]], [[1.06, -0.24], [1.72, -0.3]], [[1.1, 0.04], [1.6, 0.16]]];
// prettier-ignore
const SHUT_LASHES: Lashes = [[[0.5, 0.42], [0.78, 0.96]], [[0.84, 0.24], [1.34, 0.62]], [[1.08, 0.02], [1.66, 0.14]]];

/** One eye as separate drawings on top of each other, so that it can look around and blink. */
export interface Eye {
  /** What is behind the iris. */
  white: string;
  iris: string;
  lid: string;
  /** Lies over everything else while she blinks. */
  shut: string;
}

export function eye(side: Side, colours: Palette): Eye {
  const place: Place = { side, middle: middleOfEye(side), seed: side > 0 ? 6 : 2 };
  return {
    white: white(place, colours),
    iris: iris(place, colours),
    lid: area(LID.map(inEye(place)), colours.line) + lashes(LASHES, place, colours),
    shut: shut(place, colours),
  };
}

export const middleOfEye = (side: Side): P2 => onSide(side)(MIDDLE);
/** So far from the middle of the eye everything of it ends, lashes and all. */
export const EYE_REACH = RADIUS * 2;

interface Place {
  side: Side;
  middle: P2;
  seed: number;
}

/** From radii to units of the logo. */
const inEye =
  ({ side, middle: [x, y] }: Place) =>
  ([right, down]: readonly number[]): P2 => [x + right * RADIUS * side, y + down * RADIUS];

const white = ({ middle: [x, y], seed }: Place, colours: Palette): string =>
  spot(x, y, RADIUS * 1.2, colours.line, seed, 1.02) + spot(x, y, RADIUS * 1.02, colours.white, seed + 1);

function iris({ side, middle: [x, y], seed }: Place, colours: Palette): string {
  const swirl = Array.from({ length: 26 }, (_, i): P3 => {
    const t = i / 25;
    const angle = t * 13 * side + 0.6;
    const far = RADIUS * (0.04 + 0.6 * t);
    const width = RADIUS * (0.13 - 0.1 * Math.abs(t - 0.45));
    return [x + Math.cos(angle) * far, y + Math.sin(angle) * far * 1.04, width];
  });
  return [
    spot(x, y, RADIUS * 0.8, colours.line, seed + 2, 1.04),
    spot(x, y, RADIUS * 0.71, colours.iris, seed + 3, 1.04),
    line(swirl, colours.swirl, seed, 0.3),
    spot(x - RADIUS * 0.28, y - RADIUS * 0.2, RADIUS * 0.18, colours.shine, seed + 4),
    spot(x + RADIUS * 0.3, y + RADIUS * 0.42, RADIUS * 0.09, colours.shine, seed + 5),
  ].join('');
}

function shut(place: Place, colours: Palette): string {
  const { middle, seed } = place;
  const [x, y] = middle;
  const fold = SHUT_LID.map(([right, down, w]): P3 => [...inEye(place)([right, down]), RADIUS * w]);
  return [
    spot(x, y, RADIUS * 1.2, colours.line, seed, 1.02),
    spot(x, y - RADIUS * 0.08, RADIUS * 1.02, colours.wing, seed + 1, 0.98),
    line(fold, colours.line, seed, 0.2),
    lashes(SHUT_LASHES, place, colours),
  ].join('');
}

function lashes(list: Lashes, place: Place, colours: Palette): string {
  const put = inEye(place);
  const lines = list.map(([from, to], i) => {
    const bent = [(from[0] + to[0]) / 2 + 0.04, (from[1] + to[1]) / 2 + 0.05];
    const stroke: P3[] = [
      [...put(from), RADIUS * 0.26],
      [...put(bent), RADIUS * 0.15],
      [...put(to), 0],
    ];
    return line(stroke, colours.line, place.seed + i, 0.2);
  });
  return lines.join('');
}

/** When the light is off, her eyes shine on the wings. */
export function glowOfEye(side: Side): string {
  const [x, y] = middleOfEye(side);
  const glow = (size: number, seed: number, opacity: string): string =>
    spot(x, y, RADIUS * size, PINK, seed).replace('/>', ` opacity="${opacity}"/>`);
  return glow(1.95, 3, '.14') + glow(1.52, 5, '.26');
}
