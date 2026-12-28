/** From places to the outline of an SVG path (what stands in its `d`), as short as possible: a page has thousands of them. */
import { drift } from '../../art/chance.ts';
import { ahead, aside, curve, wayAt, type P2, type P3 } from '../../art/places.ts';

type Places = readonly (readonly number[])[];

/** A stroke thinner than this could not be seen. */
const THINNEST = 0.2;
/** An end that is wider than this (from the middle to the edge) becomes round. */
const POINTED = 0.9;

/**
 * An outline with sharp corners. Written as steps from place to place: half as long as places.
 * The steps are taken between rounded places, so that nothing drifts.
 */
export function poly(places: Places): string {
  let x = 0;
  let y = 0;
  let text = '';
  places.forEach((place, i) => {
    const nextX = tenths(place[0]);
    const nextY = tenths(place[1]);
    const command = i === 0 ? 'M' : i === 1 ? 'l' : ' ';
    text += command + step(nextX - x, nextY - y);
    x = nextX;
    y = nextY;
  });
  return text + 'Z';
}

/**
 * The same as one soft curve. Every place pulls the line towards itself, so that no edge is left at any size.
 * As short as straight lines: `t` guesses the pull from the step before. It is told again now and then, so that rounding does not add up.
 */
export function flow(places: Places): string {
  const placeAt = (i: number): readonly number[] => places[i % places.length];
  /** The line itself runs through the middle between a place and the next one. */
  const middleAfter = (i: number, axis: 0 | 1): number =>
    Math.round(5 * (placeAt(i)[axis] + placeAt(i + 1)[axis]));
  let x = middleAfter(0, 0);
  let y = middleAfter(0, 1);
  let text = 'M' + step(x, y);
  for (let i = 1; i <= places.length; i++) {
    if (i % 10 === 1) text += `q${step(tenths(placeAt(i)[0]) - x, tenths(placeAt(i)[1]) - y)} `;
    else text += i % 10 === 2 ? 't' : ' ';
    const nextX = middleAfter(i, 0);
    const nextY = middleAfter(i, 1);
    text += step(nextX - x, nextY - y);
    x = nextX;
    y = nextY;
  }
  return text + 'Z';
}

/** All places are counted in tenths of a pixel until they are written down. */
const tenths = (value: number): number => Math.round(value * 10);
const step = (x: number, y: number): string => x / 10 + ' ' + y / 10;

/** A soft closed shape through a few points. */
export const blob = (points: readonly P2[], steps = 7): string => flow(curve(points, steps, true));

/**
 * One brush stroke: it swells, tapers, and its edges are not quite parallel.
 * `steps`: places from point to point, `bends`: how fast its edges tremble. Without them it finds what suits its length.
 */
export function ink(points: readonly P3[], seed = 1, rough = 0.45, steps = 0, bends = 0): string {
  const perPoint = steps || enoughSteps(points);
  const perPlace = bends || 3.1 / perPoint;
  const line = curve(points, perPoint);
  if (line.length < 2) return '';
  const there: P2[] = [];
  const back: P2[] = [];
  for (let i = 0; i < line.length; i++) {
    const way = wayAt(line, i);
    const half = halfWidth(line[i]);
    const tremble = rough * Math.min(1.6, 0.35 + half * 0.16);
    there.push(aside(line[i], way, half + drift(i * perPlace, seed) * tremble));
    back.push(aside(line[i], way, -(half + drift(i * perPlace, seed + 31) * tremble)));
  }
  return flow([...tip(line, 0, -1), ...there, ...tip(line, line.length - 1, 1), ...back.reverse()]);
}

const halfWidth = (place: readonly number[]): number => Math.max(THINNEST, place[2]) / 2;

/** Short strokes need fewer places: the curve between them is soft anyway, and a drawing has hundreds of them. */
function enoughSteps(points: readonly P3[]): number {
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    length += Math.abs(points[i][0] - points[i - 1][0]) + Math.abs(points[i][1] - points[i - 1][1]);
  }
  return Math.max(3, Math.min(8, Math.ceil(length / (points.length - 1) / 9)));
}

/** A wide end gets one place more beyond it, which makes it round. `side`: 1 in the way of the stroke, -1 against it. */
function tip(line: Places, i: number, side: 1 | -1): P2[] {
  const half = halfWidth(line[i]);
  return half > POINTED ? [ahead(line[i], wayAt(line, i), half * 0.8 * side)] : [];
}
