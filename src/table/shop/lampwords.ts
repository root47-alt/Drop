/** What a paper says about a lamp: its name, one sentence, its colour, and what it does right now. */
import { COLOUR_NAMES } from '../../content/colours.ts';
import { COUNTER } from '../../content/counter.ts';
import type { T } from '../../engine/i18n.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { houseRule, type HouseRuleId } from '../../rules/houserules.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import { PARTS, type Lamp, type Part, type Run } from '../../rules/model.ts';
import { colourDot, ON_PAPER, signUrl } from '../colours.ts';
import { lampsOf, partsOf } from './matches.ts';
import { nowOf, nowOnTheCounter, stoppedBy, type Now } from './now.ts';
import { inColours } from './paper.ts';
import './lampwords.css';

/** Everything that has to be read before you buy it. `string` is where it hangs, or would hang. */
export function lampWords(g: Game, id: LampId, string: Run, isLarge = false): HTMLElement[] {
  const { name, text } = lampKind(id);
  return [
    h('b.sp-name', null, g.tr(name)),
    h('p', null, ...inColours(g.tr(text))),
    ...(id === 'prism' ? [fourDots(string)] : []),
    ...colourLine(g, id, isLarge),
  ];
}

/** One line about its colour. A clear lamp has none. */
export function colourLine(g: Game, id: LampId, isLarge: boolean): HTMLElement[] {
  const parts = partsOf(id);
  return parts.length ? [itsColour(g, parts, isLarge)] : [];
}

/** The name of its colour, her sign on it, and what it does: this part of her has one more lie. */
function itsColour(g: Game, parts: readonly Part[], isLarge: boolean): HTMLElement {
  const signs = parts.map((part) => h('i', { style: { backgroundImage: signUrl(part) } }));
  if (parts.length === PARTS.length)
    return h('span.sp-colour.every', null, ...signs, h('b', null, g.tr(COUNTER.oneMoreLieEach)));
  const [part] = parts;
  const words = isLarge ? COUNTER.oneMoreLieFor[part] : COUNTER.oneMoreLie;
  // The sign is a word of the sentence. In front of it, it was taken for a dot, and nobody knew whose lie it is.
  const [colour, more] = g.tr(words, { colour: g.tr(COLOUR_NAMES[part]) }).split('{sign}');
  const style = { color: ON_PAPER[part] };
  return h('span.sp-colour', { style }, h('b', null, colour.trim()), ...signs, h('b', null, more.trim()));
}

/** Which of the four colours burn on your string, and which ones are missing. */
function fourDots(run: Run): HTMLElement {
  const burning = new Set(lampsOf(run).flatMap((id) => (id ? partsOf(id) : [])));
  return h('span.sp-dots', null, ...PARTS.map((part) => colourDot(part, burning.has(part))));
}

/** One line about what this lamp does as your string hangs now. Nothing if its sentence says it all. */
export const nowLine = (g: Game, run: Run, socket: number): HTMLElement | null =>
  lineAbout(g, nowOf(run, socket), COUNTER.now);

/** The same for a lamp that Watt still has. */
export const counterLine = (g: Game, run: Run, id: LampId): HTMLElement | null =>
  lineAbout(g, nowOnTheCounter(run, id), COUNTER.onYourString);

/** Her house rule for tomorrow stops this lamp. */
export function stoppedLine(g: Game, run: Run, lamp: Lamp): HTMLElement | null {
  const rule = stoppedBy(run, lamp);
  return rule && warning(notTomorrow(g, rule));
}

export const notTomorrow = (g: Game, rule: HouseRuleId): string =>
  g.tr(COUNTER.notTomorrow, { rule: g.tr(houseRule(rule).name) });

export const warning = (text: string): HTMLElement => h('p.sp-warning', null, text);

const lineAbout = (g: Game, now: Now | null, words: T): HTMLElement | null =>
  now && h('p.sp-now', null, ...inColours(g.tr(words, { what: what(g, now) })));

function what(g: Game, { copies, volts, amps, times }: Now): string {
  const numbers = [volts && `+${volts} V`, amps && `+${amps} A`, times > 1 && `x${times}`];
  const words = [copies && g.tr(lampKind(copies).name), ...numbers].filter(Boolean);
  return words.join(', ') || g.tr(COUNTER.nothing);
}
