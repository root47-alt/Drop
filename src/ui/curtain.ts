/** A blackout curtain, drawn aside, 1000 x 1080. The menu of the title and the strings of the start page hang on it. */
import { curve, type P2, type P3 } from '../art/brush.ts';
import { INK, PINK, at, clip, line, poly } from './scrawl.ts';
import './curtain.css';

/** Its right edge, from the rail down to the floor. */
const EDGE: readonly P2[] = [
  [862, -30],
  [846, 120],
  [812, 280],
  [796, 420],
  [806, 560],
  [838, 700],
  [856, 850],
  [848, 980],
  [872, 1120],
];

/** Long strokes that fall from the rail. A few of them catch the light of the room. */
interface Fold {
  from: number;
  to: number;
  width: number;
  colour: string;
  seed: number;
  /** Where it begins. Most of them come from the rail. */
  top?: number;
}
const FOLDS: readonly Fold[] = [
  { from: 760, to: 716, width: 30, colour: '#170c2c', seed: 2 },
  { from: 700, to: 640, width: 13, colour: '#1f1138', seed: 4, top: 420 },
  { from: 610, to: 560, width: 34, colour: '#140b26', seed: 5 },
  { from: 470, to: 452, width: 14, colour: '#1c1034', seed: 6, top: 520 },
  { from: 380, to: 330, width: 38, colour: '#130a24', seed: 7 },
  { from: 250, to: 214, width: 12, colour: '#1c1034', seed: 8, top: 460 },
  { from: 150, to: 96, width: 34, colour: '#130a24', seed: 9 },
  { from: 40, to: 10, width: 20, colour: '#1a0f30', seed: 3, top: 300 },
];

export function curtain(): string {
  const layers = at(cloth(-9), '#4b1a4f') + at(cloth(-20), '#170c2c') + at(cloth(-58), '#0a0613');
  const folds = FOLDS.map((fold) => clip(cloth(-14), foldLine(fold))).join('');
  return at(cloth(0), INK) + clip(cloth(0), layers) + folds + hem();
}

/** Everything left of the edge, which may be moved to the left. */
function cloth(shift: number): string {
  const edge = EDGE.map(([x, y]) => [x + shift, y] as P2);
  return poly([[-40, -30], ...curve(edge, 8), [-40, 1120]]);
}

function foldLine({ from, to, width, colour, seed, top = -30 }: Fold): string {
  const points = Array.from({ length: 7 }, (_, i) => {
    const part = i / 6;
    const x = from + (to - from) * part + Math.sin(part * 5.4 + seed) * 13;
    const swelling = 0.25 + 0.9 * Math.sin(Math.PI * (0.08 + 0.84 * part));
    return [x, top + (1120 - top) * part, width * swelling] as P3;
  });
  return line(points, colour, seed, 0.5);
}

/** The pink light of the room on its edge. */
function hem(): string {
  const widths = [2, 5, 9, 6, 3, 8, 10, 5, 2];
  const along = (points: readonly P2[], dx: number, dy: number, thick: readonly number[]): P3[] =>
    points.map(([x, y], i) => [x + dx, y + dy, thick[i]] as P3);
  return (
    line(along(EDGE, 0, 0, widths), PINK, 3, 0.6) +
    line(along(EDGE.slice(1, 5), -34, 20, [0, 4, 3, 0]), '#7a2a6a', 5, 0.5) +
    line(along(EDGE.slice(4, 8), -40, 30, [0, 5, 4, 0]), '#7a2a6a', 6, 0.5)
  );
}
