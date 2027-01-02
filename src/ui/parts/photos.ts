/** Pictures of her on paper: a photo with a line of handwriting below, and a cut-out from a magazine. */
import { along, type P2, type P3 } from '../../art/places.ts';
import { h } from '../../engine/dom.ts';
import { weigh } from '../../engine/words.ts';
import { snug } from '../loud.ts';
import { at, dice, drift, edges, INK, line, paper, PAPER_MARGIN, poly, svg } from '../scrawl.ts';
import './photos.css';

const PHOTO_PAPER = '#fffaf0';

// ---------------------------------------------------------------- a photo
interface PrintOpt {
  seed?: number;
  /** The line of handwriting below the picture. */
  cap?: string;
  /** How much paper there is around the picture, and how much below it. */
  pad?: number;
  foot?: number;
  cls?: string;
}

/** A photo on its own sheet of paper, with a line of handwriting below. `body` is a canvas or a picture. */
export function print(
  body: HTMLElement,
  width: number,
  height: number,
  { seed = 1, cap, pad = 20, foot = 78, cls }: PrintOpt = {},
): HTMLElement {
  const sheetWidth = width + pad * 2 + PAPER_MARGIN * 2;
  const sheetHeight = height + pad + foot + PAPER_MARGIN * 2;
  const corner = pad + PAPER_MARGIN;
  const corners: P2[] = [
    [3, 3],
    [width - 3, 2],
    [width - 2, height - 3],
    [2, height - 2],
  ];
  cutOut(body, width, height, wavySides(corners, seed));
  const words = cap === undefined ? null : handwriting(cap, foot);
  const sheet = paper(sheetWidth, sheetHeight, { seed, fill: PHOTO_PAPER, drop: 9, line: 4.5, bow: 0.5 });
  const frame = edges(corners, Math.max(4.5, Math.min(8, width / 90)), seed, 4);
  return h(
    `div.tm-print${cls ? `.${cls}` : ''}`,
    { style: `width:${sheetWidth}px;height:${sheetHeight}px` },
    h('span.sheet1', { html: svg(sheetWidth, sheetHeight, sheet) }),
    h(
      'span.shot',
      { style: `left:${corner}px;top:${corner}px` },
      body,
      h('span.rim', { html: svg(width, height, frame) }),
    ),
    words,
  );
}

/** No side of the picture is quite straight. */
function wavySides(corners: readonly P2[], seed: number): P2[] {
  const steps = 6;
  return corners.flatMap((from, side) => {
    const to = corners[(side + 1) % corners.length];
    return Array.from({ length: steps }, (_, i): P2 => {
      const t = i / steps;
      const [x, y] = along(from, to, t);
      const wave = t * 3 + 1 + side * 4;
      return [x + drift(wave, seed) * 2.6, y + drift(wave, seed + 4) * 2.6];
    });
  });
}

function handwriting(text: string, height: number): HTMLElement {
  const isLong = weigh(text) > 21;
  const words = h(`span.cap${isLong ? '.long' : ''}`, { style: `height:${height}px` }, text);
  if (isLong) {
    requestAnimationFrame(() => {
      if (words.isConnected) snug(words, height - 8);
    });
  }
  return words;
}

// ---------------------------------------------------------------- a cut-out
/** Cut out of a magazine with bad scissors: a pale edge, an ink line, a shadow. */
export function cutout(body: HTMLElement, width: number, height: number, seed = 1): HTMLElement {
  const edge = snips(width, height, 1.06, seed);
  const inkLine = [...edge, edge[0]].map(([x, y], i): P3 => [x, y, 5 + 3 * dice(i, seed + 3)]);
  const drawing = [
    at(poly(edge), INK, 'transform="translate(9 12)"'),
    at(poly(edge), PHOTO_PAPER),
    line(inkLine, INK, seed, 0.6),
  ].join('');
  cutOut(body, width, height, snips(width, height, 0.94, seed));
  return h(
    'span.tm-cut',
    { style: `width:${width}px;height:${height}px` },
    h('span', { html: svg(width, height, drawing) }),
    body,
  );
}

/** The scissors went round it in so many cuts, along something between an ellipse and a rectangle. `size`: 1 would nearly touch the sides. */
function snips(width: number, height: number, size: number, seed: number): P2[] {
  const cuts = 15;
  const [middleX, middleY] = [width / 2, height / 2];
  return Array.from({ length: cuts }, (_, i): P2 => {
    const angle = (i / cuts) * 6.283 + 0.2;
    const [x, y] = [Math.cos(angle), Math.sin(angle)];
    const towardsRectangle = 1 / Math.max(Math.abs(x), Math.abs(y)) ** 0.62;
    const far = (chance: number): number => towardsRectangle * (0.82 + 0.1 * dice(i, chance)) * size;
    return [middleX + x * middleX * far(seed), middleY + y * middleY * far(seed + 7)];
  });
}

// ---------------------------------------------------------------- both
/** Only what lies inside of the outline is left of the picture. */
function cutOut(body: HTMLElement, width: number, height: number, outline: readonly P2[]): void {
  const places = outline.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',');
  body.style.cssText += `;position:absolute;left:0;top:0;width:${width}px;height:${height}px;clip-path:polygon(${places})`;
}
