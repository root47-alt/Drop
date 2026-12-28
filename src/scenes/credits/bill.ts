/** The electricity bill of the credits: a long paper, and on it a small drawing for everybody who has used some. */
import type { P3 } from '../../art/brush.ts';
import { kiss } from '../../art/cards.ts';
import type { BillLine } from '../../content/credits.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { whole } from '../../ui/loud.ts';
import { INK, line, svg, wob } from '../../ui/scrawl.ts';
import { PAPER_WIDTH, billPaper, eatenHole } from './paper.ts';

export interface Row {
  id: string;
  el: HTMLElement;
  /** Its middle, counted from the upper edge of the paper. */
  y: number;
}
export interface Bill {
  el: HTMLElement;
  rows: Row[];
  height: number;
}

/** Hangs the bill into `host`, because only what hangs there can be measured. The paper is drawn last, around the words. */
export function hangBill(g: Game, host: HTMLElement, lines: readonly BillLine[]): Bill {
  const watts = lines.reduce((sum, it) => sum + ('who' in it ? (it.watts ?? 0) : 0), 0);
  const rows = lines.map((it, nth): Row => {
    const el = lineOnPaper(g, it, watts);
    // Whoever has printed this had a crooked machine.
    el.style.setProperty('--lean', `${wob(nth + 1, 11) * 0.45}deg`);
    return { id: it.id, el, y: 0 };
  });
  const words = h('div.cr-lines', null, ...rows.map(({ el }) => el));
  const el = h('div.cr-bill', { style: `width:${PAPER_WIDTH}px` }, words);
  host.append(el);
  const height = el.offsetHeight;
  for (const row of rows) row.y = row.el.offsetTop + row.el.offsetHeight / 2;
  el.prepend(h('i.cr-paper', { html: billPaper(height, holesBesideTheWardrobe(rows)) }));
  const plug = rows.find(({ id }) => id === 'plug');
  if (plug) el.append(cable(plug));
  return { el, rows, height };
}

function lineOnPaper(g: Game, it: BillLine, watts: number): HTMLElement {
  if ('head' in it)
    return h(`div.cr-head.${it.id}`, null, h('b', null, g.tr(it.head)), it.id === 'total' && used(watts));
  if ('line' in it) return h(`div.cr-word.${it.id}`, null, ...whole(say(g, it.line)));
  return h(
    'div.cr-item',
    null,
    drawingOf(it.id),
    h(
      'div',
      null,
      h('p', null, h('b', null, g.tr(it.who)), it.watts !== undefined && [h('i.cr-dots'), used(it.watts)]),
      h('span', null, ...whole(say(g, it.what))),
    ),
  );
}
const used = (watts: number): HTMLElement => h('em', null, `${watts} W`);
const say = (g: Game, text: T | string): string => (typeof text === 'string' ? text : g.tr(text));

/** Parts of a drawing that move by themselves lie over it: two notes over the fridge, two drops under the umbrella. */
const MOVING: Record<string, string> = { fridge: 'note', umbrella: 'drop' };

/** Every drawing is a picture, only her mouth is the one that she leaves on other things as well. */
function drawingOf(id: string): HTMLElement {
  const picture = (name: string): HTMLElement =>
    h(`img.the-${name}`, { src: `art/credits/${name}.webp`, alt: '' });
  const box = h('i.cr-drawing');
  if (id === 'mouth') box.append(h('img.the-mouth', { src: kiss().toDataURL(), alt: '' }));
  else box.append(picture(id));
  const moving = MOVING[id];
  if (moving) box.append(picture(moving), picture(moving));
  return box;
}

/** Something has eaten a big hole into the edge next to the wardrobe, and two small ones. */
function holesBesideTheWardrobe(rows: readonly Row[]) {
  const wardrobe = rows.find(({ id }) => id === 'hole');
  if (!wardrobe) return [];
  const { y } = wardrobe;
  return [
    eatenHole(PAPER_WIDTH - 104, y - 28, 50, 3),
    eatenHole(PAPER_WIDTH - 70, y + 48, 16, 5),
    eatenHole(PAPER_WIDTH - 112, y + 76, 11, 8),
  ];
}

/** The cable of the drawn plug leaves the bill and goes where it always goes: to the neighbor. */
function cable({ el }: Row): HTMLElement {
  const drawing = el.querySelector<HTMLElement>('.cr-drawing')!;
  const way = (width: number, aside = 0): P3[] =>
    [
      [290, 0, 1],
      [280, 34, 1],
      [238, 50, 1],
      [196, 36, 1.05],
      [156, 60, 1.08],
      [134, 128, 1.1],
      [66, 152, 1.1],
      [-10, 250, 1.1],
      [-60, 330, 1.1],
    ].map(([x, y, swelling]): P3 => [x + aside, y + aside, width * swelling]);
  return h('i.cr-cable', {
    style: `top:${el.offsetTop + drawing.offsetTop + 104}px`,
    html: svg(
      320,
      330,
      line(way(13), INK, 4) + line(way(6.5, -1), '#7a55c0', 4) + line(way(1.6, -3), '#b9a2ea', 4),
    ),
  });
}

/** Paid with a kiss, right across the total. */
export const kissOfPayment = (): HTMLElement => h('img.cr-paid', { src: kiss().toDataURL(), alt: '' });
