/** One stroke of ink over the whole width of the screen, along its lower edge. Whatever is said over a painting stands on it. */
import { h } from '../../engine/dom.ts';
import type { P2 } from '../../art/brush.ts';
import { INK, area, drift, line, svg } from '../../ui/scrawl.ts';
import './inkband.css';

const WIDE = 2000;
/** Above the stroke there is room for the loose hairs of the brush. */
const HAIRS_HIGH = 24;
const STEP = 50;
/** How far to the right each hair begins, how long it is, how high above the stroke it runs, and how thick it is. */
const HAIRS: readonly (readonly [number, number, number, number])[] = [
  [60, 420, 9, 5],
  [540, 250, 14, 3],
  [760, 520, 8, 5],
  [1240, 180, 16, 3],
  [1330, 380, 9, 4],
  [1660, 290, 13, 5],
];

/** `high`: how much of the screen it covers. */
export function inkBand(high: number): HTMLElement {
  const edge = Array.from({ length: WIDE / STEP + 1 }, (_, i): P2 => [
    i * STEP,
    HAIRS_HIGH + drift(i * 0.62, 3) * 4,
  ]);
  const foot = high + HAIRS_HIGH;
  const stroke = area([...edge, [WIDE, foot], [0, foot]], INK, false);
  return h('div.inkband', { html: svg(WIDE, foot, stroke + HAIRS.map(hair).join('')) });
}

function hair([x, long, above, thick]: readonly [number, number, number, number], nth: number): string {
  const y = HAIRS_HIGH - above;
  return line(
    [
      [x, y + 3, thick * 0.3],
      [x + long * 0.45, y, thick],
      [x + long, y + 2, thick * 0.2],
    ],
    INK,
    nth + 2,
  );
}
