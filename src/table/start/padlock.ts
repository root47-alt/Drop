/** What this player has not earned yet hangs behind this. */
import { h } from '../../engine/dom.ts';
import { INK, line, solid, spot, svg } from '../../ui/scrawl.ts';

export function padlock(): HTMLElement {
  const bow = line(
    [
      [13, 32, 7],
      [13, 14, 7],
      [28, 3, 8],
      [43, 14, 7],
      [43, 32, 7],
    ],
    INK,
    3,
    0.4,
  );
  const body = solid(
    [
      [4, 28],
      [52, 27],
      [54, 62],
      [28, 66],
      [3, 62],
    ],
    '#ffc861',
    '',
    5,
    4,
  );
  const hole =
    spot(28, 43, 5.5, INK, 2) +
    line(
      [
        [28, 44, 5],
        [28, 54, 3],
      ],
      INK,
      3,
    );
  return h('i.sr-lock', { html: svg(58, 70, bow + body + hole) });
}
