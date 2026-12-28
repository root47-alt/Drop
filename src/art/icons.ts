/** Small brush drawings in a box of 100 x 100: the signs of her four parts, a pinch of wing dust and a bow. */
import { newCanvas } from '../engine/dom.ts';
import type { Part } from '../rules/model.ts';
import { INK, curve, shape, stroke, type P2, type P3 } from './brush.ts';
import { lips } from './face.ts';

export type Icon = Part | 'dust' | 'bow';
type Pen = CanvasRenderingContext2D;

const PINK = '#ff3d8b';
const MINT = '#d9e2b8';
const CREAM = '#fff6e4';

/** The colours of her four parts: those of the lamps that tempt them. The same everywhere: on lamps, in the notebook, on tags and papers. */
export const STAMP: Record<Part, string> = {
  mouth: '#ff5247',
  eyes: '#ff9cc6',
  antennae: '#86e8b0',
  wings: '#b195fb',
};

export function drawIcon(pen: Pen, icon: Icon): void {
  if (icon === 'mouth') lips(pen, 'half', 50, 45.5, 1.5, 1.62);
  else if (icon === 'eyes') drawEye(pen);
  else if (icon === 'antennae') drawAntennae(pen);
  else if (icon === 'wings') drawWing(pen);
  else if (icon === 'dust') drawDust(pen);
  else drawBow(pen);
}

/** An icon on its own canvas. `ground`: the colour of the round spot behind it. */
export function iconCanvas(icon: Icon, size = 128, ground?: string): HTMLCanvasElement {
  const [canvas, pen] = newCanvas(size, size);
  pen.scale(size / 100, size / 100);
  if (ground) {
    drawGround(pen, ground);
    pen.translate(14, 14);
    pen.scale(0.72, 0.72);
  }
  drawIcon(pen, icon);
  return canvas;
}

const urls = new Map<string, string>();
/** The same icon for the interface, as a CSS background. */
export function iconUrl(icon: Icon, size = 160, ground = ''): string {
  const key = `${icon} ${size} ${ground}`;
  const known = urls.get(key);
  if (known) return known;
  const url = `url(${iconCanvas(icon, size, ground).toDataURL()})`;
  urls.set(key, url);
  return url;
}

// ---------------------------------------------------------------- the drawings

function inkLine(pen: Pen, points: P3[], colour = INK, roughness = 0.5): void {
  stroke(pen, points, colour, roughness, 3);
}

/** A circle by hand: its line swells and thins. */
function ring(x: number, y: number, radius: number, width: number): P3[] {
  const corners = 14;
  return Array.from({ length: corners + 1 }, (_, i): P3 => {
    const angle = 0.3 + (i / corners) * 6.283;
    const swell = 0.75 + 0.35 * Math.sin(i * 0.9);
    return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, width * swell];
  });
}

function dot(pen: Pen, x: number, y: number, radius: number, colour: string): void {
  pen.beginPath();
  pen.arc(x, y, radius, 0, 7);
  pen.fillStyle = colour;
  pen.fill();
}

function drawGround(pen: Pen, colour: string): void {
  const corners = Array.from({ length: 14 }, (_, i): P2 => {
    const angle = (i / 14) * 6.283;
    const radius = 46 + (i % 3);
    return [50 + Math.cos(angle) * radius, 50 + Math.sin(angle) * radius];
  });
  pen.beginPath();
  curve(corners, 5, true).forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.closePath();
  pen.fillStyle = colour;
  pen.fill();
  inkLine(pen, ring(50, 50, 46, 5));
}

/** One of her eyes, with the spiral in it. */
// prettier-ignore
function drawEye(pen: Pen): void {
  shape(pen, [[8, 52], [24, 32], [48, 24], [74, 32], [92, 50], [74, 68], [48, 74], [24, 68]], CREAM);
  dot(pen, 50, 49, 21, '#ff5cad');
  inkLine(pen, ring(50, 49, 21, 4));
  inkLine(pen, spiral());
  pen.fillStyle = '#fff';
  pen.beginPath();
  pen.ellipse(41, 40, 6, 8, 0.4, 0, 7);
  pen.fill();
  // The thick upper lid, the thin lower one and two lashes.
  inkLine(pen, [[4, 56, 3], [22, 33, 9], [48, 23, 11], [76, 31, 9], [96, 50, 3]]);
  inkLine(pen, [[24, 69, 1], [48, 76, 4], [76, 68, 1]]);
  inkLine(pen, [[18, 34, 5], [8, 22, 1]]);
  inkLine(pen, [[32, 26, 5], [25, 12, 1]]);
}

function spiral(): P3[] {
  return Array.from({ length: 21 }, (_, i): P3 => {
    const part = i / 20;
    const angle = 0.6 + part * 8;
    return [50 + Math.cos(angle) * 15 * part, 49 + Math.sin(angle) * 15 * part, 2 + 1.6 * part];
  });
}

function drawAntennae(pen: Pen): void {
  drawFeather(pen, 38, -0.42, 1);
  drawFeather(pen, 62, 0.42, -1);
}

// prettier-ignore
function drawFeather(pen: Pen, x: number, lean: number, side: 1 | -1): void {
  pen.save();
  pen.translate(x, 84);
  pen.rotate(lean);
  pen.scale(side * 0.95, 0.95);
  shape(pen, [[0, 0], [-15, -18], [-17, -42], [-7, -66], [4, -72], [12, -52], [15, -28], [10, -8]], PINK);
  for (let i = 0; i < 6; i++) {
    const y = -10 - i * 10;
    const length = 15 - Math.abs(i - 2) * 2;
    inkLine(pen, [[0, y, 3], [-length, y - 9, 1]]);
    inkLine(pen, [[1, y, 3], [length - 1, y - 10, 1]]);
  }
  inkLine(pen, [[0, 14, 5], [0, -20, 5], [3, -72, 2]]);
  pen.restore();
}

// prettier-ignore
function drawWing(pen: Pen): void {
  shape(pen, [[14, 58], [26, 34], [52, 14], [84, 8], [94, 18], [88, 40], [70, 56], [40, 62]], MINT);
  shape(pen, [[16, 60], [44, 62], [66, 60], [72, 72], [62, 88], [44, 90], [26, 78]], MINT);
  shape(pen, [[78, 9], [94, 14], [90, 34], [82, 26]], PINK);
  shape(pen, [[60, 74], [70, 72], [62, 87], [50, 89]], PINK);
  dot(pen, 63, 32, 10, INK);
  dot(pen, 63, 32, 5, PINK);
  // The edge of the upper wing, that of the lower one, and a vein.
  inkLine(pen, [
    [12, 60, 6], [26, 35, 6], [52, 14, 7], [84, 7, 5], [95, 17, 4], [89, 40, 5], [70, 57, 5], [42, 62, 3], [14, 59, 3],
  ]);
  inkLine(pen, [
    [14, 60, 3], [44, 62, 2], [66, 60, 4], [73, 72, 5], [62, 89, 5], [44, 91, 6], [26, 79, 6], [12, 60, 5],
  ]);
  inkLine(pen, [[20, 56, 2], [46, 42, 1]]);
}

/** Six sparks: where each one is, and how big. */
const SPARKS: readonly P3[] = [[30, 38, 11], [62, 28, 8], [54, 62, 14], [26, 70, 7], [78, 58, 7], [44, 20, 5]]; // prettier-ignore

function drawDust(pen: Pen): void {
  for (const [x, y, size] of SPARKS) {
    const star = spark(x, y, size * 1.5, size * 0.35);
    shape(pen, star, MINT, false);
    const outline = [...star, star[0]].map(([a, b], i): P3 => [a, b, i % 2 ? 3 : 1]);
    inkLine(pen, outline, INK, 0.3);
  }
}

/** A star with four points: `far` out are its points, `near` its hollows. */
function spark(x: number, y: number, far: number, near: number): P2[] {
  const point = (dx: number, dy: number): P2 => [x + dx, y + dy];
  return [
    point(0, -far),
    point(near, -near),
    point(far, 0),
    point(near, near),
    point(0, far),
    point(-near, near),
    point(-far, 0),
    point(-near, -near),
  ];
}

// prettier-ignore
function drawBow(pen: Pen): void {
  shape(pen, [[50, 46], [18, 20], [8, 44], [16, 72]], PINK);
  shape(pen, [[50, 46], [82, 20], [92, 44], [84, 72]], PINK);
  shape(pen, [[46, 54], [28, 92], [44, 84], [50, 60], [58, 84], [74, 90], [56, 54]], PINK, false);
  inkLine(pen, [
    [50, 46, 4], [18, 19, 6], [7, 44, 6], [16, 73, 6], [50, 48, 4], [84, 73, 6], [93, 44, 6], [82, 19, 6], [50, 46, 4],
  ]);
  inkLine(pen, [[46, 56, 4], [28, 92, 4], [44, 84, 3], [50, 62, 3], [58, 84, 3], [74, 90, 4], [56, 56, 4]]);
  shape(pen, [[41, 38], [59, 38], [60, 56], [40, 56]], '#c22463');
  inkLine(pen, ring(50, 47, 10, 4));
}
