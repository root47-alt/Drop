/**
 * The table waits for you.
 * Everything that can be chosen is a button, so mouse, keys and pads all work the same way.
 * Her cards and the lamps are painted on the stage, with buttons that nobody sees over them (spots.ts, mouse.ts).
 */
import { h } from '../engine/dom.ts';
import type { Pt } from '../engine/stage.ts';
import type { Choice } from '../rules/model.ts';
import { choices } from '../rules/run.ts';
import type { TrickId } from '../rules/tricks.ts';
import type { Nav } from '../ui/nav.ts';
import { Aiming } from './aiming.ts';
import type { CardTable } from './cardtable.ts';
import { Doubt } from './doubt.ts';
import { Duel } from './duel.ts';
import { Keys, type Waiting } from './keys.ts';
import { Looking } from './looking.ts';
import { Mouse } from './mouse.ts';
import { flickLamp, noUse, tooEarly } from './notnow.ts';
import { askToCallItANight, leaveOpen } from './pause/callitanight.ts';
import { pokeHer } from './poking.ts';
import { askAtTheCounter } from './shop.ts';
import { Spots } from './spots.ts';

/** Before a round there is a scene, or the card of the night. Whoever still hurries that has not seen one of her cards yet. */
const NEW_ROUND_MS = 700;

export function askForChoice(table: CardTable): Promise<Choice> {
  if (table.run.phase === 'shop') return askAtTheCounter();
  return new Promise((resolve) => new Asking(table, resolve));
}

class Asking implements Waiting {
  readonly spots: Spots;
  /** A question on a paper, or a trick in your hand. */
  readonly doubt = new Doubt();
  /** You hold the Blackout. */
  readonly duel: Duel | null = null;
  private readonly possible: Choice[];
  private readonly root = h('div.tb-asking');
  private readonly eyes: Looking;
  private readonly keys: Keys;
  private readonly nav: Nav;
  private readonly mouse: Mouse;
  private readonly stopListening: () => void;

  constructor(
    private readonly table: CardTable,
    private readonly resolve: (choice: Choice) => void,
  ) {
    const { g, hud, run } = table;
    this.possible = choices(run);
    hud.el.append(this.root);
    this.eyes = new Looking(table, this.root);
    this.spots = this.offerCardsAndLamps();
    this.offerSwitch();
    this.offerTricks();
    this.offerTheWayOut();
    this.keys = new Keys(table, this);
    this.nav = this.keys.nav;
    this.mouse = new Mouse(table, this.spots, this.nav);
    if (run.phase === 'word') this.duel = this.offerWords();
    else if (!run.table.pairs) this.nav.grace.beginUntilAimed(NEW_ROUND_MS);
    leaveOpen((choice) => this.done(choice));
    this.stopListening = g.listen({
      move: (p, touch) => void (!touch && this.look(p)),
      down: (p) => this.press(p),
    });
    g.spot = 'table';
    // The mouse may lie on one of her new cards already. Everything else waits until it moves: often it still rests on
    // the switch, and a note about that would hide the paper that has something to teach.
    if (g.input.mode === 'mouse' && this.isOnCard(g.input.p)) this.look(g.input.p);
    if (g.input.mode === 'keys') this.goBackToTheCard();
  }

  // ------------------------------------------------------------------ what can be chosen

  private find(test: (choice: Choice) => boolean): Choice | undefined {
    return this.possible.find(test);
  }

  private offerCardsAndLamps(): Spots {
    const spots = new Spots(this.table, {
      onCard: (card) => this.lookAtCard(card),
      onLamp: (socket) => this.eyes.atLamp(socket),
      onPicture: (picture) => this.eyes.atPicture(picture),
      onThing: (thing) => this.eyes.atThing(thing),
      onLeave: () => this.lookAway(),
      onPressCard: (card) => this.takeOrAim(card),
      onPressLamp: (socket) => this.pressLamp(socket),
      onPressInVain: () => this.eyes.nod(),
    });
    this.root.append(...spots.all);
    return spots;
  }

  private offerSwitch(): void {
    const { meter } = this.table.hud;
    const isPossible = !!this.find((choice) => choice.do === 'switch');
    meter.allow(isPossible, isPossible ? null : () => tooEarly(this.table));
    meter.onFlip = () => this.pressSwitch();
    meter.onLook = () => this.eyes.atSwitch();
    meter.onLeave = () => this.lookAway();
  }

  private offerTricks(): void {
    const { pockets } = this.table.hud;
    pockets.allow(new Set(this.possible.flatMap((c) => (c.do === 'trick' ? [c.trick] : []))));
    pockets.onUse = (trick) => this.pressTrick(trick);
    pockets.onLook = (trick, pocket) => this.eyes.atTrick(trick, pocket);
    pockets.onLeave = () => this.lookAway();
  }

  /** Nobody has to sit through a night that is lost. But it costs something, so a window asks first. */
  private offerTheWayOut(): void {
    const { g, run, hud } = this.table;
    const { wayOut } = hud.meter;
    wayOut.allow(!!this.find((choice) => choice.do === 'call it a night'));
    wayOut.onPress = async () => {
      if (await askToCallItANight(g, run)) this.done({ do: 'call it a night' });
    };
  }

  private offerWords(): Duel {
    this.nav.grace.begin(this.table.words.untilSeen);
    return new Duel(this.table, this.possible, this.root, (choice) => this.done(choice));
  }

  // ------------------------------------------------------------------ mouse and finger

  private look(p: Pt): void {
    if (this.doubt.isQuestion) return;
    const thing = this.mouse.look(p);
    if (thing) return;
    if (this.doubt.aiming) this.doubt.aiming.lookAtHer(p);
    else if (!this.nav.el) this.eyes.wander(p);
  }

  /** In the first run the sign on the table helps with a card that has more than one tag. */
  private lookAtCard(card: number): void {
    this.eyes.atCard(card);
    if (this.table.run.gentle && !this.doubt.isOpen) this.eyes.explainTags(card);
  }

  private isOnCard(p: Pt): boolean {
    const thing = this.spots.at(p);
    return !!thing && this.spots.cards.includes(thing);
  }

  private press(p: Pt): boolean {
    const thing = this.mouse.thingAt(p);
    const { aiming, isQuestion } = this.doubt;
    if (!thing && !this.doubt.isOpen) this.table.lessons.clickedAt(p);
    if (isQuestion) this.stepBack();
    else if (thing) this.tap(thing);
    else if (aiming) aiming.pressHer(p) || this.stepBack();
    else if (this.duel) return false;
    else {
      this.nav.focus(null);
      if (this.isFinger) this.eyes.wander(p);
      this.eyes.nod();
      pokeHer(this.table, p);
    }
    return true;
  }

  /** Nothing can hover with a finger: the first tap only looks at a card or a trick. */
  private get isFinger(): boolean {
    return this.table.g.input.mode === 'touch';
  }

  /** With keys you still stand on the card that your trick has just told you about. But nobody wants to take the Blackout. */
  private goBackToTheCard(): void {
    const { trickOn, run } = this.table;
    if (trickOn !== null && run.table.fan[trickOn]?.picture) this.nav.focus(this.spots.cards[trickOn], true);
  }

  /** One of the painted things. A finger lifts a card before it takes it. */
  private tap(thing: HTMLElement): void {
    if (this.isFinger && this.spots.cards.includes(thing)) this.keys.liftOrPress(thing);
    else thing.click();
  }

  // ------------------------------------------------------------------ choosing

  private takeOrAim(card: number): void {
    const { aiming } = this.doubt;
    if (aiming) aiming.at({ card });
    else this.done({ do: 'take', card });
  }

  readonly flip = (): void => this.done({ do: 'switch' });

  /** The arrows lead from her last card to the switch, and then one step too many would end the round. So they are asked. */
  private pressSwitch(): void {
    const { g } = this.table;
    if (g.input.mode === 'keys') this.ask(this.eyes.askToFlip(this.flip));
    else this.flip();
  }

  private pressLamp(socket: number): void {
    const { aiming } = this.doubt;
    if (aiming) return aiming.at({ socket });
    this.nav.focus(this.spots.lamps[socket]); // A finger cannot hover, so its tap opens the paper as well.
    const gift = this.find((choice) => choice.do === 'give' && choice.socket === socket);
    if (gift) this.ask(this.eyes.askForGift(socket, () => this.done(gift)));
    else flickLamp(this.table, socket);
  }

  private pressTrick(trick: TrickId): void {
    const pocket = this.table.hud.pockets.buttonOf(trick);
    const isFirstTap = this.isFinger && !this.doubt.aiming && this.nav.el !== pocket;
    if (isFirstTap) this.nav.focus(pocket);
    else this.useTrick(trick);
  }

  private useTrick(trick: TrickId): void {
    const ways = this.possible.filter((choice) => choice.do === 'trick').filter((c) => c.trick === trick);
    const isInHand = this.doubt.aiming?.trick === trick;
    if (!ways.length) return noUse(this.table, trick);
    if (this.doubt.isOpen) this.stepBack();
    if (isInHand) return;
    const use = (): void => this.done(ways[0]);
    if (ways.length > 1) this.aim(new Aiming(this.table, trick, ways, (choice) => this.done(choice)));
    else if (this.table.g.input.mode === 'keys') this.ask(this.eyes.askToUse(use));
    else use();
  }

  private aim(aiming: Aiming): void {
    this.doubt.aim(aiming, this.nav.el);
    this.table.sounds.trickInHand(true);
    if (this.table.g.input.mode === 'keys') this.nav.rest();
  }

  /** The paper that is open has asked something, and waits for your yes. */
  private ask(yes: HTMLElement): void {
    this.doubt.ask(yes, this.nav.el);
    this.nav.focus(yes, true);
    this.nav.grace.begin();
  }

  /** Closes the question, or puts the trick back. With keys you are where you were before. */
  readonly stepBack = (): void => {
    const { sounds, g } = this.table;
    if (this.doubt.aiming) sounds.trickInHand(false);
    const before = this.doubt.end();
    this.lookAway();
    this.nav.focus(g.input.mode === 'keys' ? before : null);
  };

  /** Nobody looks at anything any more, unless a paper waits for an answer. */
  private lookAway(): void {
    if (!this.doubt.isQuestion) this.eyes.away();
  }

  private done(choice: Choice): void {
    const { g, hud, mood } = this.table;
    if (!this.nav.grace.counts()) return;
    g.spot = '';
    leaveOpen(null);
    this.stopListening();
    this.doubt.end();
    this.keys.end();
    this.mouse.end();
    this.duel?.end();
    this.eyes.away();
    this.root.remove();
    this.table.trickOn = choice.do === 'trick' ? (choice.card ?? null) : null;
    hud.meter.allow(false);
    hud.meter.wayOut.allow(false);
    hud.pockets.allow(new Set());
    mood.watch(null);
    this.resolve(choice);
  }
}
