/**
 * Her two notes for tomorrow, side by side on the counter. Each says all that it changes: its house rules, how much light she can take with them, and the dust that you get for it.
 * Each has its own place. When you take the other one, only the tick moves.
 */
import { COUNTER } from '../../content/counter.ts';
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { houseRule, type HouseRuleId } from '../../rules/houserules.ts';
import type { Run } from '../../rules/model.ts';
import { dustWith, limitWith } from '../../rules/night.ts';
import { at, edges, line, PAPER, PINK, poly, svg } from '../../ui/scrawl.ts';
import { watts } from '../numbers.ts';
import { inColours, keepOnPaper } from './paper.ts';
import { onScrap } from './scrap.ts';
import './notes.css';

/** The side of the box for the tick. */
const BOX = 58;
/** Paper in the colour of moth dust: what is written on it is yours. */
const DUST = '#d3f0c4';

export class Notes {
  readonly el = h('div.sp-notes');
  /** Empty on the first evenings: she has no house rules yet. */
  readonly all: readonly HTMLButtonElement[];

  constructor(g: Game, run: Run, take: (note: number) => void) {
    const { notes, chosenNote } = run.shop!;
    const hasRules = notes.some((rules) => rules.length > 0);
    this.all = hasRules ? notes.map((_, note) => oneNote(g, run, note, () => take(note))) : [];
    this.el.append(...this.all);
    if (this.all.length > 1) this.el.append(orSign(g));
    this.choose(chosenNote);
  }

  /** This one holds now. */
  choose(note: number): void {
    this.all.forEach((el, i) => {
      el.classList.toggle('chosen', i === note);
      el.setAttribute('aria-pressed', String(i === note));
    });
  }
}

/** Good advice only stands on a note with a single house rule. Two of them fill the paper. */
function oneNote(g: Game, run: Run, note: number, take: () => void): HTMLButtonElement {
  const rules = run.shop!.notes[note];
  const isTheOnlyOne = run.shop!.notes.length === 1;
  const dust = dustWith(run, rules);
  const el = h(
    `button.sp-note${rules.length > 1 ? '.two-rules' : ''}`,
    { onclick: take, disabled: isTheOnlyOne, 'data-perch': 'middle' },
    h('i.sp-tick', { html: tickBox(note) }),
    dust > 0 && reward(dust, note),
    ...rules.map((id) => ruleText(g, id)),
    rules.length === 1 && h('p.advice', null, g.tr(houseRule(rules[0]).advice)),
    limitLine(g, limitWith(run, rules)),
  ) as HTMLButtonElement;
  keepOnPaper(el, 33 + note);
  return el;
}

function ruleText(g: Game, id: HouseRuleId): HTMLElement {
  const { name, text, limit } = houseRule(id);
  const words = limit ? withoutLastSentence(g.tr(text)) : g.tr(text);
  return h('div.sp-rule', null, h('b', null, g.tr(name)), ' ', h('p', null, ...inColours(words)));
}

/** The last sentence of these house rules says how much she can take. Here stands the number itself. */
const withoutLastSentence = (text: string): string =>
  text
    .split(/(?<=[.!?])\s+/)
    .slice(0, -1)
    .join(' ');

/** How much light she can take on that night. */
export const limitLine = (g: Game, limit: number): HTMLElement =>
  h('p.sp-limit', null, h('span', null, g.tr(SHOP.sheCanTake)), h('b', null, watts(limit)));

/** What you get for daring it, on a scrap at its corner. */
function reward(dust: number, note: number): HTMLElement {
  const scrap = h('span.sp-reward', null, `+${dust}`, h('i.sp-jar'));
  onScrap(scrap, 51 + note, DUST);
  return scrap;
}

function orSign(g: Game): HTMLElement {
  const sign = h('b.sp-or', null, g.tr(COUNTER.or));
  onScrap(sign, 12);
  return sign;
}

/** An empty box in ink. The tick of the chosen note stands in it and shoots over its corner. */
function tickBox(note: number): string {
  const corners: [number, number][] = [
    [6, 9],
    [BOX - 11, 6],
    [BOX - 8, BOX - 9],
    [8, BOX - 7],
  ];
  const tick = line(
    [
      [12, 27, 5],
      [25, 43, 11],
      [36, 24, 9],
      [BOX + 4, -6, 3],
    ],
    PINK,
    note + 3,
    0.7,
  );
  return svg(
    BOX,
    BOX,
    at(poly(corners), PAPER) + edges(corners, 5, note + 8, 5) + `<g class="mark">${tick}</g>`,
  );
}
