/** The paper tags on her cards: which part points at it, and how many lies and truths that part has left. */
import { INK, shape, stroke, type P2, type P3 } from '../art/brush.ts';
import { drawIcon } from '../art/icons.ts';
import type { Gfx, Tex } from '../engine/gfx.ts';
import type { Part, Slips } from '../rules/model.ts';

const W = 156;
const H = 188;
/** More marks than this do not fit into one row. */
const MARKS_IN_A_ROW = 4;

export const LIE_RED = '#d9155a';
export const TRUTH_GREEN = '#1d7a4a';
const PAPER = '#fff3dc';

export type Verdict = 'lie' | 'truth';

export class TagPictures {
  private readonly made = new Map<string, Tex>();

  constructor(private readonly gfx: Gfx) {}

  /** The tag while nobody knows whether it is true. */
  open(part: Part, slips: Slips): Tex {
    return this.once(`${part} ${slips.lies} ${slips.truths}`, () => this.openPicture(part, slips));
  }

  /** The tag once the card has been turned. */
  judged(part: Part, slips: Slips, verdict: Verdict): Tex {
    return this.once(`${part} ${slips.lies} ${slips.truths} ${verdict}`, () =>
      this.judgedPicture(part, slips, verdict),
    );
  }

  /** The same tags as pictures for the page, for whatever is not painted on the stage. */
  openPicture(part: Part, slips: Slips): HTMLCanvasElement {
    return paintTag(part, slips, null);
  }

  judgedPicture(part: Part, slips: Slips, verdict: Verdict): HTMLCanvasElement {
    return paintTag(part, slips, verdict);
  }

  private once(key: string, paint: () => HTMLCanvasElement): Tex {
    const known = this.made.get(key);
    if (known) return known;
    const tex = this.gfx.tex(paint(), true);
    this.made.set(key, tex);
    return tex;
  }
}

function paintTag(part: Part, { lies, truths }: Slips, verdict: Verdict | null): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const outline: P2[] = [
    [10, 14],
    [W - 12, 8],
    [W - 8, H - 14],
    [14, H - 8],
  ];
  shape(ctx, outline, verdict === 'lie' ? '#ffc4d6' : verdict === 'truth' ? '#cdeed6' : PAPER, false);
  ctx.save();
  ctx.translate(25, 14);
  ctx.scale(1.06, 1.06);
  drawIcon(ctx, part);
  ctx.restore();
  if (verdict) drawVerdict(ctx, verdict);
  else drawMarks(ctx, lies, truths);
  stroke(
    ctx,
    [...outline, outline[0]].map(([x, y]): P3 => [x, y, 7]),
    INK,
    0.5,
    3,
  );
  return canvas;
}

/** Red crosses for the lies, green ticks for the truths. */
function drawMarks(ctx: CanvasRenderingContext2D, lies: number, truths: number): void {
  const marks = [...Array<Verdict>(lies).fill('lie'), ...Array<Verdict>(truths).fill('truth')];
  const rows = Math.ceil(marks.length / MARKS_IN_A_ROW);
  const size = rows > 1 ? 24 : 32;
  marks.forEach((mark, i) => {
    const row = Math.floor(i / MARKS_IN_A_ROW);
    const inRow = Math.min(MARKS_IN_A_ROW, marks.length - row * MARKS_IN_A_ROW);
    const x = W / 2 + ((i % MARKS_IN_A_ROW) - (inRow - 1) / 2) * (size + 3);
    const y = (rows > 1 ? 136 : 148) + row * (size + 1);
    drawMark(ctx, mark, x, y, size);
  });
}

function drawVerdict(ctx: CanvasRenderingContext2D, verdict: Verdict): void {
  drawMark(ctx, verdict, W / 2, 142, 58);
}

export function drawMark(
  ctx: CanvasRenderingContext2D,
  mark: Verdict,
  x: number,
  y: number,
  size: number,
): void {
  const k = size / 2;
  const w = size * 0.24;
  if (mark === 'lie') {
    stroke(
      ctx,
      [
        [x - k * 0.8, y - k * 0.8, w],
        [x + k * 0.8, y + k * 0.8, w],
      ],
      LIE_RED,
      0.4,
      2,
    );
    stroke(
      ctx,
      [
        [x + k * 0.8, y - k * 0.9, w],
        [x - k * 0.75, y + k * 0.8, w],
      ],
      LIE_RED,
      0.4,
      5,
    );
  } else {
    stroke(
      ctx,
      [
        [x - k * 0.85, y, w * 0.8],
        [x - k * 0.25, y + k * 0.7, w],
        [x + k * 0.9, y - k * 0.85, w * 0.7],
      ],
      TRUTH_GREEN,
      0.4,
      3,
    );
  }
}
