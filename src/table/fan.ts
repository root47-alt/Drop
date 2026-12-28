/** The cards in her hands. The card with number i lies at place i, counted from the left. */
import type { Sym } from '../game/duel.ts';
import type { Game } from '../game.ts';
import { Spring } from '../engine/ease.ts';
import type { Pt } from '../engine/stage.ts';
import type { Card, Claim, Part, Round, Slips } from '../rules/model.ts';
import type { CardView, Grasp } from '../scenes/world.ts';
import { CornerPictures } from './corners.ts';
import type { TableSounds } from './sounds.ts';
import type { TagPictures, Verdict } from './tags.ts';

const FIRST_ID = 100;
/** A real fan: the cards lie on each other and turn round one point just below them, where her hands are. */
const GRASP: Grasp = { radius: 250, growth: 0, step: 0.205, angle: 1.34, onTable: true };
/** Where a card lies after you have taken it. */
const MIDDLE = { x: 960, y: 722, size: 1.24 } as const;
/** The Blackout stays between her fingers until the word is said, low enough to leave her face free. */
const HELD = { x: 960, y: 756, size: 1.14 } as const;
/** So far above the fan you still hit a card (World.cardAt), because a lifted one reaches up there. */
const ABOVE = 56;

const isHers = (id: number): boolean => id >= FIRST_ID && id < FIRST_ID + 100;
const symbolOf = (card: Card): Sym => card.picture?.id ?? 'blackout';

/** Which part a tag belongs to, so that it can be found again. */
interface PartTag {
  part: Part;
  card: number;
}

export class Fan {
  private pointing: PartTag[] = [];
  private readonly corners: CornerPictures;
  /** The card you have just taken, as long as it lies in the middle. */
  taken: CardView | null = null;

  constructor(
    private readonly g: Game,
    private readonly tags: TagPictures,
    private readonly sounds: TableSounds,
  ) {
    g.world.grasp = GRASP;
    this.corners = new CornerPictures(g.gfx, g.world.art.face);
  }

  private get world() {
    return this.g.world;
  }

  get size(): number {
    return this.world.hers.length;
  }

  view(card: number): CardView {
    return this.world.cards.get(FIRST_ID + card)!;
  }

  /** Puts these cards into her hands at once. */
  lay(cards: readonly Card[]): void {
    const places = this.world.hers.map((id) => this.world.cards.get(id)!);
    this.clear();
    cards.forEach((card, place) => {
      const view = this.world.add({ id: FIRST_ID + place, sym: symbolOf(card), bow: false }, 'lumi');
      const before = places[place] ?? places.at(-1);
      if (before) view.jump(before.x.x, before.y.x, before.r.x, before.s.x);
      else view.jump(960, 700, 0, 0.6);
      if (card.open) this.show(view);
      view.flip.snap(view.flip.to);
      this.world.hers.push(view.id);
    });
    this.world.layout();
  }

  clear(): void {
    for (const id of this.world.cards.keys()) if (isHers(id)) this.world.cards.delete(id);
    this.world.hers.length = 0;
    this.world.selected = -1;
    this.pointing = [];
  }

  /** She lets go of all of them, and they flutter off the table. */
  scatter(): void {
    const { hers, cards } = this.world;
    for (const id of hers) {
      const view = cards.get(id)!;
      view.zone = 'fly';
      view.tags = [];
      view.to(view.x.x + (Math.random() - 0.5) * 900, 1330, (Math.random() - 0.5) * 5, view.s.x);
      view.y.kick(-900 - Math.random() * 700);
    }
    hers.length = 0;
    this.pointing = [];
  }

  /** New cards flutter into her hands. */
  async deal(cards: readonly Card[]): Promise<void> {
    this.clear();
    this.world.lumi.hands = 'cards';
    this.sounds.deal();
    this.lay(cards);
    this.world.pack();
    await this.g.wait(220);
    this.world.layout();
    await this.g.wait(260);
  }

  /** She shuffles, so quickly that nobody can follow. */
  async shuffle(cards: readonly Card[]): Promise<void> {
    const { world, g } = this;
    this.select(null);
    this.sounds.shuffle();
    for (const side of [0, 1, 2]) {
      world.pack(side);
      await g.wait(70);
    }
    this.lay(cards);
    world.pack(3);
    await g.wait(70);
    world.layout();
    await g.wait(150);
  }

  /** The card under the pointer, or null. Above the fan is her mouth, unless a card is lifted there already. */
  at(p: Pt): number | null {
    const { world } = this;
    const id = world.cardAt(p, 'hers');
    const isAboveTheFan = world.cardAt({ x: p.x, y: p.y - ABOVE }, 'hers') < 0;
    if (id < 0 || (isAboveTheFan && id !== world.selected)) return null;
    return id - FIRST_ID;
  }

  /** The mouse lies on her cards: they do not move away from under it, however much the rest of her sways. */
  keepStill(on: boolean): void {
    this.world.isFanStill = on;
  }

  /** The middle of the strip of a card that shows. */
  spot(card: number): [number, number] {
    return this.world.cardSpot(FIRST_ID + card);
  }

  select(card: number | null): void {
    const id = card === null ? -1 : FIRST_ID + card;
    if (this.world.selected === id) return;
    this.world.selected = id;
    this.world.layout();
    this.eachTag((tag, k) => {
      k.to = tag.card === card ? 1.22 : 1;
    });
  }

  // ------------------------------------------------------------------ tags

  /** These parts are about to point. A card that gets a tag shows more of itself, so that the tag will lie on it alone. */
  makeRoom(claims: readonly { card: number }[]): void {
    for (let card = 0; card < this.size; card++)
      this.view(card).tagged = claims.filter((claim) => claim.card === card).length;
    this.world.layout();
  }

  /** This part of her points at the card. Several parts on one card are clipped together: all of them lie, or none. */
  tag({ part, card }: Omit<Claim, 'lie'>, slips: Slips): void {
    const view = this.view(card);
    this.pointing.push({ part, card });
    view.tags.push({ tex: this.tags.open(part, slips), k: new Spring(2.2, 1, 300, 0.55) });
    view.clip = this.tags.clip;
  }

  /** The tags show what they were: a lie or the truth. */
  judge(claims: readonly Claim[]): void {
    this.eachTag((tag, k, view, index) => {
      const claim = claims.find(({ part, card }) => part === tag.part && card === tag.card);
      if (!claim) return;
      const verdict: Verdict = claim.lie ? 'lie' : 'truth';
      view.tags[index].tex = this.tags.judged(tag.part, verdict);
      k.kick(5);
    });
  }

  /** Takes away the tags of parts that do not point there any more. Returns the claims that need a new tag. */
  keepTags(claims: readonly Omit<Claim, 'lie'>[]): Omit<Claim, 'lie'>[] {
    const isStill = (tag: PartTag): boolean =>
      claims.some(({ part, card }) => part === tag.part && card === tag.card);
    const gone = this.pointing.filter((tag) => !isStill(tag));
    for (const tag of gone.reverse()) this.untag(tag);
    return claims.filter(({ part }) => !this.pointing.some((tag) => tag.part === part));
  }

  private untag(tag: PartTag): void {
    const onTheCard = this.pointing.filter(({ card }) => card === tag.card);
    this.view(tag.card).tags.splice(onTheCard.indexOf(tag), 1);
    this.pointing.splice(this.pointing.indexOf(tag), 1);
  }

  /** You may look at this card: it stays open until she shuffles. */
  open(card: number): void {
    this.show(this.view(card));
  }

  private show(view: CardView): void {
    view.open = true;
    view.flip.to = 1;
    view.corner = this.corners.of(view.sym);
  }

  /** She has to hold this card up, big and open, so that you can have a good look. Then it goes back to its place. */
  async holdUp(card: number, ms: number): Promise<void> {
    const view = this.view(card);
    this.select(null);
    view.jump(...this.world.cardPos(view.id), view.r.x, view.s.x);
    view.zone = 'held';
    view.z = 200;
    view.to(HELD.x, HELD.y, 0, HELD.size);
    this.open(card);
    await this.g.wait(ms);
    this.world.layout();
  }

  /** She turns all of them round, one after another: this is what you did not dare to take. */
  async turnOver(): Promise<void> {
    this.sounds.turnFan(this.size);
    for (let card = 0; card < this.size; card++) {
      const view = this.view(card);
      this.open(card);
      view.hot = view.sym === 'blackout' ? 1 : 0;
      await this.g.wait(40);
    }
  }

  /** Her bow jumps to this card, or to none. */
  tieBow(card: number | null): void {
    for (let i = 0; i < this.size; i++) this.view(i).bow = i === card;
  }

  /** Which parts point at this card. */
  accusers(card: number): Part[] {
    return this.pointing.filter((tag) => tag.card === card).map(({ part }) => part);
  }

  private eachTag(visit: (tag: PartTag, k: Spring, view: CardView, index: number) => void): void {
    const seen = new Map<number, number>();
    for (const tag of this.pointing) {
      const index = seen.get(tag.card) ?? 0;
      seen.set(tag.card, index + 1);
      const view = this.world.cards.get(FIRST_ID + tag.card);
      if (view?.tags[index]) visit(tag, view.tags[index].k, view, index);
    }
  }

  // ------------------------------------------------------------------ taking a card

  /** The card comes to you and turns round. She does not let go of a Blackout, and one still sees who has pointed at it. */
  async takeOut(card: number, isBlackout = false): Promise<void> {
    const { world, g } = this;
    const view = this.pull(card, isBlackout);
    if (!isBlackout) view.tags = [];
    this.sounds.takeCard();
    await g.wait(110);
    view.flip.to = 1;
    this.sounds.turnCard();
    world.layout();
    await g.wait(230);
  }

  /** She asks about the card you have taken. Old tags on it would look like an answer. */
  cleanTaken(): void {
    if (this.taken) this.taken.tags = [];
  }

  /** She holds the open Blackout, without any show before. */
  holdBlackout(card: number): void {
    const view = this.pull(card, true);
    view.tags = [];
    view.jump(HELD.x, HELD.y, 0, HELD.size);
    view.flip.snap(1);
    this.world.layout();
  }

  /** Out of her fan and on the way to the middle. */
  private pull(card: number, isBlackout: boolean): CardView {
    const { world } = this;
    const view = this.view(card);
    const [x, y] = world.cardPos(view.id);
    world.hers.splice(world.hers.indexOf(view.id), 1);
    world.selected = -1;
    view.zone = isBlackout ? 'held' : 'fly';
    view.z = 200;
    view.jump(x, y, view.r.x, view.s.x);
    const goal = isBlackout ? HELD : MIDDLE;
    view.to(goal.x, goal.y, 0, goal.size);
    this.taken = view;
    return view;
  }

  /** The card in the middle goes back into her hands before she shuffles. */
  putBack(): void {
    const view = this.taken;
    if (!view) return;
    this.taken = null;
    view.tags = [];
    view.flip.to = 0;
    view.zone = 'lumi';
    view.z = 50;
    this.world.hers.push(view.id);
  }
}
