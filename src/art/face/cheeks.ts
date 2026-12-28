/** Her cheeks: always a few fine pen lines under the eyes, long and dense when she blushes, and a scribble across them when she is caught. */
import { shape, stroke, type P2, type P3 } from '../brush.ts';
import type { FaceLook } from './look.ts';

type Pen = CanvasRenderingContext2D;

const RED_INK = '#fb4a7e';
const BLUSH = '#ff7fa6';

/** Where the lines begin, and how steeply they go on from there: the head is tilted a little. */
interface Cheek {
  x: number;
  y: number;
  slope: number;
}
const CHEEKS: Cheek[] = [
  { x: 470, y: 421, slope: 0.02 },
  { x: 623, y: 412, slope: -0.03 },
];
/** Measured from there. */
// prettier-ignore
const BLUSH_OUTLINE: P2[] = [[-6, 3], [8, -5], [25, -6], [38, -3], [35, 6], [19, 13], [1, 12]];
const LINES = 9;

/** The scribble is a painting (art/lumi/blush.webp). It is loaded together with the rest of her. */
export const scribble: { sheet: CanvasImageSource | null } = { sheet: null };
/** So many pixels of the painting are one unit of the master drawing. */
const PIXELS = 6;
/** Where each half starts on the painting, its size there, and its corner on her face. */
const SCRIBBLES = [
  { from: 0, width: 388, height: 305, x: 466.8, y: 402.8 },
  { from: 392, width: 402, height: 291, x: 596, y: 400.5 },
];

export function drawCheeks(pen: Pen, { blush, glow, seed }: FaceLook): void {
  const red = Math.min(1, blush);
  // In the dark only her eyes shine.
  const light = 1 - Math.min(1, glow * 1.6);
  if (light < 0.03) return;
  pen.save();
  for (const cheek of CHEEKS) {
    if (red > 0.05) drawBlush(pen, cheek, 0.3 * red * light);
    drawLines(pen, cheek, red, light, seed);
  }
  if (scribble.sheet && red > 0.75) {
    drawScribbles(pen, scribble.sheet, Math.min(1, (red - 0.75) * 4.4) * light, seed);
  }
  pen.restore();
}

function drawBlush(pen: Pen, { x, y }: Cheek, alpha: number): void {
  const outline = BLUSH_OUTLINE.map(([right, down]): P2 => [x + right, y + down]);
  pen.globalAlpha = alpha;
  shape(pen, outline, BLUSH);
}

function drawLines(pen: Pen, { x, y, slope }: Cheek, red: number, light: number, seed: number): void {
  for (let i = 0; i < LINES; i++) {
    const isAlwaysThere = i >= 1 && i <= 6;
    const alpha = (isAlwaysThere ? 0.72 + 0.28 * red : red) * light;
    if (alpha < 0.05) continue;
    const middle = x + i * 4.1 + Math.sin(i * 2.7 + x) * 0.9;
    const top = y - 4 + i * 4 * slope + Math.sin(i * 3.1) * 1.4;
    const length = (10 + 3.4 * Math.sin(i * 1.9 + x)) * (0.8 + 0.42 * red);
    const line: P3[] = [
      [middle + 3.4, top, 0.25],
      [middle + 0.8, top + length * 0.5, 1.05],
      [middle - 3.4, top + length, 0.2],
    ];
    pen.globalAlpha = alpha;
    stroke(pen, line, RED_INK, 0.2, i + seed);
  }
}

/** They tremble around their middle. */
function drawScribbles(pen: Pen, sheet: CanvasImageSource, alpha: number, seed: number): void {
  SCRIBBLES.forEach(({ from, width, height, x, y }, i) => {
    const [wide, tall] = [width / PIXELS, height / PIXELS];
    pen.save();
    pen.globalAlpha = alpha;
    pen.translate(x + wide / 2, y + tall / 2);
    pen.rotate(0.045 * Math.sin(seed * 2.1 + i));
    pen.scale(1 + 0.03 * Math.sin(seed * 1.3 + i), 1 + 0.05 * Math.sin(seed * 2.7 + i));
    pen.drawImage(sheet, from, 0, width, height, -wide / 2, -tall / 2, wide, tall);
    pen.restore();
  });
}
