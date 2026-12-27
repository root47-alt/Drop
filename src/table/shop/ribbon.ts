/** A ribbon with a bow around something that you have just earned: Watt sells it from tonight on. */
import type { P2 } from '../../art/brush.ts';
import type { T } from '../../engine/i18n.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { paint } from '../../ui/parts.ts';
import { at, blob, edges, INK, PINK, poly, rim } from '../../ui/scrawl.ts';
import './ribbon.css';

/** The folds, where no light falls. */
const DARK_PINK = '#b0215f';
/** The bow is as wide as this. The words begin behind it. */
const BOW = 46;

export function ribbon(g: Game, words: T): HTMLElement {
  const el = h('em.sp-ribbon', null, g.tr(words));
  requestAnimationFrame(() => paint(el, drawRibbon));
  return el;
}

/** The loose end with its notch, and the bow over its beginning. */
function drawRibbon(w: number, high: number): string {
  const middle = high / 2;
  const end: P2[] = [
    [BOW * 0.6, middle - 17],
    [w - 5, middle - 21],
    [w - 20, middle],
    [w - 7, middle + 18],
    [BOW * 0.6, middle + 18],
  ];
  const shadow = at(poly(end), INK, 'transform="translate(3 6)"');
  return shadow + at(poly(end), PINK) + edges(end, 4, 8, 3) + drawBow(BOW / 2 + 2, middle);
}

function drawBow(x: number, y: number): string {
  const loop = (side: 1 | -1): P2[] => [
    [x, y],
    [x + 13 * side, y - 23],
    [x + 26 * side, y - 17],
    [x + 24 * side, y + 6],
  ];
  const fold = (side: 1 | -1): P2[] => [
    [x + 4 * side, y - 3],
    [x + 13 * side, y - 13],
    [x + 18 * side, y - 5],
  ];
  const loops = ([-1, 1] as const).map(
    (side) => at(blob(loop(side)), PINK) + at(blob(fold(side)), DARK_PINK) + rim(loop(side), 4),
  );
  const knot: P2[] = [
    [x - 7, y - 8],
    [x + 7, y - 8],
    [x + 7, y + 8],
    [x - 7, y + 8],
  ];
  return loops.join('') + at(blob(knot), PINK) + rim(knot, 4);
}
