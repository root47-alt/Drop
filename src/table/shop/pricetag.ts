/** A price on a thread. It also says how much dust is missing. */
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import { plural } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { skins } from '../../ui/parts.ts';
import { at, edges, INK, line, PAPER, poly, ring } from '../../ui/scrawl.ts';
import './pricetag.css';

export class PriceTag {
  readonly el = h('span.sp-tag');
  private shown = '';

  constructor(
    private readonly g: Game,
    private readonly seed: number,
  ) {}

  show(price: number, dust: number): void {
    const { g, el } = this;
    const missing = Math.max(0, price - dust);
    if (this.shown === `${price} ${missing}`) return;
    this.shown = `${price} ${missing}`;
    el.classList.toggle('short', missing > 0);
    if (price) el.replaceChildren(h('b', null, String(price)), h('i.sp-jar'));
    else el.replaceChildren(h('b.free', null, g.tr(SHOP.free)));
    if (missing) el.append(h('small', null, plural(missing, g.tr(SHOP.short.one), g.tr(SHOP.short.many))));
    requestAnimationFrame(() => this.cut());
  }

  private cut(): void {
    const draw = (w: number, high: number): string => tagPaper(w, high, this.seed);
    skins(this.el, draw, draw);
  }
}

/** Two corners are cut off beside the hole, as on every price tag. */
export function tagPaper(w: number, high: number, seed: number): string {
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
