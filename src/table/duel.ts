/**
 * You hold the Blackout, and the table waits for a word. There is more to do than to guess: every part of her that has
 * said nothing yet can be paid in the notebook, she can have the lamp she has kissed, and a love letter always works.
 */
import { TABLE } from '../content/table.ts';
import { h } from '../engine/dom.ts';
import { getLang } from '../engine/i18n.ts';
import type { Dir } from '../ui/nav.ts';
import { btn } from '../ui/parts.ts';
import { canTalk, silentAtTheWords } from '../rules/claims.ts';
import type { Choice, Part } from '../rules/model.ts';
import { bribePrice } from '../rules/round.ts';
import type { CardTable } from './cardtable.ts';
import { tooDear } from './notnow.ts';
import { advice, certainty, stakes, waysOut } from './waysout.ts';

/** Nobody gives up by accident: the button comes when you have seen what it is about. */
const GIVE_UP_AFTER_MS = 700;

export class Duel {
  /** What stands in the middle: the two bubbles, or the way to give up. */
  readonly words: HTMLElement[];
  /** The parts of her that can be paid, in the notebook from top to bottom. */
  readonly parts: HTMLElement[];
  /** She would take the lamps in these sockets. */
  readonly gifts: number[];

  constructor(
    private readonly table: CardTable,
    private readonly possible: readonly Choice[],
    private readonly layer: HTMLElement,
    private readonly done: (choice: Choice) => void,
  ) {
    const { run, hud, strand } = table;
    hud.el.classList.add('duel');
    this.gifts = possible.flatMap((choice) => (choice.do === 'give' ? [choice.socket] : []));
    strand.isKissBeating = this.gifts.length > 0;
    this.words = canTalk(run) ? this.offerWords() : this.offerToGiveUp();
    this.parts = canTalk(run) && !run.table.magic.honest ? this.offerParts() : [];
    this.explain();
  }

  private offerWords(): HTMLElement[] {
    const { words } = this.table;
    words.allow((word) => this.done({ do: 'say', word }));
    return words.buttons;
  }

  /** It lies where the second bubble would be, far away from the sign. */
  private offerToGiveUp(): HTMLElement[] {
    const { g } = this.table;
    const button = btn(g.tr(TABLE.giveUp), () => this.done({ do: 'give up' }), { cls: 'big' });
    const place = h('div.tb-giveup', null, button);
    place.inert = true;
    void g.wait(GIVE_UP_AFTER_MS).then(() => (place.inert = false));
    this.layer.append(place);
    return [button];
  }

  /** What a part of her wants now for a word. */
  private get price(): number {
    return bribePrice(this.table.run);
  }

  private offerParts(): HTMLElement[] {
    const { hud, run } = this.table;
    return hud.slips.offer(silentAtTheWords(run), {
      onLook: (part) => this.lookAt(part),
      onLeave: () => this.lookAway(),
      onPress: (part) => this.pay(part),
      price: { dust: this.price, isTooDear: run.dust < this.price },
    });
  }

  // ------------------------------------------------------------------ what the sign says

  /** What is at stake, what her tags mean, and what else you could do. */
  private explain(): void {
    const { g, hud, run, words } = this.table;
    const tr = g.tr.bind(g);
    if (!canTalk(run)) return hud.say(tr(TABLE.onlyTheLetter), 'low');
    const isCertain = run.table.magic.honest;
    const otherWays = advice(waysOut(this.possible), { price: this.price, tr, language: getLang() });
    const more = isCertain ? tr(TABLE.untilYourNextCard) : otherWays;
    hud.say(stakes(run.table, words.learnedTo, tr), 'low', more);
  }

  private lookAway(): void {
    this.table.mood.light([]);
    this.explain();
  }

  /** What this part would do for your dust, or why it will not. */
  private lookAt(part: Part): void {
    const { g, hud, mood, run } = this.table;
    const whatYouHave = run.dust < this.price && g.tr(TABLE.tooDear, { n: run.dust });
    const known = certainty(run.table, part);
    mood.light([part]);
    hud.say(
      g.tr(TABLE.payPart[part], { n: this.price }),
      'low',
      [whatYouHave, known && g.tr(known)].filter(Boolean).join(' '),
    );
  }

  private pay(part: Part): void {
    if (this.table.run.dust >= this.price) return this.done({ do: 'bribe', part });
    this.lookAt(part);
    tooDear(this.table, part);
  }

  // ------------------------------------------------------------------ keys and pads

  /** Nothing is chosen before the first key, and no word is nearer than the other: the arrow decides. */
  start(towards?: Dir): HTMLElement | undefined {
    const letter = this.table.hud.pockets.buttonOf('letter');
    if (!canTalk(this.table.run)) return letter ?? this.words[0];
    const [left, right] = this.words;
    if (towards === 'left') return left;
    if (towards === 'right') return right;
    return towards === 'down' ? (this.parts[0] ?? left) : undefined;
  }

  /** Somebody wants to answer and has chosen nothing yet: both words lean towards you. */
  nod(): void {
    this.table.words.nod();
  }

  end(): void {
    const { hud, strand, words } = this.table;
    words.allow(null);
    hud.slips.withdraw();
    hud.el.classList.remove('duel');
    strand.isKissBeating = false;
  }
}
