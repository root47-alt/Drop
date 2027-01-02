/** The little paper at a lamp: what it has collected so far, or how many pairs an egg timer wants. */
import { INK, shape, stroke, type P2, type P3 } from '../art/brush.ts';
import type { Gfx, Tex } from '../engine/gfx.ts';

/** Twice as large as on the stage. */
const HEIGHT = 84;
const LETTERS = `60px 'Londrina Solid'`;
const MARGIN = 20;
const PAPER = '#fff3dc';
/** The dark tones that volts and amps have on paper. */
const COLOURS: Record<string, string> = { V: '#a86f00', A: '#d9155a' };
/** More numbers than this are never seen in one evening: the oldest picture goes. */
const MOST_PICTURES = 40;

export class LampCounters {
  private readonly made = new Map<string, Tex>();

  constructor(private readonly gfx: Gfx) {}

  picture(text: string): Tex {
    const known = this.made.get(text);
    if (known) return known;
    if (this.made.size >= MOST_PICTURES) this.forgetTheOldest();
    const tex = this.gfx.tex(paintCounter(text), true);
    this.made.set(text, tex);
    return tex;
  }

  private forgetTheOldest(): void {
    const [[text, tex]] = this.made;
    this.gfx.free(tex);
    this.made.delete(text);
  }
}

function paintCounter(text: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const pen = canvas.getContext('2d')!;
  pen.font = LETTERS;
  const width = Math.ceil(pen.measureText(text).width) + 2 * MARGIN;
  canvas.width = width;
  canvas.height = HEIGHT;
  const corners: P2[] = [
    [5, 8],
    [width - 7, 5],
    [width - 5, HEIGHT - 9],
    [7, HEIGHT - 5],
  ];
  shape(pen, corners, PAPER, false);
  corners.forEach(([x, y], side) => {
    const [nextX, nextY] = corners[(side + 1) % corners.length];
    const line: P3[] = [
      [x, y, 5],
      [nextX, nextY, 6],
    ];
    stroke(pen, line, INK, 0.3, side + 2);
  });
  pen.font = LETTERS;
  pen.fillStyle = COLOURS[text.at(-1)!] ?? INK;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillText(text, width / 2, HEIGHT / 2 + 3);
  return canvas;
}
