/**
 * Ink on a 2D canvas: strokes whose width swells and tapers like a brush pen, with a little wobble so that no line looks ruled.
 * Lumi's eyes and mouth are drawn with this every time they move, and so are the mouths the player draws.
 */
import { scramble } from './chance.ts';

/** A place on a drawing. */
export type P2 = readonly [x: number, y: number];
/** A place on a line, and how wide the line is there. */
export type P3 = readonly [x: number, y: number, w: number];
type Pen = CanvasRenderingContext2D;

export const INK = '#07050b';
/** What shows through where the lipstick runs dry. */
const SKIN = '#fdf9fb';
const THINNEST = 0.12;
/** An end that is wider than this gets a round cap. */
const POINTED = 1;
/** In radians: a little more than all the way round. */
const FULL_CIRCLE = 7;

/** One brush stroke. `rough`: how much its edges tremble. */
export function stroke(pen: Pen, points: readonly P3[], color = INK, rough = 0.35, seed = 1): void {
  const line = curve(points, 9);
  if (line.length < 2) return;
  const [there, back] = edgesOf(line, rough, seed);
  pen.beginPath();
  pen.moveTo(there[0][0], there[0][1]);
  for (const place of there) pen.lineTo(place[0], place[1]);
  for (const place of back.reverse()) pen.lineTo(place[0], place[1]);
  pen.closePath();
  pen.fillStyle = color;
  pen.fill();
  for (const [x, y, width] of [line[0], line[line.length - 1]]) {
    if (width <= POINTED) continue;
    pen.beginPath();
    pen.arc(x, y, width / 2, 0, FULL_CIRCLE);
    pen.fill();
  }
}

/** One pull of the lipstick: solid where it is pressed on, frayed at both ends, with fine gaps where it runs dry. */
export function smudge(pen: Pen, points: readonly P3[], color: string, seed = 1): void {
  const line = curve(points, 8);
  if (line.length < 2) return;
  const pull: Pull = { line, sides: line.map((_, i) => sideAt(line, i)), way: wayAlong(line) };
  const length = pull.way[line.length - 1];
  const widest = Math.max(...points.map(([, , width]) => width));
  /** The hairs have three looks that take turns. */
  const chance = (i: number): number => scramble(i * 12.9898 + (seed % 3) * 4.1 + points.length);

  stroke(pen, points, color, 0.55, seed);
  for (let i = 0; i < 9; i++) {
    const off = (i / 8) * 2 - 1;
    const from = chance(i) * 3 - 1.5;
    const to = length + chance(i + 9) * 3 - 2.4 * Math.abs(off);
    hair(pen, pull, { off: off * 1.12, from, to, width: Math.max(0.5, widest * 0.2), color });
  }
  if (widest <= 2.6) return;
  for (let i = 0; i < 4; i++) {
    const off = 0.86 - i * 0.42 + 0.2 * chance(i + 33);
    const from = length * (0.42 + 0.3 * chance(i + 21));
    const to = from + length * (0.12 + 0.2 * chance(i + 40));
    hair(pen, pull, { off, from, to, width: 0.32 + 0.3 * chance(i + 50), color: SKIN });
  }
}

/** A closed shape in one colour. `smooth`: its corners are round. */
export function shape(pen: Pen, corners: readonly P2[], color: string | CanvasGradient, smooth = true): void {
  const outline = smooth ? curve(corners, 8, true) : corners;
  pen.beginPath();
  outline.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.closePath();
  pen.fillStyle = color;
  pen.fill();
}

// ---------------------------------------------------------------- a smooth curve
/** Numbers that belong to one place. A width is smoothed like a place. */
type Values = readonly number[];

/** One smooth curve through all points, with `steps` places from each point to the next. */
export function curve(points: readonly Values[], steps = 10, closed = false): number[][] {
  if (points.length < 2) return points.map((point) => [...point]);
  const last = points.length - 1;
  const places: number[][] = [];
  for (let i = 0; i < (closed ? points.length : last); i++) {
    const before = pointAt(points, i - 1, closed);
    const from = pointAt(points, i, closed);
    const to = pointAt(points, i + 1, closed);
    const after = pointAt(points, i + 2, closed);
    for (let step = 0; step < steps; step++) places.push(between(before, from, to, after, step / steps));
  }
  if (!closed) places.push([...points[last]]);
  return places;
}

/** Beyond its ends an open line goes straight on, and a closed one begins again. */
function pointAt(points: readonly Values[], i: number, closed: boolean): Values {
  const { length } = points;
  if (closed) return points[(i + length) % length];
  if (i < 0) return goOn(points[1], points[0]);
  if (i >= length) return goOn(points[length - 2], points[length - 1]);
  return points[i];
}

/** The point that lies as far beyond `to` as `from` lies before it. */
const goOn = (from: Values, to: Values): Values => to.map((value, axis) => 2 * value - from[axis]);

/** The place at `t` (0 to 1) on the way between two points, with a bend that suits the points before and after them (a Catmull-Rom spline). */
function between(before: Values, from: Values, to: Values, after: Values, t: number): number[] {
  const t2 = t * t;
  const t3 = t2 * t;
  return from.map(
    (value, axis) =>
      0.5 *
      (2 * value +
        (to[axis] - before[axis]) * t +
        (2 * before[axis] - 5 * value + 4 * to[axis] - after[axis]) * t2 +
        (3 * value - before[axis] - 3 * to[axis] + after[axis]) * t3),
  );
}

// ---------------------------------------------------------------- beside the line
// Her face takes some twenty strokes and is drawn again whenever something in it moves. So these loops count and do not
// unpack every place: that would take twice as long.

/** Both edges of a stroke: the outline goes there along the first one and back along the second. They tremble, but not together. */
function edgesOf(line: readonly Values[], rough: number, seed: number): [there: P2[], back: P2[]] {
  const there: P2[] = [];
  const back: P2[] = [];
  for (let i = 0; i < line.length; i++) {
    const side = sideAt(line, i);
    const half = Math.max(THINNEST, line[i][2]) / 2;
    const tremble = rough * Math.min(1, half) * 0.5;
    const bend = i >> 2;
    there.push(aside(line[i], side, half + wobble(bend, seed) * tremble));
    back.push(aside(line[i], side, -(half + wobble(bend + 57, seed) * tremble)));
  }
  return [there, back];
}

/** Between -1 and 1. Change `seed` a few times a second and the line breathes. */
const wobble = (i: number, seed: number): number => scramble(i * 12.9898 + seed * 78.233) * 2 - 1;

/** One step of length 1 from this place, straight away from the line. */
function sideAt(line: readonly Values[], i: number): P2 {
  const before = line[Math.max(0, i - 1)];
  const after = line[Math.min(line.length - 1, i + 1)];
  const dx = after[0] - before[0];
  const dy = after[1] - before[1];
  const length = Math.hypot(dx, dy) || 1;
  return [-dy / length, dx / length];
}

/** So far to that side of a place. */
const aside = (place: Values, side: P2, far: number): P2 => [
  place[0] + side[0] * far,
  place[1] + side[1] * far,
];

// ---------------------------------------------------------------- the hairs of the lipstick
/** The middle line of a pull, the step to the side at every place, and how far every place is from the beginning. */
interface Pull {
  line: readonly Values[];
  sides: readonly P2[];
  way: readonly number[];
}

function wayAlong(line: readonly Values[]): number[] {
  const way = [0];
  for (let i = 1; i < line.length; i++) {
    way.push(way[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  }
  return way;
}

interface Hair {
  /** Beside the middle line: 1 and -1 are the edges of the pull. */
  off: number;
  /** Where on the way it begins and ends. */
  from: number;
  to: number;
  width: number;
  color: string;
}

/** One hair of the brush that runs along the pull. */
function hair(pen: Pen, { line, sides, way }: Pull, { off, from, to, width, color }: Hair): void {
  pen.beginPath();
  const first = way.findIndex((far) => far >= from);
  if (first < 0 || way[first] > to) return;
  for (let i = first; i < line.length && way[i] <= to; i++) {
    const [x, y] = aside(line[i], sides[i], (line[i][2] / 2) * off);
    if (i > first) pen.lineTo(x, y);
    else pen.moveTo(x, y);
  }
  pen.strokeStyle = color;
  pen.lineWidth = width;
  pen.lineCap = 'round';
  pen.lineJoin = 'round';
  pen.stroke();
}
