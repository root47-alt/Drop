/** The papers of the counter: how they are cut, what a lamp says on one, and the price tag on its thread. */
import { iconUrl, STAMP } from '../../art/icons.ts';
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import { clamp } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import type { Part } from '../../rules/model.ts';
import { snug } from '../../ui/loud.ts';
import { skins } from '../../ui/parts.ts';
import { markPicture } from '../slipmarks.ts';
import { at, edges, INK, line, PAPER, paper, PINK, poly, ring, uri, type Sheet } from '../../ui/scrawl.ts';
import { partsOf } from './matches.ts';
import './paper.css';

/** The colours of her four parts, dark enough for paper. */
const ON_PAPER: Record<Part, string> = {
  mouth: '#d9155a',
  eyes: '#7b46c9',
  antennae: '#1d7a4a',
  wings: '#a86f00',
};

/** A long name is written smaller, so that it stays on one line. */
const ONE_LINE = 48;
const SMALLEST_NAME = 30;

/** A sheet that lies in the dark, because you cannot have what it says. */
const IN_THE_DARK = '#a99cc0';

/** Puts a cut sheet behind the words: `--rest`, `--on` with a pink edge while somebody looks at it, and `--poor`. */
export function onPaper(el: HTMLElement, seed: number): void {
  const sheet = { seed, drop: 8, line: 4.5 };
  requestAnimationFrame(() => {
    if (!el.offsetWidth) return;
    for (const name of el.querySelectorAll<HTMLElement>('.sp-name'))
      snug(name, ONE_LINE, Infinity, SMALLEST_NAME);
    const [w, high] = [el.offsetWidth, el.offsetHeight];
    const put = (name: string, more: Sheet): void =>
      el.style.setProperty(name, uri(w, high, paper(w, high, { ...sheet, ...more })));
    put('--rest', {});
    put('--on', { ink: PINK, line: 7, fill: '#fffaf0' });
    put('--poor', { fill: IN_THE_DARK });
  });
}

/** The same for a paper that is longer at one time than at another. */
export function keepOnPaper(el: HTMLElement, seed: number): void {
  new ResizeObserver(() => onPaper(el, seed)).observe(el);
}

/** What hangs lower than this is out of the picture. */
const LOWEST = 1070;

/** A sheet of the left column moves up while you look at it, until this much of it can be seen. */
export function comeUp(el: HTMLElement, seen = el.offsetHeight): void {
  const top = el.parentElement!.offsetTop + el.offsetTop;
  el.style.setProperty('--lift', `${Math.min(0, LOWEST - top - seen)}px`);
}

/** Half the width of a close-up. */
const HALF = 190;

/** A larger paper, only there while you look at something that is yours. `x` is its middle. */
export function closeUp([x, y]: readonly [number, number], words: (Node | string | false)[]): HTMLElement {
  const place = { left: `${clamp(x, HALF + 16, 1904 - HALF)}px`, top: `${y}px` };
  const sheet = h('div.sp-paper.sp-closeup', { style: place }, ...words);
  onPaper(sheet, 60);
  return sheet;
}

/** Everything about a lamp that has to be read before you buy it: its name, one sentence, and its stamp. */
export function lampWords(g: Game, id: LampId): HTMLElement[] {
  const { name, text } = lampKind(id);
  const words = [h('b.sp-name', null, g.tr(name)), h('p', null, ...inColours(g.tr(text)))];
  const parts = partsOf(id);
  return parts.length ? [...words, oneMoreLie(g, parts)] : words;
}

/** Stamped on the lower edge: her part, and the wave of the lie that it gets on top. The same signs as in the notebook, or words when you look closer. */
function oneMoreLie(g: Game, parts: readonly Part[]): HTMLElement {
  const signs = parts.map((part) => h('i', { style: { backgroundImage: iconUrl(part, 132, STAMP[part]) } }));
  const words = h('small', null, g.tr(SHOP.oneMoreLie));
  return h(
    'span.sp-lie',
    { style: { color: ON_PAPER[parts[0]] } },
    ...signs,
    h('b', null, '+', markPicture('lie', 42)),
    words,
  );
}

const NUMBERS = /([+]?\d[\d.,]*\s[VA]\b|x\d[\d.]*)/;

/** Numbers have the colours of the meter, so that they can be found without reading. */
export function inColours(text: string): (Node | string)[] {
  const pieces = text.split(NUMBERS);
  return pieces.map((piece, i) => (i % 2 ? h(`b.${unitOf(piece)}`, null, piece) : piece));
}

function unitOf(number: string): 'times' | 'volts' | 'amps' {
  if (number.startsWith('x')) return 'times';
  return number.endsWith('V') ? 'volts' : 'amps';
}

/** A price on a thread. It also says why you cannot have the thing: not enough dust, or no place for it. */
export class PriceTag {
  readonly el = h('span.sp-tag');
  private shown = '';

  constructor(
    private readonly g: Game,
    private readonly seed: number,
  ) {}

  show(price: number, dust: number, problem?: string): void {
    const { g, el } = this;
    const missing = price - dust;
    const why = missing > 0 ? g.tr(SHOP.short, { n: missing }) : problem;
    if (this.shown === `${price} ${why}`) return;
    this.shown = `${price} ${why}`;
    if (price) el.replaceChildren(h('b', null, String(price)), h('i.sp-jar'));
    else el.replaceChildren(h('b.free', null, g.tr(SHOP.free)));
    if (why) el.append(h('small', null, why));
    requestAnimationFrame(() => this.cut());
  }

  private cut(): void {
    const draw = (w: number, high: number): string => tagPaper(w, high, this.seed);
    skins(this.el, draw, draw);
  }
}

/** Two corners are cut off beside the hole, as on every price tag. */
function tagPaper(w: number, high: number, seed: number): string {
  const corners: [number, number][] = [
    [22, 5],
    [w - 6, 7],
    [w - 7, high - 9],
    [20, high - 7],
    [5, high * 0.66],
    [6, high * 0.32],
  ];
  const shape = poly(corners);
  return (
    at(shape, INK, 'transform="translate(4 6)"') +
    at(shape, PAPER) +
    edges(corners, 4, seed, 3) +
    ring(19, high / 2, 6, 3.4, INK, seed) +
    line(
      [
        [19, high / 2, 2],
        [6, high / 2 - 12, 2.4],
        [-2, 0, 2],
      ],
      INK,
      seed,
    )
  );
}
