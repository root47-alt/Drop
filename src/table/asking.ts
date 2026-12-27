/**
 * The table waits for you.
 * Everything that can be chosen is a button, so mouse, keys and pads all work the same way.
 * Her cards and the lamps are painted on the stage (spots.ts), so the mouse is asked where it is.
 */
import { TABLE } from '../content/table.ts';
import { h } from '../engine/dom.ts';
import type { Key } from '../engine/input.ts';
import type { Pt } from '../engine/stage.ts';
import type { Choice } from '../rules/model.ts';
import { choices } from '../rules/run.ts';
import type { TrickId } from '../rules/tricks.ts';
import { btn } from '../ui/parts.ts';
import { Nav } from '../ui/nav.ts';
import { Aiming } from './aiming.ts';
import type { CardTable } from './cardtable.ts';
import { Looking } from './looking.ts';
import { flickLamp, noUse, tooEarly } from './notnow.ts';
import { pokeHer } from './poking.ts';
import { askAtTheCounter } from './shop.ts';
import { spotsOnCards, spotsOnLamps } from './spots.ts';

export function askForChoice(table: CardTable): Promise<Choice> {
  if (table.run.phase === 'shop') return askAtTheCounter();
  return new Promise((resolve) => new Asking(table, resolve));
}

/** A click that ended the last show is not a choice yet. And before you answer her about the Blackout, you have to have seen that she asks. */
const GRACE_MS = { click: 140, question: 700 };
/** Number keys lift a card. The same number again takes it. */
const CARD_KEYS: readonly Key[] = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7'];

class Asking {
  private readonly possible: Choice[];
  private readonly root = h('div.tb-asking');
  private cards: HTMLElement[] = [];
  private lamps: HTMLElement[] = [];
  private readonly words: HTMLElement[] = [];
  private readonly eyes: Looking;
  private readonly nav: Nav;
  private readonly stopListening: () => void;
  /** From this moment on a choice counts. */
  private countsFrom = performance.now() + GRACE_MS.click;
  /** The button of an open question: do you really want to give this lamp away? */
  private question: HTMLElement | null = null;
  private aiming: Aiming | null = null;

  constructor(
    private readonly table: CardTable,
    private readonly resolve: (choice: Choice) => void,
  ) {
    const { g, hud, run } = table;
    this.possible = choices(run);
    this.eyes = new Looking(table, this.root);
    hud.el.append(this.root);
    if (run.phase === 'word') this.offerWords();
    else this.offerCardsAndLamps();
    this.offerSwitch();
    this.offerTricks();
    this.nav = new Nav(g, hud.el, {
      calm: true,
      first: () => this.middle(),
      rows: () => this.rows(),
      back: () => this.stepBack(),
      key: (key) => this.shortCut(key),
    });
    this.stopListening = g.listen({
      move: (p, touch) => void (!touch && this.look(p)),
      down: (p) => this.press(p),
    });
    g.spot = 'table';
  }

  // ------------------------------------------------------------------ what can be chosen

  private find(test: (choice: Choice) => boolean): Choice | undefined {
    return this.possible.find(test);
  }

  private offerCardsAndLamps(): void {
    this.cards = spotsOnCards(this.table, this.eyes, (card) => this.takeOrAim(card));
    this.lamps = spotsOnLamps(this.table, this.eyes, (socket) => this.pressLamp(socket));
    this.root.append(...this.cards, ...this.lamps);
  }

  private offerSwitch(): void {
    const { meter } = this.table.hud;
    const flip = this.find((choice) => choice.do === 'switch');
    meter.allow(!!flip, flip ? null : () => tooEarly(this.table));
    meter.lever.onclick = () => flip && this.done(flip);
  }

  private pullSwitch(): void {
    const { lever } = this.table.hud.meter;
    if (lever.disabled) tooEarly(this.table);
    else lever.click();
  }

  private offerTricks(): void {
    const { pockets } = this.table.hud;
    pockets.allow(new Set(this.possible.flatMap((c) => (c.do === 'trick' ? [c.trick] : []))));
    pockets.onUse = (trick) => this.pressTrick(trick);
    pockets.onLook = (trick, pocket) => this.eyes.atTrick(trick, pocket);
  }

  private offerWords(): void {
    const { g, hud, words } = this.table;
    if (this.find((choice) => choice.do === 'say')) {
      this.countsFrom = Math.max(this.countsFrom, words.openedAt + GRACE_MS.question);
      words.allow((word) => this.done({ do: 'say', word }));
      this.words.push(...words.buttons);
      hud.say(g.tr(TABLE.sayIt), 'low');
    } else {
      this.countsFrom += GRACE_MS.question;
      hud.say(g.tr(TABLE.onlyTheLetter), 'low');
      const button = btn(g.tr(TABLE.giveUp), () => this.done({ do: 'give up' }), { cls: 'big' });
      button.dataset.perch = 'side'; // The moth of the keyboard would sit on the sentence above.
      this.words.push(button);
      this.root.append(h('div.tb-giveup', null, button));
    }
  }

  private rows(): HTMLElement[][] {
    if (this.question) return [[this.question]];
    if (this.aiming) return [this.aiming.targets(this.cards, this.lamps)];
    const { pockets, meter } = this.table.hud;
    const rows = [this.lamps, this.words, [...this.cards, ...pockets.buttons, meter.lever]];
    return rows.filter((row) => row.length);
  }

  /** The keys begin in the middle of her fan, or of whatever a trick can be pointed at: from there nothing is far away. */
  private middle(): HTMLElement | undefined {
    const row = this.isUndecided ? this.rows()[0] : this.cards;
    return row[Math.floor(row.length / 2)];
  }

  // ------------------------------------------------------------------ looking

  /** The mouse is here. Cards and lamps lie on the canvas, so they have to be asked. */
  private look(p: Pt): void {
    const { run, g } = this.table;
    if (this.question || run.phase === 'word') return;
    const { card, socket } = this.thingAt(p);
    const isThing = card !== null || socket !== null;
    if (card !== null) this.nav.focus(this.cards[card]);
    else if (socket !== null) this.nav.focus(this.lamps[socket]);
    else if (this.nav.el?.classList.contains('tb-spot')) this.leaveFocus();
    g.stage.root.style.cursor = isThing ? 'pointer' : '';
  }

  /** The card or the lamp that lies here. An empty socket is nothing. */
  private thingAt(p: Pt): { card: number | null; socket: number | null } {
    const { fan, strand, run } = this.table;
    const card = fan.at(p);
    const socket = card === null ? strand.hit(p) : -1;
    return { card, socket: run.sockets[socket] ? socket : null };
  }

  private leaveFocus(): void {
    this.nav.focus(null);
    this.eyes.away();
  }

  // ------------------------------------------------------------------ choosing

  private press(p: Pt): boolean {
    if (this.table.run.phase === 'word') return false;
    const { card, socket } = this.thingAt(p);
    if (this.question) this.stepBack();
    else if (card !== null) this.tapCard(card);
    else if (socket !== null) this.pressLamp(socket);
    else if (this.aiming) this.stepBack();
    else {
      this.leaveFocus();
      this.table.lessons.nudge();
      pokeHer(this.table, p);
    }
    return true;
  }

  /** Nothing can hover with a finger: the first tap only looks at a card or a trick. */
  private get isFinger(): boolean {
    return this.table.g.input.mode === 'touch';
  }

  private tapCard(card: number): void {
    if (this.isFinger) this.liftOrTake(card);
    else this.takeOrAim(card);
  }

  private liftOrTake(card: number): void {
    if (this.nav.el === this.cards[card]) this.takeOrAim(card);
    else this.nav.focus(this.cards[card]);
  }

  private takeOrAim(card: number): void {
    if (this.aiming) this.aiming.at({ card });
    else this.done({ do: 'take', card });
  }

  private pressLamp(socket: number): void {
    if (this.aiming) return this.aiming.at({ socket });
    this.nav.focus(this.lamps[socket]); // A finger cannot hover, so its tap opens the paper as well.
    const gift = this.find((choice) => choice.do === 'give' && choice.socket === socket);
    if (gift) this.askForGift(socket, gift);
    else flickLamp(this.table, socket);
  }

  private askForGift(socket: number, gift: Choice): void {
    this.question = this.eyes.askForGift(socket, () => this.done(gift));
    this.nav.focus(this.question, true);
  }

  private pressTrick(trick: TrickId): void {
    const pocket = this.table.hud.pockets.buttons.find((button) => button.dataset.trick === trick);
    const isFirstTap = this.isFinger && !this.aiming && this.nav.el !== pocket;
    if (isFirstTap) this.nav.focus(pocket);
    else this.useTrick(trick);
  }

  private useTrick(trick: TrickId): void {
    const ways = this.possible.filter((choice) => choice.do === 'trick').filter((c) => c.trick === trick);
    const isInHand = this.aiming?.trick === trick;
    if (!ways.length) return noUse(this.table, trick);
    this.stepBack();
    if (isInHand) return;
    if (ways.length === 1) return this.done(ways[0]);
    this.aiming = new Aiming(this.table, trick, ways, this.root, (choice) => this.done(choice));
    this.table.sounds.trickInHand(true);
    if (this.table.g.input.mode === 'keys') this.nav.rest();
  }

  /** Closes the question, puts the trick back, or lets go of what is lifted. */
  private stepBack(): void {
    if (this.aiming) this.table.sounds.trickInHand(false);
    this.aiming?.end();
    this.aiming = null;
    this.question = null;
    this.leaveFocus();
  }

  /** A trick is in your hand, or a paper has asked you something. Esc ends that before it opens the menu. */
  private get isUndecided(): boolean {
    return !!this.aiming || !!this.question;
  }

  /** Keys that need no walking around: 1 to 7 for the cards, F for the switch, E for the tricks. */
  private shortCut(key: Key): boolean {
    const { pockets } = this.table.hud;
    const card = CARD_KEYS.indexOf(key);
    if (card >= 0 && card < this.cards.length) this.liftOrTake(card);
    else if (key === 'light') this.pullSwitch();
    else if (key === 'menu' && this.isUndecided) this.stepBack();
    else if (key === 'trick') this.nav.focus(pockets.buttons.find((button) => !button.disabled));
    else return false;
    return true;
  }

  private done(choice: Choice): void {
    const { g, hud, mood } = this.table;
    if (performance.now() < this.countsFrom) return;
    g.spot = '';
    this.aiming?.end();
    this.eyes.away();
    this.stopListening();
    this.nav.end();
    this.root.remove();
    hud.meter.allow(false);
    hud.pockets.allow(new Set());
    mood.watch(null);
    g.stage.root.style.cursor = '';
    this.resolve(choice);
  }
}
