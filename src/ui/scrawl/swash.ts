/** One loaded brush, pulled from left to right until it runs dry. */
import { dice, drift, wob } from '../../art/chance.ts';
import { curve, type P2, type P3 } from '../../art/places.ts';
import { INK } from './colours.ts';
import { line } from './lines.ts';
import { poly } from './outlines.ts';
import { at, group } from './svg.ts';

interface Swash {
  seed?: number;
  fill?: string;
  /** The colour of a second, thinner stroke that peeks out below. */
  edge?: string;
  /** How many hairs split off at the end. */
  dry?: number;
  /** How far back the brush runs dry, 1 = a lot. Behind words: less. */
  run?: number;
  /** How long the hairs at the end are, 1 = normal. Where the next paper is near: less. */
  hair?: number;
}

/** What all parts of the stroke have to know. */
interface Pull {
  /** Height of the whole stroke. */
  h: number;
  seed: number;
  /** Where the brush was put down, and where it splits into hairs. */
  begin: number;
  end: number;
  /** The upper and the lower edge of the stroke at its end. */
  top: number;
  bottom: number;
  /** See Swash. */
  run: number;
  /** Length of the hairs in pixels. */
  hair: number;
}

export function swash(w: number, h: number, order: Swash = {}): string {
  const { seed = 1, fill = INK, edge, dry = 11, run = 1 } = order;
  const hair = h * (order.hair ?? 1);
  const [begin, end] = [h * 0.12, w - hair * 0.42];
  const [upper, lower] = longEdges(w, h, begin, end, seed);
  const [top, bottom] = [upper[upper.length - 1][1], lower[lower.length - 1][1]];
  const pull: Pull = { h, seed, begin, end, top, bottom, run, hair };
  const body = poly([
    ...curve(upper, 4),
    ...splitEnd(pull, dry),
    ...curve(lower.reverse(), 4),
    ...bluntBegin(pull),
  ]);
  return [
    edge && group(at(body, edge), h * 0.045, h * 0.075),
    at(body + dryGaps(pull), fill, 'fill-rule="evenodd"'),
    looseHairs(pull, fill),
  ].join('');
}

/** So far down at the end of the stroke: 0 is its upper edge and 1 its lower one. */
const down = ({ top, bottom }: Pull, t: number): number => top + (bottom - top) * t;

/** Both edges from left to right. They run side by side, a little arched, because it is one brush. */
function longEdges(w: number, h: number, begin: number, end: number, seed: number): [P2[], P2[]] {
  const margin = h * 0.09;
  const steps = Math.max(8, Math.round(w / 46));
  const arch = dice(3, seed) > 0.5 ? 1 : -0.7;
  const upper: P2[] = [];
  const lower: P2[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = begin + (end - begin) * t;
    const lift = Math.sin(t * Math.PI) * h * 0.05 * arch;
    const pressedOn = t < 0.05 ? h * 0.07 : 0;
    upper.push([x, margin - lift + drift(t * 5, seed) * h * 0.05 + pressedOn]);
    lower.push([x, h - margin - lift + drift(t * 5, seed + 5) * h * 0.055 - t * h * 0.03]);
  }
  return [upper, lower];
}

/** The right end from top to bottom: hairs of different length, and between two of them the brush is dry far back. */
function splitEnd(pull: Pull, hairs: number): P2[] {
  const { h, seed, end, run, hair } = pull;
  const gap = (pull.bottom - pull.top) / hairs;
  const places: P2[] = [];
  for (let i = 0; i <= hairs; i++) {
    const t = i / hairs;
    const y = down(pull, t);
    const inTheMiddle = Math.sin(Math.PI * (0.12 + 0.76 * t)) ** 0.5;
    const length = hair * (0.1 + 0.32 * dice(i, seed + 11) * inTheMiddle);
    places.push([end + length, y - gap * 0.16], [end + length * 0.94, y + gap * 0.12]);
    if (i < hairs) places.push([end - h * (0.02 + 0.34 * run * dice(i, seed + 13)), y + gap * 0.5]);
  }
  return places;
}

/** The left end from bottom to top, where the brush was put down: nearly straight. */
function bluntBegin(pull: Pull): P2[] {
  const { h, seed, begin } = pull;
  const places = [
    [begin - h * 0.05, down(pull, 0.9)],
    [begin - h * 0.11, down(pull, 0.7)],
    [begin - h * 0.05, down(pull, 0.52)],
    [begin - h * 0.12, down(pull, 0.34)],
    [begin - h * 0.04, down(pull, 0.12)],
  ];
  return places.map(([x, y], i) => [x + wob(i, seed + 17) * h * 0.03, y]);
}

/** Long gaps in the ink where the brush runs dry. */
function dryGaps(pull: Pull): string {
  const { h, seed, end, run } = pull;
  let gaps = '';
  for (let i = 0; i < 7; i++) {
    const y = down(pull, 0.12 + 0.76 * dice(i, seed + 21));
    const length = h * (0.5 + 1.3 * dice(i, seed + 23)) * run;
    const x = end - length - h * 0.25 * run * dice(i, seed + 25);
    const half = h * (0.008 + 0.016 * dice(i, seed + 27));
    gaps += poly([
      [x, y],
      [x + length * 0.4, y - half],
      [x + length, y - half * 0.6],
      [x + length * 1.05, y + half],
      [x + length * 0.5, y + half * 1.3],
    ]);
  }
  return gaps;
}

/** A few hairs that touch the paper beyond the end. */
function looseHairs(pull: Pull, colour: string): string {
  const { seed, end, hair } = pull;
  let hairs = '';
  for (let i = 0; i < 6; i++) {
    const y = down(pull, dice(i, seed + 31));
    const x = end + hair * (0.14 + 0.3 * dice(i, seed + 33));
    const length = hair * (0.1 + 0.26 * dice(i, seed + 35));
    const stroke: P3[] = [
      [x, y, 2.6 * dice(i, seed) + 1],
      [x + length, y + wob(i, seed) * 4, 0.6],
    ];
    hairs += line(stroke, colour, seed + i);
  }
  return hairs;
}
