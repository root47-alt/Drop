/** What stands behind her words: brush strokes for her mouth, a torn piece of paper for her own hand. */
import type { P3 } from '../../art/brush.ts';
import { group, INK, line, paper, PINK, swash, uri } from '../../ui/scrawl.ts';

/** A row of text: where it begins, how wide and how high it is. */
export interface Row {
  x: number;
  y: number;
  w: number;
  h: number;
}
export type Side = 'left' | 'right';

export interface Speech {
  w: number;
  h: number;
  rows: readonly Row[];
  /** On which side of her head it stands. */
  side: Side;
  /** Her mouth, seen from the top left corner of the text. */
  mouth: [number, number];
  /** From here on the strokes would run over another paper. Also seen from the text. */
  end: number;
  /** Another number, another pull of the brush. */
  seed: number;
}

/** The drawing is this much larger than the text, on every side. */
export const MARGIN = 120;
/** The strokes lie a little over each other, so that no light comes through between two rows. */
const OVERLAP = 17;
/** How far a stroke begins before the first letter, and where it runs dry behind the last one. */
const LEAD_IN = 30;
export const RUN_OUT = { atMost: 74, atLeast: 24 };
/** So much of that is solid black, or the full stop would stand between the hairs of the brush. */
const SOLID = 10;
/** The hairs of a whole stroke, in parts of its height (scrawl.ts). */
const HAIRS = 0.42;

/** One fat pull of a dry brush for every row, away from her, and the way to her mouth. Pink light falls on the lower edge. */
export function brushed(speech: Speech): string {
  const { w, h, rows, side } = speech;
  const strokes = (colour: string): string =>
    tailOf(speech, colour) + rows.map((row, i) => strokeBehind(row, speech, i, colour)).join('');
  const light = group(strokes(PINK), MARGIN + (side === 'right' ? 6 : -6), MARGIN + 8);
  return uri(w + 2 * MARGIN, h + 2 * MARGIN, light + group(strokes(INK), MARGIN, MARGIN));
}

function strokeBehind({ x, y, w, h }: Row, { side, end, seed }: Speech, i: number, colour: string): string {
  const room = side === 'right' ? end - x - w : x - end;
  const runOut = Math.max(RUN_OUT.atLeast, Math.min(RUN_OUT.atMost, room));
  const length = w + LEAD_IN + runOut;
  const height = h + 2 * OVERLAP;
  // The brush runs dry only behind the last letter, or a full stop would stand in the dark.
  const run = (0.85 * runOut) / length;
  const hair = Math.min(1, (runOut - SOLID) / (HAIRS * height));
  const stroke = swash(length, height, { seed: seed + i, fill: colour, dry: 9, run, hair });
  if (side === 'right') return group(stroke, x - LEAD_IN, y - OVERLAP);
  return `<g transform="translate(${x + w + LEAD_IN} ${y - OVERLAP}) scale(-1 1)">${stroke}</g>`;
}

/** It flows out of the lower edge of the last stroke, as if both were one movement. */
function tailOf({ rows, side, mouth: [x, y] }: Speech, colour: string): string {
  const last = rows[rows.length - 1];
  const out = side === 'right' ? 1 : -1;
  const corner = side === 'right' ? last.x : last.x + last.w;
  const edge = last.y + last.h + OVERLAP * 0.6;
  const points: P3[] = [
    [corner + out * 90, edge - 26, 44],
    [corner + out * 14, edge - 22, 48],
    [corner - out * 34, edge - 9, 30],
    [(corner - out * 34 + x) / 2, (edge + y) / 2 + 2, 15],
    [x, y, 1],
  ];
  return line(points, colour, 4);
}

/** The height of her handwriting (voice.css): the ruled lines fit under it. */
const HAND = 48;

/** A corner torn out of her own notebook. It is pink, because white paper belongs to the game. */
export const torn = (w: number, h: number, seed: number, ruled = HAND): string =>
  uri(w, h, paper(w, h, { seed, fill: '#ffd3e2', torn: 'rbl', line: 4, drop: 8, bow: 1.6, ruled }));
