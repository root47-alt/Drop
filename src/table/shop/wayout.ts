/** The way out of Watt's shop: the big button on the right, back to the table and to the next night. */
import { SHOP } from '../../content/shop.ts';
import { TABLE } from '../../content/table.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { snug } from '../../ui/loud.ts';
import { btn } from '../../ui/parts.ts';
import { PINK } from '../../ui/scrawl.ts';

/** So much room is there for the words. */
const WIDE = 258;
const HIGH = 74;

export function wayOut(g: Game, run: Run, go: () => void): HTMLElement {
  const out = btn(g.tr(run.again ? SHOP.tryAgain : TABLE.nextNight), go, {
    fill: PINK,
    cls: 'big.sp-out',
    sub: g.tr(SHOP.leave),
    go: 'next night',
    seed: 4,
  });
  // On its corner the moth would sit on the price of the bell.
  out.dataset.perch = 'right';
  requestAnimationFrame(() => snug(out.querySelector('.tx')!, HIGH, WIDE));
  return out;
}
