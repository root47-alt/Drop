/**
 * The table waits for you.
 * Everything that can be chosen is a button, so mouse, keys and pads all work the same way.
 * Her cards and the lamps are painted on the stage: they get invisible buttons, and the mouse is asked where it is.
 */
import { TABLE } from '../content/table.ts';
import { h } from '../engine/dom.ts';
import type { Key } from '../engine/input.ts';
import type { Pt } from '../engine/stage.ts';
import type { Choice, Part } from '../rules/model.ts';
import { choices } from '../rules/run.ts';
import type { TrickId } from '../rules/tricks.ts';
import { btn } from '../ui/parts.ts';
import { Nav } from '../ui/nav.ts';
import { Aiming } from './aiming.ts';
import type { CardTable } from './cardtable.ts';
import { flickLamp, noUse, tooEarly } from './notnow.ts';
import { askAtTheCounter } from './shop.ts';
import { SOCKET_PLACES } from './strand.ts';
import { Tips } from './tips.ts';

export function askForChoice(table: CardTable): Promise<Choice> {
  if (table.run.phase === 'shop') return askAtTheCounter();
  return new Promise((resolve) => new Asking(table, resolve));
}

/** A click that ended the last show is not a choice yet. */
const GRACE_MS = 140;
/** Number keys lift a card. The same number again takes it. */
const CARD_KEYS: readonly Key[] = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7'];

class Asking {
  private readonly possible: Choice[];
  private readonly root = h('div.tb-asking');
  private readonly cards: HTMLElement[] = [];
  private readonly lamps: HTMLElement[] = [];
  private readonly words: HTMLElement[] = [];
  private readonly tips: Tips;
  private readonly nav: Nav;
  private readonly stopListening: () => void;
  private readonly since = performance.now();
  /** The button of an open question: do you really want to give this lamp away? */
  private question: HTMLElement | null = null;
  private aiming: Aiming | null = null;

  constructor(
    private readonly table: CardTable,
    private readonly resolve: (choice: Choice) => void,
  ) {
    const { g, hud, run } = table;
    this.possible = choices(run);
    this.tips = new Tips(g, this.root);
    hud.el.append(this.root);
    if (run.phase === 'word') this.offerWords();
    else this.offerCardsAndLamps();
    this.offerSwitch();
    this.offerTricks();
    this.nav = new Nav(g, hud.el, {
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
    const { fan, strand } = this.table;
    for (let card = 0; card < fan.size; card++) {
      const take = () => this.takeOrAim(card);
      this.cards.push(this.spot(fan.spot(card), take, () => this.lookAtCard(card)));
    }
    SOCKET_PLACES.forEach((_, socket) => {
      const press = () => this.pressLamp(socket);
      this.lamps.push(this.spot(strand.at(socket), press, () => this.lookAtLamp(socket)));
    });
  }

  /** An invisible button over something that is painted on the stage. */
  private spot([x, y]: readonly [number, number], press: () => void, look: () => void): HTMLElement {
    const button = h('button.tb-spot', {
      'data-painted': '',
      style: { left: `${x}px`, top: `${y}px` },
      onclick: press,
    });
    button.addEventListener('pick', look);
    this.root.append(button);
    return button;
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
    pockets.onUse = (trick) => this.useTrick(trick);
    pockets.onLook = (trick, pocket) => {
      this.lookAway();
      this.tips.trick(trick, pocket);
    };
  }

  private offerWords(): void {
    const { g, hud, words } = this.table;
    if (this.find((choice) => choice.do === 'say')) {
      words.allow((word) => this.done({ do: 'say', word }));
      this.words.push(...words.buttons);
      hud.say(g.tr(TABLE.sayIt), 'low');
    } else {
      const button = btn(g.tr(TABLE.giveUp), () => this.done({ do: 'give up' }), { cls: 'big' });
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

  // ------------------------------------------------------------------ looking

  /** The mouse is here. Cards and lamps lie on the canvas, so they have to be asked. */
  private look(p: Pt): void {
    const { fan, strand, run, g } = this.table;
    if (this.question || run.phase === 'word') return;
    const card = fan.at(p);
    const socket = card === null ? strand.hit(p) : -1;
    const isLamp = socket >= 0 && !!run.sockets[socket];
    if (card !== null) this.nav.focus(this.cards[card]);
    else if (isLamp) this.nav.focus(this.lamps[socket]);
    else if (this.nav.el?.classList.contains('tb-spot')) this.leaveFocus();
    g.stage.root.style.cursor = card !== null || isLamp ? 'pointer' : '';
  }

  private leaveFocus(): void {
    this.nav.focus(null);
    this.lookAway();
  }

  /** Nothing is lifted, nothing glows, no paper is open. */
  private lookAway(): void {
    this.table.fan.select(null);
    this.table.strand.point(null);
    this.showSpeakers([]);
    this.tips.hide();
  }

  /** The parts that point at this card glow, in the notebook and on her. */
  private showSpeakers(parts: readonly Part[]): void {
    this.table.hud.slips.light(parts);
    this.table.mood.light(parts);
  }

  private lookAtCard(card: number): void {
    const { fan, mood, sounds } = this.table;
    this.lookAway();
    fan.select(card);
    this.showSpeakers(fan.accusers(card));
    mood.watch(fan.spot(card));
    sounds.lookAtCard();
  }

  private lookAtLamp(socket: number): void {
    const { strand, run, sounds } = this.table;
    const lamp = run.sockets[socket];
    this.lookAway();
    if (!lamp) return;
    strand.point(socket);
    sounds.lookAtLamp(socket);
    this.tips.lamp(lamp, strand.at(socket));
  }

  // ------------------------------------------------------------------ choosing

  private press(p: Pt): boolean {
    const { fan, strand, run } = this.table;
    if (run.phase === 'word') return false;
    const card = fan.at(p);
    if (this.question) this.stepBack();
    else if (card !== null) this.tapCard(card);
    else if (strand.hit(p) >= 0) this.pressLamp(strand.hit(p));
    else this.stepBack();
    return true;
  }

  /** With a finger the first tap only lifts a card, because nothing can hover. */
  private tapCard(card: number): void {
    const byFinger = this.table.g.input.mode === 'touch';
    if (byFinger) this.liftOrTake(card);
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
    const gift = this.find((choice) => choice.do === 'give' && choice.socket === socket);
    if (gift) this.askForGift(socket, gift);
    else flickLamp(this.table, socket);
  }

  /** A lamp is given away for good, so the paper below it asks first. */
  private askForGift(socket: number, gift: Choice): void {
    const { g } = this.table;
    this.nav.focus(this.lamps[socket]);
    this.lookAtLamp(socket);
    this.table.sounds.question();
    this.question = this.tips.ask(g.tr(TABLE.giveLamp), g.tr(TABLE.giveLampWhy), () => this.done(gift));
    this.nav.focus(this.question, true);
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
    const { hud, g, run, sounds } = this.table;
    const wasAiming = !!this.aiming;
    this.aiming?.end();
    this.aiming = null;
    this.question = null;
    this.leaveFocus();
    if (!wasAiming) return;
    sounds.trickInHand(false);
    hud.say(g.tr(run.table.free ? TABLE.freeCard : TABLE.pickCard));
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
    if (performance.now() - this.since < GRACE_MS) return;
    const { g, hud, mood } = this.table;
    g.spot = '';
    this.aiming?.end();
    this.lookAway();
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
