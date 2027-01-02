/** A piece of paper that somebody has cut, torn and used before. */
import { dice, drift, wob } from '../../art/chance.ts';
import { ahead, along, aside, distance, wayTo, type P2, type P3 } from '../../art/places.ts';
import { CREAM, INK } from './colours.ts';
import { eatCorner, mothHole, type Border } from './eaten.ts';
import { line, ring, spot } from './lines.ts';
import { poly } from './outlines.ts';
import { at, clip, moved } from './svg.ts';

export interface Sheet {
  seed?: number;
  fill?: string;
  /** The colour of the outline and of the shadow. */
  ink?: string;
  /** Sides that were torn instead of cut: any of t r b l. */
  torn?: string;
  /** Distance of the ruled lines. */
  ruled?: number;
  /** Holes of a ring binder on this side. */
  holes?: 'l' | 't';
  /** Thickness of the outline. */
  line?: number;
  /** How far the solid shadow falls. */
  drop?: number;
  /** How crooked the sides are. */
  bow?: number;
  /** A corner that somebody has eaten. She denies it. */
  eaten?: Corner;
  /** Holes that somebody has eaten into the middle of the page. */
  bites?: readonly [x: number, y: number, size: number][];
}

/** Clockwise. Every side runs from the corner with its number to the next one. */
const SIDES = ['t', 'r', 'b', 'l'];
const CORNERS = ['tl', 'tr', 'br', 'bl'] as const;
type Corner = (typeof CORNERS)[number];

/** A sheet with its size, on which everything is decided that was left open. */
interface Page extends Sheet {
  w: number;
  h: number;
  seed: number;
  ink: string;
  torn: string;
  line: number;
  drop: number;
  bow: number;
}

/** The paper is so much smaller than its box, on every side: it is crooked, and its shadow needs room. */
export const PAPER_MARGIN = 16;
/** The colour of ruled lines and of what lies in the shade of a hole. */
const LILAC = '#b9add6';
/** The inside of the paper. It shows where it is torn. */
const FIBRE = '#d8ccd9';

/** The drawing fills a box of w x h. */
export function paper(w: number, h: number, sheet: Sheet = {}): string {
  const { seed = 1, fill = CREAM, ink = INK, torn = '', line: thick = 5, drop = 9, bow = 1 } = sheet;
  const page: Page = { ...sheet, w, h, seed, ink, torn, line: thick, drop, bow };
  const { sides, teeth } = borderOf(page);
  const outline = outlineOf({ sides, teeth });
  const lines = ruledLines(page);
  return [
    at(outline, ink, moved(drop * 0.72, drop)),
    hatching(page),
    torn && at(outline, FIBRE, moved(2.5, 3.5)),
    at(outline, fill),
    lines && clip(outline, lines),
    binderHoles(page),
    ...sides.map((side, nth) => inkedSide(side, nth, page)),
    teeth && line(teeth.marks, ink, seed + 5, 0.5),
    ...(page.bites ?? []).map(([x, y, size], i) => mothHole(x, y, size, seed + i * 7)),
  ].join('');
}

// ---------------------------------------------------------------- the border
function borderOf(page: Page): Border {
  const corners = cornersOf(page);
  const sides = corners.map((from, nth) => crookedSide(from, corners[(nth + 1) % 4], nth, page));
  return page.eaten ? eatCorner(sides, CORNERS.indexOf(page.eaten), page) : { sides };
}

function cornersOf({ w, h, seed, bow }: Page): P2[] {
  const [right, bottom] = [w - PAPER_MARGIN, h - PAPER_MARGIN];
  const corners = [
    [PAPER_MARGIN, PAPER_MARGIN],
    [right, PAPER_MARGIN],
    [right, bottom],
    [PAPER_MARGIN, bottom],
  ];
  return corners.map(([x, y], i) => [x + wob(i * 2 + 1, seed) * 5 * bow, y + wob(i * 2 + 2, seed) * 5 * bow]);
}

/** Nobody cuts a straight line. A torn side has more places, because it is rougher. */
function crookedSide(from: P2, to: P2, nth: number, { seed, torn, bow }: Page): P2[] {
  const isTorn = torn.includes(SIDES[nth]);
  const length = distance(from, to);
  const way = wayTo(from, to);
  const steps = Math.max(3, Math.round(length / (isTorn ? 11 : 34)));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const far = t * length;
    const bend = (drift(far / 210, seed + nth * 7) * 4.2 + drift(far / 46, seed + nth * 7 + 3) * 1.5) * bow;
    const tear = isTorn ? roughness(far, i, seed + nth) * farFromCorner(t) - 3 : 0;
    return aside(along(from, to, t), way, -(bend + tear));
  });
}

const roughness = (far: number, i: number, seed: number): number =>
  drift(far / 74, seed + 40) * 8 + drift(far / 21, seed + 50) * 4.5 + wob(i, seed + 60) * 2.2;

/** 1 along the side, 0 in its corners: there it has to meet the next one. */
const farFromCorner = (t: number): number => Math.min(1, Math.min(t, 1 - t) * 8);

/** Once round. Every piece ends where the next one begins, so its last place is left out. */
function outlineOf({ sides, teeth }: Border): string {
  const places = sides.flatMap((side, nth): (readonly number[])[] => [
    ...side.slice(0, -1),
    ...(teeth?.after === nth ? teeth.marks.slice(0, -1) : []),
  ]);
  return poly(places);
}

/** Every side is its own stroke and shoots a little past the corner, the way a hand draws a box. */
function inkedSide(side: readonly P2[], nth: number, page: Page): string {
  const isTorn = page.torn.includes(SIDES[nth]);
  const last = side.length - 1;
  const seed = page.seed + nth;
  /** The right and the lower side are heavier: the light comes from the top left. */
  const width = page.line * (nth === 1 || nth === 2 ? 1.3 : 0.85);
  const places = isTorn ? side.filter((_, i) => i % 2 === 0 || i === last) : side;
  const stroke = places.map(([x, y], i): P3 => {
    const swell = Math.sin(Math.PI * (i / (places.length - 1)));
    const pressure = isTorn ? 0.45 + 0.35 * dice(i, seed) : 0.62 + 0.42 * swell + 0.22 * wob(i, seed + 20);
    return [x, y, width * pressure];
  });
  if (isTorn) return line(stroke, page.ink, seed, 0.5);
  const way = wayTo(side[0], side[last]);
  const past = (chance: number): number => 3 + 7 * dice(nth, page.seed + chance);
  if (page.eaten !== CORNERS[nth]) stroke.unshift([...ahead(side[0], way, -past(9)), 1.2]);
  if (page.eaten !== CORNERS[(nth + 1) % 4]) stroke.push([...ahead(side[last], way, past(8)), 1]);
  return line(stroke, page.ink, seed, 0.5);
}

// ---------------------------------------------------------------- what is on it and below it
/** Strokes below the lower side, a little drunk: they fringe the shadow. */
function hatching({ w, h, seed, ink, drop }: Page): string {
  const left = w * 0.32;
  const top = h - PAPER_MARGIN - 3;
  const height = drop + 9;
  const lean = (y: number): number => 0.9 * (top + height - y);
  let strokes = '';
  for (let i = 0, x = 0; x < w * 0.5; i++, x += 17 * (0.8 + 0.4 * dice(i, seed))) {
    const from = top + dice(i, seed + 2) * height * 0.18;
    const to = top + height * (0.72 + 0.28 * dice(i, seed + 4));
    const half = (from + to) / 2;
    const stroke: P3[] = [
      [left + x + lean(from), from, 0.6],
      [left + x + lean(half) + wob(i, seed) * 2, half, 3.4],
      [left + x + lean(to), to, 0.5],
    ];
    strokes += line(stroke, ink, seed + i);
  }
  return strokes;
}

function ruledLines({ w, h, seed, ruled }: Page): string {
  if (!ruled) return '';
  const [left, right] = [PAPER_MARGIN + 12, w - PAPER_MARGIN - 12];
  let lines = '';
  for (let i = 0, y = PAPER_MARGIN + ruled * 1.5; y < h - PAPER_MARGIN - 14; i++, y += ruled) {
    const stroke: P3[] = [
      [left, y + wob(i, seed) * 2, 1.6],
      [w * 0.5, y + wob(i, seed + 1) * 3, 2.4],
      [right, y + wob(i, seed + 2) * 2, 1.4],
    ];
    lines += line(stroke, LILAC, seed + i, 0.3);
  }
  return lines;
}

/** Holes of a ring binder. Where she has eaten the corner there is no paper for a hole. */
function binderHoles({ w, h, seed, ink, holes, eaten }: Page): string {
  if (!holes) return '';
  const length = holes === 'l' ? h : w;
  const amount = Math.max(2, Math.round(length / 150));
  let drawn = '';
  for (let i = 0; i < amount; i++) {
    const far = length * ((i + 0.5) / amount) + wob(i, seed) * 4;
    const place: P2 = holes === 'l' ? [PAPER_MARGIN + 27, far] : [far, PAPER_MARGIN + 27];
    if (eaten && distance(cornerOfBox(eaten, w, h), place) < 190) continue;
    const [x, y] = place;
    drawn += spot(x, y, 11, ink, seed + i) + ring(x + 1, y + 1, 12.5, 2.4, LILAC, seed + i);
  }
  return drawn;
}

const cornerOfBox = (corner: Corner, w: number, h: number): P2 => [
  corner.includes('r') ? w : 0,
  corner.includes('b') ? h : 0,
];
