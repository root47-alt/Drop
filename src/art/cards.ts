/** The cards: their paper and its ink edge are drawn here, the little paintings on them come from public/art/cards. */
import { newCanvas } from '../engine/dom.ts';
import type { Gfx, Tex } from '../engine/gfx.ts';
import { PARTS, type Part } from '../rules/model.ts';
import { PICTURE_IDS, type PictureId } from '../rules/pictures.ts';
import { INK, shape, stroke, type P2, type P3 } from './brush.ts';
import { lips } from './face.ts';
import { iconCanvas, STAMP } from './icons.ts';
import { bitmap, loadLips } from './load.ts';

/** What can be on the front of a card. */
export type CardFace = PictureId | 'blackout';

/** Width and height of a card on the stage. */
export const CW = 176;
export const CH = 254;
/** So many pixels of its picture lie on one pixel of the stage. */
const SHARPNESS = 2;
/** Empty pixels around a card. Without them the edge of a turned card would show steps. */
const AROUND = 8;
/** So far the white edge around a chosen card reaches over it. */
const EDGE = 6;

export interface CardArt {
  back: Tex;
  face: Record<CardFace, Tex>;
  /** A white card, a little larger than the others: the edge around the one you look at. */
  edge: Tex;
  /** The signs of her four parts on their coloured ground. */
  stamp: Record<Part, Tex>;
  /** A wide soft light and a small bright one. */
  glow: Tex;
  dot: Tex;
  /** A spark of wing dust. */
  star: Tex;
  bow: Tex;
  /** It runs down the card that her bow is tied to. */
  ribbon: Tex;
  /** The print of her lips, on a lamp that she has kissed. */
  kiss: Tex;
  /** The fronts once more, as CSS pictures for the pages. */
  urls: Record<CardFace, string>;
}

export async function loadCards(gfx: Gfx): Promise<CardArt> {
  await loadLips(); // the sign of her mouth is painted with them
  const paintings = ['back', 'blackout', ...PICTURE_IDS].map((name) => bitmap(`cards/${name}.webp`));
  const [back, blackout, ...pictures] = await Promise.all(paintings);
  const fronts = { blackout: blackoutCard(blackout) } as Record<CardFace, HTMLCanvasElement>;
  PICTURE_IDS.forEach((id, i) => (fronts[id] = frontCard(pictures[i])));

  const picture = (canvas: HTMLCanvasElement): Tex => gfx.tex(canvas, true);
  const faces = Object.keys(fronts) as CardFace[];
  return {
    back: picture(withRoom(backCard(back))),
    edge: picture(withRoom(whiteCard())),
    face: forEach(faces, (id) => picture(withRoom(fronts[id]))),
    stamp: forEach(PARTS, (part) => picture(iconCanvas(part, 132, STAMP[part]))),
    glow: picture(softLight(256, [[0, 1], [0.18, 0.55], [0.45, 0.16], [1, 0]])), // prettier-ignore
    dot: picture(softLight(64, [[0, 1], [0.35, 0.8], [1, 0]])), // prettier-ignore
    star: picture(iconCanvas('dust', 96)),
    bow: picture(iconCanvas('bow', 128)),
    ribbon: picture(ribbon()),
    kiss: picture(withRim(kiss())),
    urls: forEach(faces, (id) => `url(${fronts[id].toDataURL()})`),
  };
}

function forEach<Key extends string, Value>(
  keys: readonly Key[],
  make: (key: Key) => Value,
): Record<Key, Value> {
  return Object.fromEntries(keys.map((key) => [key, make(key)])) as Record<Key, Value>;
}

// ---------------------------------------------------------------- the cards
type Pen = CanvasRenderingContext2D;

/** Light paper with a thin pink frame, and a painting in the middle of it. */
function frontCard(painting: ImageBitmap): HTMLCanvasElement {
  const [canvas, pen] = blankCard('#fff4e0');
  pen.save();
  pen.globalAlpha = 0.5;
  stroke(pen, closedLine(outline(13, 9, 0.6), 1.6), '#d9a3b8', 0.5, 4);
  pen.restore();
  drawInTheMiddle(pen, painting, Math.min(142 / painting.width, 186 / painting.height));
  inkEdge(pen, 6);
  return canvas;
}

function blackoutCard(painting: ImageBitmap): HTMLCanvasElement {
  const [canvas, pen] = blankCard('#120a24');
  fillWith(pen, painting);
  inkEdge(pen, 7);
  stroke(pen, closedLine(outline(11, 11, 0.5), 2.2), '#ff3d8b', 0.6, 5);
  return canvas;
}

function backCard(painting: ImageBitmap): HTMLCanvasElement {
  const [canvas, pen] = blankCard('#2a1650');
  fillWith(pen, painting);
  inkEdge(pen, 6.5);
  return canvas;
}

function whiteCard(): HTMLCanvasElement {
  const [canvas, pen] = newCanvas((CW + 2 * EDGE) * SHARPNESS, (CH + 2 * EDGE) * SHARPNESS);
  pen.fillStyle = '#fff';
  pen.beginPath();
  pen.roundRect(0, 0, canvas.width, canvas.height, 21 * SHARPNESS);
  pen.fill();
  return canvas;
}

/** A pink ribbon from the upper edge of a card to the lower one. */
function ribbon(): HTMLCanvasElement {
  const middle = 30;
  const [canvas, pen] = newCanvas(2 * middle, CH * SHARPNESS);
  const edge = (side: -1 | 1, width: number): P3[] =>
    [0, 0.3, 0.62, 1].map((k, i) => [
      middle + side * (19 + 2 * Math.sin(i * 2.6 + side)),
      k * canvas.height,
      width,
    ]);
  const [left, right] = [edge(-1, 5), edge(1, 6)];
  const outlineOf = [...left, ...right.toReversed()].map(([x, y]): P2 => [x, y]);
  shape(pen, outlineOf, '#ff3d8b', false);
  for (const line of [left, right]) stroke(pen, line, INK, 0.5, 7);
  return canvas;
}

/** The same picture in a slightly larger, empty frame. Its middle stays where it was. */
function withRoom(card: HTMLCanvasElement): HTMLCanvasElement {
  const [canvas, pen] = newCanvas(card.width + 2 * AROUND, card.height + 2 * AROUND);
  pen.drawImage(card, AROUND, AROUND);
  return canvas;
}

/** The print of her lipstick on glass or paper: her own mouth, pressed on and lifted off again. */
export function kiss(): HTMLCanvasElement {
  const [canvas, pen] = newCanvas(128, 128);
  pen.translate(64, 60);
  pen.rotate(-0.16);
  lips(pen, 'half', 0, -6, 1.9, 2);
  // Lips have creases: there the paper shows through.
  pen.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 9; i++) {
    const x = -44 + i * 11 + 3 * Math.sin(i * 5.3);
    const crease: P3[] = [
      [x, -22, 0.3],
      [x + Math.sin(i * 2.1) * 3, -2, 0.9],
      [x + Math.sin(i * 1.3) * 4, 26, 0.3],
    ];
    stroke(pen, crease, '#000', 0.6, i);
  }
  return canvas;
}

/** Nobody would see black lips on dark glass, so a thin light rim runs around them. */
const RIM = { width: 4, colour: '#ffb3cf', copies: 12 };

function withRim(print: HTMLCanvasElement): HTMLCanvasElement {
  const [canvas, pen] = newCanvas(print.width, print.height);
  for (let i = 0; i < RIM.copies; i++) {
    const angle = (i / RIM.copies) * Math.PI * 2;
    pen.drawImage(print, Math.cos(angle) * RIM.width, Math.sin(angle) * RIM.width);
  }
  pen.globalCompositeOperation = 'source-in';
  pen.fillStyle = RIM.colour;
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.globalCompositeOperation = 'source-over';
  pen.drawImage(print, 0, 0);
  return canvas;
}

// ---------------------------------------------------------------- what they are made of
function blankCard(paper: string): [HTMLCanvasElement, Pen] {
  const [canvas, pen] = newCanvas(CW * SHARPNESS, CH * SHARPNESS);
  pen.scale(SHARPNESS, SHARPNESS);
  shape(pen, outline(5, 15, 0.8), paper, false);
  return [canvas, pen];
}

/** The painting fills the card up to its ink edge. */
function fillWith(pen: Pen, painting: ImageBitmap): void {
  pen.save();
  pen.beginPath();
  outline(9, 12, 0.4).forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.closePath();
  pen.clip();
  drawInTheMiddle(pen, painting, Math.max(CW / painting.width, CH / painting.height));
  pen.restore();
}

function drawInTheMiddle(pen: Pen, painting: ImageBitmap, size: number): void {
  const [width, height] = [painting.width * size, painting.height * size];
  pen.drawImage(painting, (CW - width) / 2, (CH - height) / 2, width, height);
}

function inkEdge(pen: Pen, width: number): void {
  stroke(pen, closedLine(outline(5, 15, 0.8), width), INK, 0.7, 2);
}

/** The outline of a card with round corners, a little crooked. */
function outline(margin: number, radius: number, wobble: number): P2[] {
  const left = margin + radius;
  const right = CW - margin - radius;
  const top = margin + radius;
  const bottom = CH - margin - radius;
  const middles = [[right, top], [right, bottom], [left, bottom], [left, top]]; // prettier-ignore
  const points = middles.flatMap(([x, y], corner) =>
    [0, 1, 2, 3, 4].map((step): P2 => {
      const angle = (corner - 1 + step / 4) * (Math.PI / 2);
      return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
    }),
  );
  return points.map(([x, y], i) => [x + Math.sin(i * 2.7) * wobble, y + Math.cos(i * 1.9) * wobble]);
}

/** A line of ink through all these points and back to the first. It swells and thins a little. */
function closedLine(points: P2[], width: number): P3[] {
  return [...points, points[0], points[1]].map(([x, y], i) => [
    x,
    y,
    width * (0.8 + 0.4 * Math.abs(Math.sin(i * 0.8))),
  ]);
}

/** A round light that fades from its middle to its edge. `stops`: how far out, and how strong it is there. */
function softLight(size: number, stops: [at: number, strength: number][]): HTMLCanvasElement {
  const [canvas, pen] = newCanvas(size, size);
  const half = size / 2;
  const light = pen.createRadialGradient(half, half, 0, half, half, half);
  for (const [at, strength] of stops) light.addColorStop(at, `rgba(255,255,255,${strength})`);
  pen.fillStyle = light;
  pen.fillRect(0, 0, size, size);
  return canvas;
}
