/** The parts of the electricity bill that only stand there: its head, the nights of the run, and the table of her lies. */
import { BILL } from '../../content/bill.ts';
import { RESULT, START } from '../../content/frame.ts';
import { CAN_BE_WON, NIGHTS_HERE } from '../../edition.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { lastNightOf } from '../../rules/books.ts';
import { PARTS, type Part, type Run } from '../../rules/model.ts';
import { stringKind } from '../../rules/strings.ts';
import { lettering } from '../../ui/parts.ts';
import { INK, line, ring, spot, svg } from '../../ui/scrawl.ts';
import { signUrl } from '../colours.ts';
import { watts } from '../numbers.ts';
import { nightsWonIn } from './nightswon.ts';

export const LOST_RED = '#d9155a';

export function headOf(g: Game, { start, tariff }: Run): HTMLElement {
  const string = g.tr(stringKind(start).name);
  const withWhat = CAN_BE_WON ? `${string}, ${g.tr(START.tariff, { n: tariff })}` : string;
  return h(
    'header',
    null,
    h('h2', null, lettering(g.tr(RESULT.bill), 4, 0.6)),
    h('p.one-line', null, withWhat),
  );
}

/** The moons of all nights, and below them how far you came and what was missing. */
export function nightsOf(g: Game, run: Run): HTMLElement {
  const night = g.tr(RESULT.night, { n: lastNightOf(run) });
  return h(
    'section.fr-nights',
    null,
    moonsOf(run, NIGHTS_HERE),
    h('div.fr-howfar', null, h('strong', null, night), missing(g, run)),
  );
}

/** One for each of so many nights: full if it was won, crossed out if not, and pale if it is still ahead. */
export function moonsOf(run: Run, nights: number): HTMLElement {
  const last = lastNightOf(run);
  const won = nightsWonIn(run);
  const moons = Array.from({ length: nights }, (_, night) =>
    moon(night < won ? 'won' : night < last ? 'lost' : 'ahead', night),
  );
  return h('span.fr-moons', { html: moons.join('') });
}

/** Whoever gave up does not want to know. */
function missing(g: Game, { phase, gaveUp, limit, head }: Run): HTMLElement | null {
  if (phase !== 'lost' || gaveUp) return null;
  return h('span', null, g.tr(RESULT.short, { watts: watts(Math.ceil(limit - head)) }));
}

/** Her four signs, and below each of them how often you caught it lying and how often it fooled you. Null: there is nothing to tell yet. */
export function liesOf(g: Game, { stats }: Run, fooled: Record<Part, number>): HTMLElement | null {
  if (!PARTS.some((part) => stats.caught[part] || fooled[part])) return null;
  const signs = PARTS.map((part) => h('i.fr-part', { style: { backgroundImage: signUrl(part) } }));
  const numbers = (of: Record<Part, number>): HTMLElement[] =>
    PARTS.map((part) => h(`b${of[part] ? '' : '.zero'}`, null, String(of[part])));
  return h(
    'section.fr-lies',
    null,
    ...[h('span', null, g.tr(BILL.herLies)), ...signs],
    ...[h('span', null, g.tr(BILL.caught)), ...numbers(stats.caught)],
    ...[h('span', null, g.tr(BILL.fooled)), ...numbers(fooled)],
    stats.longestRow > 1 &&
      h('span.wide', null, h('b', null, String(stats.longestRow)), g.tr(BILL.longestRow)),
  );
}

function moon(state: 'won' | 'lost' | 'ahead', seed: number): string {
  const middle = 28;
  const face =
    state === 'won'
      ? spot(middle, middle, 21, INK, seed) + spot(middle, middle, 16, '#ffd45c', seed + 3)
      : ring(middle, middle, 18, state === 'lost' ? 6 : 4, INK, seed + 5);
  const cross = line(
    [
      [8, 46, 5],
      [28, 27, 9],
      [50, 9, 4],
    ],
    LOST_RED,
    seed,
  );
  return svg(56, 56, face + (state === 'lost' ? cross : ''), state === 'ahead' ? 'opacity=".32"' : '');
}
