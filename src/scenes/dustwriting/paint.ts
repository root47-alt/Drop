/** Paints a patch of wing dust on the table, and what a finger does to it. */
import { stroke, type P3 } from '../../art/brush.ts';
import { clamp, lerp } from '../../engine/ease.ts';
import { face, thick } from '../../ui/loud.ts';
import { dice, type Letter } from './letters.ts';

type Pen = CanvasRenderingContext2D;

const GRAINS = 'rgba(222,210,166,.7)';
const BRIGHT_GRAINS = 'rgba(255,246,214,.9)';
/** Along the edge of a line the dust is pushed together, and in the line one sees the wood. */
const BANK = 'rgba(255,248,220,.72)';
const WOOD = 'rgba(16,8,24,.62)';

/** Dust, wiped on with a dry hand: pale gray gold, and the wood shows through it. */
export function paintDust(pen: Pen, width: number, height: number, seed: number): void {
  smear(pen, width, height, seed, 0);
  smear(pen, width, height, seed, 1);
  scratches(pen, width, height, seed);
  grains(pen, width, height, seed);
}

/** Broad strokes from left to right, the longest ones in the middle. There are two layers of them. */
function smear(pen: Pen, width: number, height: number, seed: number, layer: 0 | 1): void {
  const rows = Math.max(3, Math.round(height / 40));
  for (let row = 0; row < rows; row++) {
    const nth = row + layer * 20;
    const down = (row + 0.5 + layer * 0.4) / (rows + 0.4);
    const y = height * (0.07 + 0.86 * down);
    const length = Math.sin(Math.PI * clamp(0.12 + 0.76 * down)) ** 0.4;
    const left = width * (0.5 - 0.48 * length) + 70 * dice(nth, seed);
    const right = width * (0.5 + 0.48 * length) - 70 * dice(nth, seed + 1);
    const thickness = (height / rows) * (0.8 + 0.34 * dice(nth, seed + 2));
    const middle = lerp(left, right, 0.35 + 0.3 * dice(nth, seed + 4));
    const line: P3[] = [
      [left, y + 5, thickness * 0.14],
      [lerp(left, middle, 0.4), y - 3, thickness * 0.86],
      [middle, y + 3 * Math.sin(nth), thickness],
      [lerp(middle, right, 0.65), y, thickness * 0.8],
      [right, y + 8 * (dice(nth, 8) - 0.5), thickness * 0.1],
    ];
    stroke(pen, line, layer ? 'rgba(226,216,176,.5)' : 'rgba(196,184,146,.72)', 2.6, nth + seed);
  }
}

/** Where the hand was dry the table shows through. */
function scratches(pen: Pen, width: number, height: number, seed: number): void {
  pen.globalCompositeOperation = 'destination-out';
  for (let nth = 0; nth < 16; nth++) {
    const x = width * dice(nth, seed + 11);
    const y = height * (0.06 + 0.88 * dice(nth, seed + 12));
    const length = 60 + 190 * dice(nth, seed + 13);
    const line: P3[] = [
      [x, y, 0.4],
      [x + length * 0.5, y + 4 * (dice(nth, 3) - 0.5), 1.2 + 2 * dice(nth, 4)],
      [x + length, y, 0.3],
    ];
    stroke(pen, line, 'rgba(0,0,0,.42)', 0.8, nth);
  }
  pen.globalCompositeOperation = 'source-over';
}

/** Single grains around its edge. */
function grains(pen: Pen, width: number, height: number, seed: number): void {
  const count = Math.round((width + height) / 6);
  for (let nth = 0; nth < count; nth++) {
    const angle = dice(nth, seed + 20) * Math.PI * 2;
    const far = 0.82 + 0.3 * dice(nth, seed + 21);
    const x = width / 2 + Math.cos(angle) * width * 0.47 * far;
    const y = height / 2 + Math.sin(angle) * height * 0.46 * far;
    const size = 0.8 + 2.4 * dice(nth, seed + 22) ** 2;
    pen.fillStyle = nth % 4 ? GRAINS : BRIGHT_GRAINS;
    pen.beginPath();
    pen.ellipse(x, y, size * 1.3, size, 0, 0, 7);
    pen.fill();
  }
}

/** A finger goes through the dust: it pushes a small bright bank to both sides and leaves bare wood. */
export function writeLetter(pen: Pen, letter: Letter, x: number, y: number, size: number): void {
  const { sign, turn, scale } = letter;
  const finger = size * (0.045 + thick());
  pen.save();
  pen.translate(x + letter.x, y + letter.y);
  pen.rotate(turn);
  pen.scale(scale, scale);
  pen.font = `${size}px ${face('hand')}`;
  pen.lineJoin = pen.lineCap = 'round';
  pen.strokeStyle = BANK;
  pen.lineWidth = finger + size * 0.1;
  pen.strokeText(sign, 1.5, 3);
  pen.lineWidth = finger;
  for (const [operation, colour] of [
    ['destination-out', '#000'],
    ['source-over', WOOD],
  ] as const) {
    pen.globalCompositeOperation = operation;
    pen.fillStyle = pen.strokeStyle = colour;
    pen.fillText(sign, 0, 0);
    pen.strokeText(sign, 0, 0);
  }
  pen.restore();
}

/** An arm wipes from one place of the patch to another. `nth`: how often it has been wiped before. */
export function wipeOff(pen: Pen, from: number, to: number, height: number, nth: number): void {
  const rows = Math.ceil(height / 34);
  pen.globalCompositeOperation = 'destination-out';
  for (let row = 0; row <= rows; row++) {
    const line: P3[] = [
      [from, row * 34 + 6 * Math.sin(row + from), 30],
      [to, row * 34 + 6 * Math.sin(row + to), 36],
    ];
    stroke(pen, line, `rgba(0,0,0,${row % 3 === 1 ? 0.55 : 0.86})`, 3, row + nth);
  }
  pen.globalCompositeOperation = 'source-over';
}
