/** The table: a dark board with a light edge and a line of ink around it. The grain of its wood is painted (public/art/room/grain.webp). */
import { newCanvas } from '../engine/dom.ts';
import { INK, shape, stroke, type P2, type P3 } from './brush.ts';

const WIDTH = 2060;
const HEIGHT = 560;

export function paintTable(): HTMLCanvasElement {
  const [canvas, pen] = newCanvas(WIDTH, HEIGHT);
  const edge = farEdge();
  shape(pen, [...edge, [WIDTH, HEIGHT], [0, HEIGHT]], '#4a3050', false);
  const lowerEdge = [...edge].reverse().map(([x, y]): P2 => [x, y + 20 + 8 * Math.sin(x * 0.01)]);
  shape(pen, [...edge, ...lowerEdge], '#7b4d70', false);
  const line = edge.map(([x, y], i): P3 => [x, y, 8 + 3 * Math.sin(i * 1.3)]);
  stroke(pen, line, INK, 1, 4);
  return canvas;
}

/** It is round: in the middle it reaches further away from you. */
function farEdge(): P2[] {
  const steps = 24;
  return Array.from({ length: steps + 1 }, (_, i) => [
    (i / steps) * WIDTH,
    64 - 54 * Math.sin((i / steps) * Math.PI),
  ]);
}
