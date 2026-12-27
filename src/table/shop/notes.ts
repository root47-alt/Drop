/** Her notes with the house rules for tomorrow. One of them holds. From the third night on there is a second one, and you may take that instead. */
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { houseRule, type HouseRuleId } from '../../rules/houserules.ts';
import type { Run } from '../../rules/model.ts';
import { svg, tape } from '../../ui/scrawl.ts';
import { inColours, keepOnPaper } from './paper.ts';

/** The two change places in this time. */
const SWAP_MS = 230;
/** No paper may hang lower than this, or its last line is out of the picture. */
const LOWEST = 1070;

export class Notes {
  /** In the order of the rules, wherever they lie now. */
  readonly all: readonly HTMLButtonElement[];
  private chosen: number;

  constructor(g: Game, { shop }: Run, take: (note: number) => void) {
    const { notes, chosenNote } = shop!;
    const withRules = notes.filter((rules) => rules.length > 0);
    this.all = withRules.map((rules, note) => oneNote(g, rules, note, () => take(note)));
    this.chosen = chosenNote;
    this.arrange();
  }

  /** The one that you can have instead. */
  get other(): HTMLElement | undefined {
    return this.all.find((_, note) => note !== this.chosen);
  }

  /** The other one holds now. It flies up, over the one that comes down. */
  choose(note: number): void {
    const before = this.all.map(({ offsetTop }) => offsetTop);
    this.chosen = note;
    this.arrange();
    this.all.forEach((el, i) => {
      const zIndex = i === note ? 3 : 0;
      const start = { translate: `0 ${before[i] - el.offsetTop}px`, zIndex };
      el.animate([start, { zIndex }], { duration: SWAP_MS, easing: 'cubic-bezier(.2, 1.3, .4, 1)' });
    });
  }

  private arrange(): void {
    this.all.forEach((el, note) => {
      const isChosen = note === this.chosen;
      el.classList.toggle('chosen', isChosen);
      el.disabled = isChosen;
    });
  }
}

/** The one that holds is taped on. With two house rules on one note there is no room for good advice. */
function oneNote(g: Game, rules: readonly HouseRuleId[], nth: number, take: () => void): HTMLButtonElement {
  const el = h(
    `button.sp-note${rules.length > 1 ? '.two' : ''}`,
    { onclick: take },
    h('em.sp-flag', null, g.tr(SHOP.instead)),
    h('i.sp-tape', { html: svg(96, 28, tape(96, 28, nth + 2)) }),
    ...rules.map((id) => ruleText(g, id)),
    rules.length === 1 && h('p.advice', null, g.tr(houseRule(rules[0]).advice)),
  ) as HTMLButtonElement;
  keepOnPaper(el, 33 + nth);
  el.addEventListener('pick', () => stayInside(el));
  return el;
}

/** A note grows while you look at it. It moves up before it would hang out of the picture. */
function stayInside(el: HTMLElement): void {
  const lowerEdge = el.parentElement!.offsetTop + el.offsetTop + el.offsetHeight;
  el.style.setProperty('--lift', `${Math.min(0, LOWEST - lowerEdge)}px`);
}

function ruleText(g: Game, id: HouseRuleId): HTMLElement {
  const { name, text, dust = 0 } = houseRule(id);
  return h(
    'div.sp-rule',
    null,
    h('b', null, g.tr(name), dust > 0 && h('span.sp-pay', null, `+${dust}`, h('i.sp-jar'))),
    h('p', null, ...inColours(g.tr(text))),
  );
}
