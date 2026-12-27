/** What a paper says about a lamp: its name, one sentence, its colour, and what it does right now. */
import { COLOUR_NAMES, EVERY_COLOUR } from '../../content/colours.ts';
import { COUNTER } from '../../content/counter.ts';
import type { T } from '../../engine/i18n.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import { PARTS, type Part, type Run } from '../../rules/model.ts';
import { colourDot, ON_PAPER, signUrl } from '../colours.ts';
import { lampsOf, partsOf } from './matches.ts';
import { nowOf, type Now } from './now.ts';
import { inColours } from './paper.ts';
import './lampwords.css';

/** Everything that has to be read before you buy it. `string` is where it hangs, or would hang. */
export function lampWords(g: Game, id: LampId, string: Run): HTMLElement[] {
  const { name, text } = lampKind(id);
  const parts = partsOf(id);
  return [
    h('b.sp-name', null, g.tr(name)),
    h('p', null, ...inColours(g.tr(text))),
    ...(id === 'prism' ? [fourDots(string)] : []),
    ...(parts.length ? [itsColour(g, parts)] : []),
  ];
}

/** Her sign on its colour, the name of the colour, and what it does: this part of her tells one more lie. */
function itsColour(g: Game, parts: readonly Part[]): HTMLElement {
  const isEvery = parts.length === PARTS.length;
  const words = isEvery
    ? g.tr(COUNTER.oneMoreLieEach, { colour: g.tr(EVERY_COLOUR) })
    : g.tr(COUNTER.oneMoreLie, { colour: g.tr(COLOUR_NAMES[parts[0]]) });
  const signs = parts.map((part) => h('i', { style: { backgroundImage: signUrl(part) } }));
  return h(
    `span.sp-colour${isEvery ? '.every' : ''}`,
    { style: { color: isEvery ? '' : ON_PAPER[parts[0]] } },
    ...signs,
    h('b', null, words),
  );
}

/** Which of the four colours burn on your string, and which ones are missing. */
function fourDots(run: Run): HTMLElement {
  const burning = new Set(lampsOf(run).flatMap((id) => (id ? partsOf(id) : [])));
  return h('span.sp-dots', null, ...PARTS.map((part) => colourDot(part, burning.has(part))));
}

/** One line about what this lamp does as your string hangs now. Nothing if its sentence says it all. */
export function nowLine(g: Game, run: Run, socket: number, words: T): HTMLElement | null {
  const now = nowOf(run, socket);
  return now && h('p.sp-now', null, ...inColours(g.tr(words, { what: what(g, now) })));
}

function what(g: Game, { copies, volts, amps }: Now): string {
  if (copies === null) return g.tr(COUNTER.nothing);
  const numbers = [volts && `+${volts} V`, amps && `+${amps} A`].filter(Boolean);
  if (copies) return [g.tr(lampKind(copies).name), ...numbers].join(', ');
  return numbers.join(', ') || '+0 A';
}
