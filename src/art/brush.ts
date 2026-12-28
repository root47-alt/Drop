/**
 * Ink on a 2D canvas: strokes whose width swells and tapers like a brush pen, with a little wobble so that no line looks ruled.
 * Lumi's eyes and mouth are drawn with this every time they move, and so are the mouths the player draws.
 */
import { scramble } from './chance.ts';
import { aside, curve, distance, wayAt, type P2, type P3 } from './places.ts';

export { curve, type P2, type P3 };
type Pen = CanvasRenderingContext2D;
type Line = readonly (readonly number[])[];

export const INK = '#07050b';
/** What shows through where the lipstick runs dry. */
const SKIN = '#fdf9fb';
const THINNEST = 0.12;
/** An end that is wider than this gets a round cap. */
const POINTED = 1;
/** In radians: a little more than all the way round. */
const FULL_CIRCLE = 7;

/** One brush stroke. `rough`: how much its edges tremble. */
export function stroke(pen: Pen, points: readonly P3[], colour = INK, rough = 0.35, seed = 1): void {
  const line = curve(points, 9);
  if (line.length < 2) return;
  const [there, back] = edgesOf(line, rough, seed);
  pen.beginPath();
  pen.moveTo(there[0][0], there[0][1]);
  for (const place of there) pen.lineTo(place[0], place[1]);
  for (const place of back.reverse()) pen.lineTo(place[0], place[1]);
  pen.closePath();
  pen.fillStyle = colour;
  pen.fill();
  for (const [x, y, width] of [line[0], line[line.length - 1]]) {
    if (width <= POINTED) continue;
    pen.beginPath();
    pen.arc(x, y, width / 2, 0, FULL_CIRCLE);
    pen.fill();
  }
}

/** One pull of the lipstick: solid where it is pressed on, frayed at both ends, with fine gaps where it runs dry. */
export function smudge(pen: Pen, points: readonly P3[], colour: string, seed = 1): void {
  const line = curve(points, 8);
  if (line.length < 2) return;
  const pull: Pull = { line, ways: line.map((_, i) => wayAt(line, i)), far: distancesAlong(line) };
  const length = pull.far[line.length - 1];
  const widest = Math.max(...points.map(([, , width]) => width));
  /** The hairs have three looks that take turns. */
  const chance = (i: number): number => scramble(i * 12.9898 + (seed % 3) * 4.1 + points.length);

  stroke(pen, points, colour, 0.55, seed);
  for (let i = 0; i < 9; i++) {
    const off = (i / 8) * 2 - 1;
    const from = chance(i) * 3 - 1.5;
    const to = length + chance(i + 9) * 3 - 2.4 * Math.abs(off);
    hair(pen, pull, { off: off * 1.12, from, to, width: Math.max(0.5, widest * 0.2), colour });
  }
  if (widest <= 2.6) return;
  for (let i = 0; i < 4; i++) {
    const off = 0.86 - i * 0.42 + 0.2 * chance(i + 33);
    const from = length * (0.42 + 0.3 * chance(i + 21));
    const to = from + length * (0.12 + 0.2 * chance(i + 40));
    hair(pen, pull, { off, from, to, width: 0.32 + 0.3 * chance(i + 50), colour: SKIN });
  }
}

/** A closed shape in one colour. `smooth`: its corners are round. */
export function shape(
  pen: Pen,
  corners: readonly P2[],
  colour: string | CanvasGradient,
  smooth = true,
): void {
  const outline = smooth ? curve(corners, 8, true) : corners;
  pen.beginPath();
  outline.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.closePath();
  pen.fillStyle = colour;
  pen.fill();
}

// ---------------------------------------------------------------- the edges of a stroke
// Her face takes some twenty strokes and is drawn again whenever something in it moves. So this loop counts and does not
// unpack every place: that would take twice as long.

/** The outline goes there along the first edge and back along the second. They tremble, but not together. */
function edgesOf(line: Line, rough: number, seed: number): [there: P2[], back: P2[]] {
  const there: P2[] = [];
  const back: P2[] = [];
  for (let i = 0; i < line.length; i++) {
    const way = wayAt(line, i);
    const half = Math.max(THINNEST, line[i][2]) / 2;
    const tremble = rough * Math.min(1, half) * 0.5;
    const bend = i >> 2;
    there.push(aside(line[i], way, half + wobble(bend, seed) * tremble));
    back.push(aside(line[i], way, -(half + wobble(bend + 57, seed) * tremble)));
  }
  return [there, back];
}

/** Between -1 and 1. Change `seed` a few times a second and the line breathes. */
const wobble = (i: number, seed: number): number => scramble(i * 12.9898 + seed * 78.233) * 2 - 1;

// ---------------------------------------------------------------- the hairs of the lipstick
/** The middle line of a pull, the way it takes at every place, and how far every place is from the beginning. */
interface Pull {
  line: Line;
  ways: readonly P2[];
  far: readonly number[];
}

function distancesAlong(line: Line): number[] {
  const far = [0];
  for (let i = 1; i < line.length; i++) far.push(far[i - 1] + distance(line[i - 1], line[i]));
  return far;
}

interface Hair {
  /** Beside the middle line: 1 and -1 are the edges of the pull. */
  off: number;
  /** How far from the beginning of the pull it begins and ends. */
  from: number;
  to: number;
  width: number;
  colour: string;
}

/** One hair of the brush that runs along the pull. */
function hair(pen: Pen, { line, ways, far }: Pull, { off, from, to, width, colour }: Hair): void {
  pen.beginPath();
  const first = far.findIndex((distance) => distance >= from);
  if (first < 0 || far[first] > to) return;
  for (let i = first; i < line.length && far[i] <= to; i++) {
    const [x, y] = aside(line[i], ways[i], (line[i][2] / 2) * off);
    if (i > first) pen.lineTo(x, y);
    else pen.moveTo(x, y);
  }
  pen.strokeStyle = colour;
  pen.lineWidth = width;
  pen.lineCap = 'round';
  pen.lineJoin = 'round';
  pen.stroke();
}
