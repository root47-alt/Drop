/** The iris of an eye: pink with rings of ink, and with a spiral when she is drunk on light. */
import { INK, stroke, type P2, type P3 } from '../brush.ts';
import { RING_INK } from '../faceink.ts';
import type { Side } from './lids.ts';

type Pen = CanvasRenderingContext2D;

const PINK = '#ff5cb0';
const LIGHT_PINK = '#ff83c6';
const FULL_CIRCLE = Math.PI * 2;
/** The spiral is one loose brush line from the middle of the eye to its rim. Lengths are parts of the radius. */
const SWIRL = { turns: 2.6, core: 0.07, rim: 0.93, steps: 64, width: 0.15 };

export interface Iris {
  x: number;
  y: number;
  /** Its radius along and across, and how far it is turned. */
  rx: number;
  ry: number;
  turn: number;
}

export function drawIris(pen: Pen, side: Side, { x, y, rx, ry, turn }: Iris, seed: number): void {
  pen.save();
  pen.translate(x, y);
  pen.rotate(turn);
  // From here on it is a circle with the radius 1.
  pen.scale(rx, ry);
  handDrawnCircle(pen, 1.03, 0.025, seed);
  pen.fillStyle = INK;
  pen.fill();
  handDrawnCircle(pen, 0.885, -0.015, seed);
  pen.fillStyle = PINK;
  pen.fill();
  pen.clip();
  lightFromBelow(pen);
  rings(pen, side);
  pen.restore();
}

/** A hand never closes a circle evenly: the outline is thick on one side and thin on the other. */
function handDrawnCircle(pen: Pen, radius: number, thicker: number, seed: number): void {
  pen.beginPath();
  for (let i = 0; i <= 40; i++) {
    const angle = (i / 40) * FULL_CIRCLE;
    const wobble = 0.016 * Math.sin(angle * 2 + 1 + seed) + 0.012 * Math.sin(angle * 3 + 2);
    const far = radius * (1 + wobble) + thicker * Math.cos(angle - 2.2);
    if (i) pen.lineTo(Math.cos(angle) * far, Math.sin(angle) * far);
    else pen.moveTo(Math.cos(angle) * far, Math.sin(angle) * far);
  }
  pen.closePath();
}

/** Everything outside of a circle that sits a little too high. */
function lightFromBelow(pen: Pen): void {
  pen.beginPath();
  pen.arc(-0.1, -0.5, 1.12, 0, 7);
  pen.arc(0, 0, 3, 0, 7, true);
  pen.fillStyle = LIGHT_PINK;
  pen.fill('evenodd');
}

/** The rings of the painting, in thousandths of the radius. */
function rings(pen: Pen, side: Side): void {
  pen.fillStyle = INK;
  pen.beginPath();
  for (const outline of RING_INK[side]) {
    for (let i = 0; i < outline.length; i += 2) {
      const [x, y] = [outline[i] / 1000, outline[i + 1] / 1000];
      if (i) pen.lineTo(x, y);
      else pen.moveTo(x, y);
    }
    pen.closePath();
  }
  pen.fill('evenodd');
}

/** Drunk on light: a spiral covers the rings. `amount` 0 to 1. */
export function drawSwirl(pen: Pen, side: Side, iris: Iris, amount: number, spin: number): void {
  const { x, y, rx, ry } = iris;
  pen.save();
  pen.globalAlpha = amount;
  pen.beginPath();
  pen.ellipse(x, y, rx * 0.94, ry * 0.94, 0, 0, FULL_CIRCLE);
  pen.fillStyle = LIGHT_PINK;
  pen.fill();
  stroke(pen, spiral(side, iris, spin), INK, 0, 3);
  pen.beginPath();
  pen.ellipse(x, y, rx * 0.95, ry * 0.95, 0, 0, FULL_CIRCLE);
  pen.lineWidth = rx * 0.13;
  pen.strokeStyle = INK;
  pen.stroke();
  pen.restore();
}

/** The two eyes never turn together. */
function spiral(side: Side, { x, y, rx, ry }: Iris, spin: number): P3[] {
  const turned = side ? spin : -spin * 0.82 + 1.3;
  const way = side ? 1 : -1;
  return Array.from({ length: SWIRL.steps + 1 }, (_, i) => {
    const t = i / SWIRL.steps;
    const angle = turned + way * t * SWIRL.turns * FULL_CIRCLE;
    const far = SWIRL.core + (SWIRL.rim - SWIRL.core) * t;
    const uneven = 0.75 + 0.45 * Math.sin(t * 21 + side * 2);
    const width = SWIRL.width * rx * uneven * (0.5 + 0.7 * t);
    return [x + Math.cos(angle) * far * rx, y + Math.sin(angle) * far * ry, width];
  });
}

/** When she looks aside, the edge of the eye cuts her iris. A pen would close it there, so its outline goes on along the edge. */
export function closeIris(pen: Pen, { x, y, rx, ry }: Iris, opening: readonly P2[]): void {
  pen.save();
  pen.beginPath();
  pen.ellipse(x, y, rx * 1.05, ry * 1.05, 0, 0, FULL_CIRCLE);
  pen.clip();
  outline(pen, opening);
  pen.strokeStyle = INK;
  pen.lineWidth = 4.6; // half of it lies outside of the eye
  pen.lineJoin = 'round';
  pen.stroke();
  pen.restore();
}

export function outline(pen: Pen, points: readonly P2[]): void {
  pen.beginPath();
  points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.closePath();
}
