/** What a moth does to paper: an eaten corner, and holes. She denies it. */
import { dice, wob } from '../../art/chance.ts';
import { ahead, along, distance, middle, wayTo, type P2, type P3 } from '../../art/places.ts';
import { INK } from './colours.ts';
import { line } from './lines.ts';
import { poly } from './outlines.ts';
import { at } from './svg.ts';

/** The border of a page. */
export interface Border {
  /** Clockwise. Every side ends where the next one begins. */
  sides: P2[][];
  /** If she has eaten a corner: the line that her teeth have left, and the side after which it comes. */
  teeth?: { after: number; marks: P3[] };
}

interface Food {
  h: number;
  /** How thick the outline of the page is. */
  line: number;
  seed: number;
}

/** The corner is the one in which the side with the same number begins. */
export function eatCorner(whole: readonly P2[][], nth: number, page: Food): Border {
  const corner = whole[nth][0];
  const size = Math.min(150, page.h * 0.3) * (0.82 + 0.2 * dice(2, page.seed));
  const isLeft = (place: P2): boolean => distance(corner, place) > size;
  const before = (nth + 3) % 4;
  const sides = [...whole];
  sides[before] = whole[before].filter(isLeft);
  sides[nth] = whole[nth].filter(isLeft);
  const marks = teethMarks(sides[before][sides[before].length - 1], sides[nth][0], corner, page);
  // The ink of this side runs up to the first mark of the teeth.
  sides[before].push([marks[0][0], marks[0][1]]);
  return { sides, teeth: { after: before, marks } };
}

/** Four bites, each one a hollow with a sharp point left between it and the next. */
function teethMarks(from: P2, to: P2, corner: P2, { line: thick, seed }: Food): P3[] {
  const bites = 4;
  const half = middle(from, to);
  const points = Array.from({ length: bites + 1 }, (_, i): P2 => {
    const isPoint = i > 0 && i < bites;
    const towardsCorner = isPoint ? 0.2 + 0.12 * wob(i, seed + 3) : 0;
    const [x, y] = along(from, to, i / bites);
    return [x + (corner[0] - half[0]) * towardsCorner, y + (corner[1] - half[1]) * towardsCorner];
  });
  const marks: P3[] = [];
  for (let bite = 0; bite < bites; bite++) {
    const [left, right] = [points[bite], points[bite + 1]];
    const inwards = wayTo(corner, middle(left, right));
    const depth = distance(left, right) * (0.36 + 0.1 * dice(bite, seed));
    for (let i = bite ? 1 : 0; i <= 7; i++) {
      const swell = Math.sin(Math.PI * (i / 7));
      const place = ahead(along(left, right, i / 7), inwards, swell ** 0.7 * depth);
      marks.push([...place, thick * (0.35 + 0.75 * swell)]);
    }
  }
  return marks;
}

/** A hole that a moth has eaten: hollow after hollow, all the way round. */
export function mothHole(x: number, y: number, size: number, seed: number): string {
  const hollows = 3 + Math.round(dice(1, seed) * 2);
  const tilt = wob(3, seed);
  const long = 1 + 0.35 * dice(4, seed);
  /** Between two hollows stands a point: in this direction, and so far from the middle. */
  const angleOf = (nth: number): number =>
    ((nth + 0.34 * wob(nth % hollows, seed + 4)) / hollows) * FULL_CIRCLE + seed;
  const farOf = (nth: number): number => size * (0.5 + 0.62 * dice(nth % hollows, seed));
  const border: P3[] = [];
  for (let nth = 0; nth < hollows; nth++) {
    const turn = angleOf(nth + 1) - angleOf(nth);
    for (let i = 0; i < 7; i++) {
      const t = i / 7;
      const swell = Math.sin(Math.PI * t);
      const angle = angleOf(nth) + turn * t;
      const far =
        (farOf(nth) + (farOf(nth + 1) - farOf(nth)) * t) * (1 + (0.3 + (0.18 * turn) / 1.6) * swell ** 0.8);
      // The hole is longer than wide, and it lies askew.
      const [u, v] = [Math.cos(angle) * far * long, Math.sin(angle) * far * 0.86];
      border.push([
        x + u * Math.cos(tilt) - v * Math.sin(tilt),
        y + u * Math.sin(tilt) + v * Math.cos(tilt),
        1.6 + 0.1 * size * Math.max(0, -Math.sin(angle + 0.5)) + 1.6 * swell,
      ]);
    }
  }
  return at(poly(border), THROUGH_THE_HOLE) + line([...border, border[0]], INK, seed, 0.3);
}

const FULL_CIRCLE = 6.283;
const THROUGH_THE_HOLE = '#150b26';
