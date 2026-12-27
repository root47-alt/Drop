/**
 * The paper tags on her cards: which part points at it, and how many lies and truths that part has left.
 * The lies stand in one row and the truths below them, so that one sees at once which row is longer.
 * If only one of the two is left, the tag says it loudly. Two tags on one card are held by a paper clip:
 * either both of them lie or none.
 */
import { INK, shape, stroke, type P2, type P3 } from '../art/brush.ts';
import { drawIcon } from '../art/icons.ts';
import type { Gfx, Tex } from '../engine/gfx.ts';
import type { Part, Slips } from '../rules/model.ts';
import { LIE_PINK, paintMark, type SlipMark } from './slipmarks.ts';

const W = 140;
const H = 200;
const OUTLINE: readonly P2[] = [
  [8, 10],
  [W - 9, 6],
  [W - 6, H - 10],
  [10, H - 6],
];
/** The icon of the part, painted in a square of 100. */
const ICON = 0.88;
/** From here downwards a judged tag shows its verdict. */
const VERDICT_TOP = 98;

const PAPER = '#fff3dc';
const CAUGHT = '#ffb7d2';

/** What a tag turned out to be. */
export type Verdict = SlipMark;

/** This part has no truths left, so it must be a lie. */
export const mustLie = ({ lies, truths }: Slips): boolean => truths === 0 && lies > 0;
/** This part has no lies left, so it must be the truth. */
export const mustBeTrue = ({ lies, truths }: Slips): boolean => lies === 0 && truths > 0;

export class TagPictures {
  private readonly made = new Map<string, Tex>();

  constructor(private readonly gfx: Gfx) {}

  /** The tag while nobody knows whether it is true. */
  open(part: Part, slips: Slips): Tex {
    return this.once(`${part} ${slips.lies} ${slips.truths}`, () => this.openPicture(part, slips));
  }

  /** The tag once the card has been turned. */
  judged(part: Part, verdict: Verdict): Tex {
    return this.once(`${part} ${verdict}`, () => this.judgedPicture(part, verdict));
  }

  /** The paper clip between two tags on the same card. */
  get clip(): Tex {
    return this.once('clip', paintClip);
  }

  /** The same tags as pictures for the page, for whatever is not painted on the stage. */
  openPicture(part: Part, slips: Slips): HTMLCanvasElement {
    return paintTag(part, PAPER, (ctx) => {
      if (mustLie(slips)) paintForSure(ctx, 'lie');
      else if (mustBeTrue(slips)) paintForSure(ctx, 'truth');
      else paintRows(ctx, slips);
    });
  }

  judgedPicture(part: Part, verdict: Verdict): HTMLCanvasElement {
    const isTrue = verdict === 'truth';
    return paintTag(part, isTrue ? PAPER : CAUGHT, (ctx) => {
      if (isTrue) {
        ctx.fillStyle = INK;
        ctx.fillRect(0, VERDICT_TOP, W, H);
      }
      paintMark(ctx, verdict, W / 2, isTrue ? 150 : 146, 74, isTrue);
    });
  }

  private once(key: string, paint: () => HTMLCanvasElement): Tex {
    const known = this.made.get(key);
    if (known) return known;
    const tex = this.gfx.tex(paint(), true);
    this.made.set(key, tex);
    return tex;
  }
}

function paintTag(
  part: Part,
  paper: string,
  paintBelow: (ctx: CanvasRenderingContext2D) => void,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  shape(ctx, OUTLINE, paper, false);
  ctx.clip();
  paintBelow(ctx);
  ctx.translate(W / 2 - 50 * ICON, 6);
  ctx.scale(ICON, ICON);
  drawIcon(ctx, part);
  ctx.restore();
  paintEdges(ctx);
  return canvas;
}

/** Every side is a line of its own, so that the corners stay sharp. */
function paintEdges(ctx: CanvasRenderingContext2D): void {
  OUTLINE.forEach(([x, y], side) => {
    const [nextX, nextY] = OUTLINE[(side + 1) % OUTLINE.length];
    const line: P3[] = [
      [x, y, 6],
      [(x + nextX) / 2, (y + nextY) / 2, 7.5],
      [nextX, nextY, 6],
    ];
    stroke(ctx, line, INK, 0.4, side + 3);
  });
}

// ------------------------------------------------------------------ what is left

const LARGEST_MARK = 45;
const MOST_MARKS = 4;
const ROWS = { left: 16, width: W - 30, lies: 114, truths: 162 };

function paintRows(ctx: CanvasRenderingContext2D, { lies, truths }: Slips): void {
  const size = Math.min(LARGEST_MARK, ROWS.width / Math.min(MOST_MARKS, Math.max(lies, truths)) - 1);
  paintRow(ctx, 'lie', lies, ROWS.lies, size);
  paintRow(ctx, 'truth', truths, ROWS.truths, size);
}

/** So many signs from left to right. If they are too many to count at a glance, one sign and a number. */
function paintRow(
  ctx: CanvasRenderingContext2D,
  mark: SlipMark,
  count: number,
  y: number,
  size: number,
): void {
  if (count > MOST_MARKS) {
    paintMark(ctx, mark, ROWS.left + LARGEST_MARK / 2, y, LARGEST_MARK);
    ctx.fillStyle = mark === 'lie' ? LIE_PINK : INK;
    ctx.font = `46px 'Londrina Solid'`;
    ctx.textBaseline = 'middle';
    ctx.fillText(String(count), ROWS.left + LARGEST_MARK + 12, y + 2);
    return;
  }
  for (let nth = 0; nth < count; nth++) paintMark(ctx, mark, ROWS.left + size * (nth + 0.5) + nth, y, size);
}

/** One large sign with two lines under it, as if somebody had pressed the pencil hard. */
function paintForSure(ctx: CanvasRenderingContext2D, mark: SlipMark): void {
  paintMark(ctx, mark, W / 2, 128, mark === 'lie' ? 70 : 56);
  const colour = mark === 'lie' ? LIE_PINK : INK;
  for (const [y, width] of [
    [172, 8],
    [182, 5],
  ]) {
    const line: P3[] = [
      [W / 2 - 36, y + 2, width],
      [W / 2 + 38, y - 3, width * 0.6],
    ];
    stroke(ctx, line, colour, 0.4, y);
  }
}

// ------------------------------------------------------------------ the clip

/** Bent wire: three long strokes and three bows, with a thin light on it. The page after a run uses it for a photo. */
export function paintClip(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 60;
  canvas.height = 132;
  const ctx = canvas.getContext('2d')!;
  const wire = new Path2D(
    'M20 40 V96 A11 11 0 0 0 42 96 V28 A14 14 0 0 0 14 28 V104 A17 17 0 0 0 48 104 V46',
  );
  ctx.lineCap = 'round';
  for (const [width, colour] of [
    [13, INK],
    [6, '#ff5c9f'],
    [2, '#ffd0e2'],
  ] as const) {
    ctx.lineWidth = width;
    ctx.strokeStyle = colour;
    ctx.stroke(wire);
  }
  return canvas;
}
