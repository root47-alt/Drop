/** What is drawn of the window: its two leaves, both moons and the sky before dawn. The rest of it is painted (public/art/room). */
import { newCanvas } from '../engine/dom.ts';
import { lerp } from '../engine/ease.ts';
import { stroke, type P3 } from './brush.ts';

type Pen = CanvasRenderingContext2D;

// ---------------------------------------------------------------- the moon
/** The painted moon, in pixels of the sky of the open window. */
const PAINTED_MOON = { x: 258, y: 100, radius: 84 };
const SKY = { width: 572, height: 640 };

/**
 * The sky of the open window has the moon in it. Here it is taken out, because it moves:
 * the hole is filled from both sides, row by row.
 */
export function withoutItsMoon(open: CanvasImageSource): HTMLCanvasElement {
  const [canvas, pen] = newCanvas(SKY.width, SKY.height);
  pen.drawImage(open, 0, 0);
  const picture = pen.getImageData(0, 0, SKY.width, 200);
  const { data } = picture;
  const { x: moonX, y: moonY, radius } = PAINTED_MOON;
  const [left, right] = [172, 344];
  for (let y = moonY - radius; y < moonY + radius; y++) {
    const row = Math.max(44, y) * SKY.width; // the topmost rows show the frame at the sides
    for (let x = left; x <= right; x++) {
      if (Math.hypot(x - moonX, y - moonY) >= radius) continue;
      const pixel = (y * SKY.width + x) * 4;
      for (let part = 0; part < 3; part++) {
        const fromLeft = data[(row + left) * 4 + part];
        const fromRight = data[(row + right) * 4 + part];
        data[pixel + part] = lerp(fromLeft, fromRight, (x - left) / (right - left));
      }
    }
  }
  pen.putImageData(picture, 0, 0);
  return canvas;
}

/** The moon without its sky, and the big one that fills the window. */
export function paintMoons(night: CanvasImageSource): { moon: HTMLCanvasElement; full: HTMLCanvasElement } {
  const [moon, pen] = newCanvas(160, 160);
  pen.beginPath();
  pen.arc(80, 80, 77, 0, 7);
  pen.clip();
  pen.drawImage(night, -1028, -195);
  return { moon, full: paintTheBigMoon() };
}

/** Where its craters are, how big, and how strong their ink. */
// prettier-ignore
const CRATERS = [
  [120, 250, 62, 1], [196, 150, 30, 0.8], [566, 210, 74, 1], [470, 96, 26, 0.7], [610, 400, 40, 0.8],
  [78, 410, 34, 0.7], [180, 560, 70, 1], [520, 590, 52, 0.9], [350, 640, 24, 0.7],
] as const;

/** The same flat colour as the small one, a few craters, no smoother than anything else here. */
function paintTheBigMoon(): HTMLCanvasElement {
  const [canvas, pen] = newCanvas(700, 700);
  pen.fillStyle = '#ecd7bf';
  pen.beginPath();
  for (let i = 0; i <= 90; i++) {
    const angle = (i / 90) * 6.2832;
    const radius = 339 + 2.4 * Math.sin(angle * 7) + 1.8 * Math.sin(angle * 17 + 2);
    pen.lineTo(350 + radius * Math.cos(angle), 350 + radius * Math.sin(angle));
  }
  pen.fill();
  pen.clip();
  for (const [x, y, radius, ink] of CRATERS) {
    pen.fillStyle = '#e2c8b2';
    pen.beginPath();
    pen.ellipse(x, y, radius, radius * 0.86, 0.3, 0, 7);
    pen.fill();
    stroke(pen, craterEdge(x, y, radius, 2.4, 5.3, 6 * ink), '#b8947f', 1.1, x);
    stroke(pen, craterEdge(x, y, radius, -0.3, 1.2, 3 * ink), '#b8947f', 1.1, y);
  }
  return canvas;
}

/** A part of its edge, from one angle to another. The line is widest in the middle. */
function craterEdge(x: number, y: number, radius: number, from: number, to: number, width: number): P3[] {
  return Array.from({ length: 9 }, (_, i) => {
    const angle = from + ((to - from) * i) / 8;
    return [
      x + radius * Math.cos(angle),
      y + radius * 0.86 * Math.sin(angle),
      width * Math.sin((i / 8) * 3.1416) + 0.6,
    ];
  });
}

// ---------------------------------------------------------------- the hour before the sun
const HOUR_BEFORE_DAWN = [
  [0, 'rgba(96,96,140,.86)'],
  [0.4, 'rgba(142,134,170,.88)'],
  [0.66, 'rgba(204,178,190,.9)'],
  [0.78, 'rgba(236,200,186,.8)'],
  [0.9, 'rgba(150,120,150,.3)'],
  [1, 'rgba(90,80,120,.1)'],
] as const;
/** Clouds like wiped chalk: where each one begins, how long and how thick it is, how strong. */
const CLOUDS = [
  [20, 60, 150, 9, 0.3],
  [130, 92, 140, 7, 0.34],
  [-10, 128, 130, 8, 0.36],
  [90, 158, 170, 6, 0.4],
  [10, 188, 120, 5, 0.42],
] as const;

/** A pale stripe over the roofs. */
export function paintTheHourBeforeDawn(): HTMLCanvasElement {
  const [canvas, pen] = newCanvas(281, 320);
  const sky = pen.createLinearGradient(0, 0, 0, canvas.height);
  for (const [at, colour] of HOUR_BEFORE_DAWN) sky.addColorStop(at, colour);
  pen.fillStyle = sky;
  pen.fillRect(0, 0, canvas.width, canvas.height);
  for (const [x, y, length, width, alpha] of CLOUDS) {
    const cloud: P3[] = [
      [x, y, 1],
      [x + length * 0.4, y - 4, width],
      [x + length * 0.75, y + 1, width * 0.8],
      [x + length, y - 2, 1],
    ];
    stroke(pen, cloud, `rgba(246,224,226,${alpha})`, 0.6, y);
  }
  return canvas;
}

// ---------------------------------------------------------------- a leaf of the window
const BAR_INK = '#090b1a';
/** Light that the glass catches: dry strokes, all in the same direction. Where each begins, how long and thick it is, how strong. */
const SHINE = [
  [40, 330, 230, 30, 0.3],
  [84, 340, 260, 9, 0.34],
  [170, 560, 220, 22, 0.26],
  [206, 580, 190, 7, 0.3],
  [30, 600, 120, 12, 0.2],
] as const;

/** Half of the window, with its hinge on the left. Its upper edge follows the painted arch. */
export function paintWindowLeaf(width: number, height: number): HTMLCanvasElement {
  const [canvas, pen] = newCanvas(width, height);
  const top = (x: number): number => 62 - 40 * (x / width) ** 0.7;
  drawGlass(pen, width, height, top);
  drawBars(pen, width, height, top);
  drawHandle(pen, width);
  return canvas;
}

function drawGlass(pen: Pen, width: number, height: number, top: (x: number) => number): void {
  pen.save();
  pen.beginPath();
  for (let x = 0; x <= width - 4; x += 20) pen.lineTo(Math.max(4, x), top(x));
  pen.lineTo(width - 4, height - 12);
  pen.lineTo(4, height - 8);
  pen.closePath();
  pen.clip();
  pen.fillStyle = 'rgba(126,158,228,.3)';
  pen.fillRect(0, 0, width, height);
  for (const [x, y, length, thickness, alpha] of SHINE) {
    const shine: P3[] = [
      [x, y, thickness * 0.3],
      [x + length * 0.28, y - length * 0.5, thickness],
      [x + length * 0.52, y - length, thickness * 0.2],
    ];
    stroke(pen, shine, `rgba(205,222,255,${alpha})`, 1.4, x);
  }
  pen.restore();
}

/** One bar down the middle and one across, then the frame. */
// prettier-ignore
function drawBars(pen: Pen, w: number, h: number, top: (x: number) => number): void {
  drawBar(pen, [[w * 0.47, top(w * 0.47) + 6, 6], [w * 0.47 + 1, h / 2, 7], [w * 0.47, h - 18, 6]], 2);
  drawBar(pen, [[12, 326, 7], [w / 2, 325, 7.5], [w - 14, 326, 7]], 5, 0);
  drawBar(pen, [[13, top(10) + 4, 9], [12, h / 2, 10], [13, h - 16, 9]], 8);
  drawBar(pen, [[w - 14, top(w) + 6, 9], [w - 13, h / 2, 10], [w - 14, h - 18, 9]], 11);
  drawBar(pen, [[14, h - 17, 9], [w / 2, h - 16, 10], [w - 14, h - 18, 9]], 14, 0);
  drawBar(pen, [[14, top(14) + 4, 8], [w * 0.4, top(w * 0.4) + 5, 9], [w - 14, top(w) + 5, 8]], 17);
}

/** Pink wood between two lines of ink, with a shadow on it. */
function drawBar(pen: Pen, wood: P3[], seed: number, roughness = 0.7): void {
  const ink = wood.map(([x, y, width]): P3 => [x, y, width + 17]);
  const shadow = wood.map(([x, y, width]): P3 => [x + 1.6, y + 1.6, width * 0.34]);
  stroke(pen, ink, BAR_INK, roughness, seed);
  stroke(pen, wood, '#d59aa6', roughness, seed + 1);
  stroke(pen, shadow, '#9c5f7c', roughness, seed + 2);
}

function drawHandle(pen: Pen, w: number): void {
  stroke(pen, [[w - 22, 300, 5], [w - 40, 308, 12], [w - 46, 330, 7]], BAR_INK, 0.5, 20); // prettier-ignore
  stroke(pen, [[w - 24, 301, 2], [w - 39, 309, 6], [w - 44, 326, 3]], '#ffc861', 0.5, 21); // prettier-ignore
}
