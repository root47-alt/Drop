/** Small signs drawn in one go, each in a box of 100 x 100. */
import type { P3 } from '../../art/places.ts';
import { INK } from './colours.ts';
import { line, ring, spot } from './lines.ts';

export type Doodle =
  | 'moth'
  | 'bulb'
  | 'star'
  | 'moon'
  | 'heart'
  | 'spiral'
  | 'arrow'
  | 'toast'
  | 'lips'
  | 'eye'
  | 'bus'
  | 'cards'
  | 'cross'
  | 'tick';

export function doodle(kind: Doodle, colour = INK, width = 4, seed = 1): string {
  return DRAWINGS[kind]({
    stroke: (nth, ...points) => {
      const withPen = points.map(([x, y, pressure]): P3 => [x, y, pressure * width]);
      return line(withPen, colour, seed + nth, 0.5);
    },
    dot: (nth, x, y, radius) => spot(x, y, radius, colour, seed + nth),
    circle: (nth, x, y, radius, pressure) => ring(x, y, radius, width * pressure, colour, seed + nth),
  });
}

/** One colour and one width for a whole drawing. `nth` makes every stroke tremble in its own way. */
interface Pen {
  /** The third number of a point says how hard the pen is pressed there. */
  stroke(nth: number, ...points: P3[]): string;
  dot(nth: number, x: number, y: number, radius: number): string;
  circle(nth: number, x: number, y: number, radius: number, pressure: number): string;
}

// prettier-ignore
const DRAWINGS: Record<Doodle, (pen: Pen) => string> = {
  moth: ({ stroke, dot }) =>
    // the upper wings, the lower wings, the body, the antennae, a spot on both upper wings
    stroke(0, [50, 40, 0.9], [36, 22, 1], [12, 14, 1.1], [8, 34, 1.2], [22, 52, 1.1], [47, 54, 0.8]) +
    stroke(1, [52, 40, 0.9], [66, 22, 1], [90, 16, 1.1], [92, 36, 1.2], [78, 53, 1.1], [54, 54, 0.8]) +
    stroke(2, [46, 56, 0.8], [30, 58, 1], [22, 74, 1.1], [32, 92, 0.6]) +
    stroke(3, [54, 56, 0.8], [70, 58, 1], [80, 74, 1.1], [70, 92, 0.6]) +
    stroke(4, [50, 34, 1.4], [50, 52, 2.4], [51, 76, 0.8]) +
    stroke(5, [48, 34, 0.7], [42, 18, 0.7], [32, 6, 0.4]) +
    stroke(6, [52, 34, 0.7], [60, 18, 0.7], [70, 7, 0.4]) +
    dot(0, 26, 32, 5) +
    dot(1, 76, 33, 5),
  bulb: ({ stroke }) =>
    // the glass, three turns of the screw, the wire
    stroke(0, [38, 72, 1], [36, 60, 1], [22, 44, 1.1], [24, 22, 1.2], [44, 9, 1.2], [68, 14, 1.2], [78, 34, 1.2], [68, 56, 1.1], [62, 70, 1]) +
    stroke(1, [36, 74, 1], [62, 72, 1.2]) +
    stroke(2, [38, 82, 1], [62, 80, 1.2]) +
    stroke(3, [42, 90, 0.9], [58, 89, 1.1]) +
    stroke(4, [42, 60, 0.6], [38, 42, 0.7], [48, 50, 0.6], [56, 40, 0.7], [56, 60, 0.6]),
  star: ({ stroke }) =>
    stroke(0, [50, 8, 1], [60, 38, 1.2], [92, 42, 0.9], [66, 58, 1.2], [76, 90, 0.9], [50, 70, 1.2], [22, 88, 0.9], [34, 58, 1.2], [8, 40, 0.9], [40, 38, 1.2], [51, 7, 0.7]),
  moon: ({ stroke }) =>
    stroke(0, [64, 10, 0.6], [36, 18, 1.2], [18, 46, 1.5], [32, 78, 1.4], [66, 90, 0.7], [84, 82, 0.4], [54, 70, 1], [44, 44, 1.1], [64, 10, 0.5]),
  heart: ({ stroke }) =>
    stroke(0, [52, 88, 0.9], [18, 54, 1.2], [14, 28, 1.3], [32, 16, 1.2], [50, 34, 0.9], [66, 15, 1.2], [88, 28, 1.3], [82, 56, 1.2], [48, 90, 0.7]),
  spiral: ({ stroke }) => stroke(0, ...spiral()),
  arrow: ({ stroke }) =>
    stroke(0, [8, 60, 0.6], [34, 38, 1.1], [62, 44, 1.2], [90, 52, 0.9]) +
    stroke(1, [68, 28, 0.8], [91, 52, 1.2], [66, 74, 0.8]),
  toast: ({ stroke, dot }) =>
    // it has a face
    stroke(0, [24, 88, 1], [20, 48, 1.2], [10, 32, 1.1], [24, 14, 1.2], [50, 12, 1.1], [76, 14, 1.2], [90, 32, 1.1], [80, 48, 1.2], [78, 88, 1.1], [50, 90, 1], [22, 88, 0.8]) +
    dot(0, 40, 44, 4) +
    dot(1, 60, 44, 4) +
    stroke(2, [40, 60, 0.6], [50, 65, 0.9], [61, 59, 0.6]),
  lips: ({ stroke }) =>
    stroke(0, [6, 48, 0.6], [30, 30, 1.2], [50, 40, 0.9], [70, 30, 1.2], [94, 46, 0.6]) +
    stroke(1, [6, 49, 0.6], [30, 68, 1.3], [54, 74, 1.4], [76, 64, 1.2], [94, 46, 0.6]) +
    stroke(2, [12, 49, 0.6], [50, 53, 1.1], [88, 47, 0.6]),
  eye: ({ stroke, circle, dot }) =>
    stroke(0, [6, 54, 0.6], [28, 30, 1.6], [54, 24, 1.9], [80, 34, 1.5], [96, 54, 0.6]) +
    stroke(1, [14, 58, 0.5], [36, 76, 0.8], [66, 76, 0.8], [88, 58, 0.5]) +
    circle(0, 52, 51, 18, 1.2) +
    dot(0, 52, 51, 6),
  bus: ({ stroke, circle }) =>
    // the box, a line below the windows, two window posts, the wheels
    stroke(0, [8, 72, 1], [8, 26, 1.2], [20, 18, 1.1], [84, 18, 1.2], [92, 30, 1.1], [92, 72, 1.2], [8, 73, 1.1]) +
    stroke(1, [10, 48, 0.8], [91, 47, 0.9]) +
    stroke(2, [36, 20, 0.7], [36, 47, 0.7]) +
    stroke(3, [62, 19, 0.7], [63, 47, 0.7]) +
    circle(0, 28, 76, 10, 1) +
    circle(1, 72, 76, 10, 1),
  cards: ({ stroke, dot }) =>
    stroke(0, [18, 26, 1], [46, 14, 1.1], [64, 70, 1.2], [36, 82, 1.1], [17, 26, 0.9]) +
    stroke(1, [52, 22, 0.9], [82, 28, 1.1], [74, 86, 1.2], [58, 83, 0.9]) +
    dot(0, 41, 48, 7),
  cross: ({ stroke }) =>
    stroke(0, [14, 14, 0.8], [48, 52, 1.8], [88, 86, 0.9]) +
    stroke(1, [86, 12, 0.8], [50, 50, 1.9], [12, 88, 0.8]),
  tick: ({ stroke }) => stroke(0, [10, 54, 0.9], [36, 84, 2], [58, 44, 1.6], [92, 10, 0.7]),
};

function spiral(): P3[] {
  return Array.from({ length: 23 }, (_, i): P3 => {
    const t = i / 22;
    const angle = t * 15;
    return [50 + Math.cos(angle) * 42 * t, 50 + Math.sin(angle) * 40 * t, 0.5 + 0.9 * Math.sin(t * 3)];
  });
}
