/** A birthday candle in the shape of a 9: pink wax with white stripes, on a saucer. She takes it for the 9 bus. */
import { newCanvas } from '../engine/dom.ts';
import { clamp, lerp, smooth } from '../engine/ease.ts';
import { INK, stroke, type P2, type P3 } from './brush.ts';

/** The size of the picture, and the middle of the saucer in it. */
export const CANDLE = { width: 220, height: 330, x: 110, y: 320 } as const;

const PINK = '#ff6ba6';
const CREAM = '#fff3dc';
/** How broad the wax is, and how broad with the black line around it. */
const WAX = 34;
const WITH_ITS_LINE = 58;

/** What is there after it has burned for a while. `wick` is where the flame sits. */
export interface CandlePicture {
  canvas: HTMLCanvasElement;
  wick: P2;
}

/** `burned` goes from 0 to 1. The wax goes from the top: the head of the 9 sinks together until it is the small flag of a 1. */
export function paintCandle(burned: number): CandlePicture {
  const [canvas, pen] = newCanvas(CANDLE.width, CANDLE.height);
  const sunk = smooth(0.1, 1, burned);
  const top = lerp(62, 116, sunk);
  const wick: P2 = [lerp(118, 125, sunk), top - lerp(46, 40, sunk)];
  paintSaucer(pen, burned);
  paintWick(pen, wick, top);
  for (const line of nine(sunk, WITH_ITS_LINE)) stroke(pen, line, INK, 0.5, 6);
  pen.drawImage(stripedWax(sunk, burned, top), 0, 0);
  if (burned > 0.18) paintDrips(pen, top + 22, lerp(0, -30, sunk), smooth(0.18, 0.9, burned));
  if (burned < 0.5) paintShine(pen, 60 * sunk);
  return { canvas, wick };
}

/** The number as two strokes: a ring, and the tail under it. */
function nine(sunk: number, width: number): P3[][] {
  const wide = lerp(40, 15, sunk);
  const high = lerp(42, 5, sunk);
  const left = lerp(0, -30, sunk);
  const y = 146 - high;
  return [
    ring(150 - wide + left + 4 * sunk, y + 16 * sunk, wide, high, width * lerp(1, 0.82, sunk)),
    [
      [150 + left, y - 6 * sunk, width],
      [lerp(151, 149, sunk) + left, lerp(150, 176, sunk), width],
      [lerp(140, 148, sunk) + left, lerp(204, 214, sunk), width],
      [lerp(112, 146, sunk) + left, lerp(244, 242, sunk), width],
      [lerp(84, 145, sunk) + left, lerp(258, 262, sunk), width * 0.96],
    ],
  ];
}

const ring = (x: number, y: number, wide: number, high: number, width: number): P3[] =>
  Array.from({ length: 13 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    return [x + Math.cos(angle) * wide, y + Math.sin(angle) * high, width] as const;
  });

/** The saucer, and the wax that has run down into it. */
function paintSaucer(pen: CanvasRenderingContext2D, burned: number): void {
  const rim: P3[] = [[20, 296, 10], [60, 312, 26], [110, 316, 30], [160, 312, 26], [200, 296, 10]]; // prettier-ignore
  const china: P3[] = [[32, 296, 5], [70, 306, 15], [110, 309, 18], [150, 306, 15], [188, 296, 5]]; // prettier-ignore
  stroke(pen, rim, INK, 0.4, 2);
  stroke(pen, china, '#dfe5c8', 0.4, 3);
  if (burned <= 0.12) return;
  const half = 22 + 46 * burned;
  const puddle: P3[] = [[108 - half, 300, 9], [110, 302, 16 + 9 * burned], [112 + half, 299, 8]]; // prettier-ignore
  const pink: P3[] = [[110 - half, 299, 3], [110, 301, 8 + 8 * burned], [110 + half, 298, 2.5]]; // prettier-ignore
  stroke(pen, puddle, INK, 0.6, 12);
  stroke(pen, pink, '#ff8dbb', 0.6, 13);
}

function paintWick(pen: CanvasRenderingContext2D, wick: P2, top: number): void {
  const foot: P3[] = [[110, 250, 13], [111, 300, 13]]; // prettier-ignore
  const thread: P3[] = [[wick[0] - 7, top - 6, 6], [wick[0] - 2, top - 28, 5], [...wick, 3]]; // prettier-ignore
  stroke(pen, foot, INK, 0.3, 4);
  stroke(pen, thread, INK, 0.4, 5);
}

function stripedWax(sunk: number, burned: number, top: number): HTMLCanvasElement {
  const { width, height } = CANDLE;
  const [canvas, pen] = newCanvas(width, height);
  for (const line of nine(sunk, WAX)) stroke(pen, line, '#fff', 0.35, 7);
  pen.globalCompositeOperation = 'source-in';
  pen.fillStyle = PINK;
  pen.fillRect(0, 0, width, height);
  pen.globalCompositeOperation = 'source-atop';
  pen.fillStyle = CREAM;
  for (let y = -58; y < 522; y += 58) paintStripe(pen, y);
  // Warm wax loses its stripes first.
  if (burned > 0.05) {
    const warmth = pen.createLinearGradient(0, top - 20, 0, top + 74);
    warmth.addColorStop(0, `rgba(255,150,190,${0.95 * smooth(0.05, 0.3, burned)})`);
    warmth.addColorStop(1, 'rgba(255,150,190,0)');
    pen.fillStyle = warmth;
    pen.fillRect(0, 0, width, height);
  }
  return canvas;
}

function paintStripe(pen: CanvasRenderingContext2D, y: number): void {
  pen.beginPath();
  pen.moveTo(-10, y + 46);
  pen.lineTo(230, y - 44);
  pen.lineTo(230, y - 20);
  pen.lineTo(-10, y + 70);
  pen.fill();
}

/** Three drops run down its sides. `length` says how far, from 0 to 1. */
function paintDrips(pen: CanvasRenderingContext2D, top: number, left: number, length: number): void {
  const drips = [
    { x: 134 + left, y: top + 12, longest: 58 },
    { x: 163 + left, y: top - 4, longest: 84 },
    { x: 118 + left, y: top + 20, longest: 30 },
  ];
  drips.forEach(({ x, y, longest }, i) => {
    const end = y + 14 + longest * length;
    const middle = (y + end) / 2;
    stroke(pen, [[x, y, 6], [x + 1, middle, 9], [x, end, 14]], INK, 0.3, 20 + i); // prettier-ignore
    stroke(pen, [[x, y - 4, 3], [x + 1, middle, 5], [x, end - 1, 9]], '#ffb0d0', 0.3, 30 + i); // prettier-ignore
  });
}

const paintShine = (pen: CanvasRenderingContext2D, down: number): void =>
  stroke(pen, [[84, 74 + down, 3], [98, 62 + down, 7], [116, 58 + down, 4]], '#ffffff', 0.4, 8); // prettier-ignore
