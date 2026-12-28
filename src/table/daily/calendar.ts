/** The sheet of today, torn off a calendar: one sees at a glance that tomorrow brings another one. */
import type { P2 } from '../../art/brush.ts';
import { h } from '../../engine/dom.ts';
import { getLang } from '../../engine/i18n.ts';
import { INK, LIP, area, at, clip, line, poly, ring, spot, svg } from '../../ui/scrawl.ts';
import './calendar.css';

const WIDE = 176;
const HIGH = 196;
/** The red bar with the name of the day. */
const HEAD = 58;

export function calendarSheet(day: string, isFullMoon: boolean): HTMLElement {
  const date = new Date(`${day}T12:00:00`);
  const weekday = date.toLocaleDateString(getLang(), { weekday: 'long' });
  return h(
    'div.da-calendar',
    { html: svg(WIDE, HIGH, sheet(isFullMoon), 'style="overflow:visible"') },
    h('b', null, weekday),
    h('strong', null, String(date.getDate())),
  );
}

function sheet(isFullMoon: boolean): string {
  const outline: P2[] = [
    [3, 5],
    [WIDE - 5, 2],
    [WIDE - 2, HIGH - 8],
    [WIDE * 0.55, HIGH - 3],
    [5, HIGH - 6],
  ];
  const shape = poly(outline);
  const head = area(
    [
      [-8, -8],
      [WIDE + 8, -8],
      [WIDE + 8, HEAD - 3],
      [WIDE * 0.5, HEAD + 2],
      [-8, HEAD - 1],
    ],
    LIP,
    false,
  );
  const shadow = `<g transform="translate(5 11)" opacity=".5">${at(shape, INK)}</g>`;
  const edge = outline.map((from, nth) => {
    const to = outline[(nth + 1) % outline.length];
    return line(
      [
        [from[0], from[1], 6],
        [to[0], to[1], 5],
      ],
      INK,
      nth + 2,
    );
  });
  return (
    shadow + at(shape, '#fff3dc') + clip(shape, (isFullMoon ? moon() : '') + head) + edge.join('') + rings()
  );
}

/** Behind the number. */
const moon = (): string =>
  spot(WIDE / 2, 126, 58, '#ffd45c', 4) + spot(64, 108, 9, '#f0b93a', 2) + spot(116, 146, 12, '#f0b93a', 7);

/** Two rings held it. */
const rings = (): string => [46, 128].map((x, nth) => ring(x, 4, 10, 6, INK, nth + 3)).join('');
