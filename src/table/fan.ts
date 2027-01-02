/** The cards in her hands. The card with number i lies at place i, counted from the left. */
import type { CardFace } from '../art/cards.ts';
import type { Game } from '../game.ts';
import type { Pt } from '../engine/stage.ts';
import type { Card } from '../rules/model.ts';
import type { CardView } from '../scenes/world.ts';
import { CornerPictures } from './corners.ts';
import { FanTags } from './fantags.ts';
import type { TableSounds } from './sounds.ts';
import type { TagPictures } from './tags.ts';

const FIRST_ID = 100;
/** Where a card lies after you have taken it: as low as the pair that it makes, so that its edge never touches her lips. */
const MIDDLE = { x: 960, y: 744, size: 1.2 } as const;
/** The Blackout stays between her fingers until the word is said, low enough to leave her face free. */
const HELD = { x: 960, y: 756, size: 1.14 } as const;
/** Out of the picture, also the ones that stood highest. */
const BELOW_THE_PICTURE = 700;
/** So far above the fan you still hit a card (World.cardAt), because a lifted one reaches up there. */
const ABOVE = 56;
/** She shuffles before almost every card, so it has to be quick: from here to there and back, and the fan opens. */
const ONE_SWAP_MS = 60;
const SPREAD_MS = 110;

const isHers = (id: number): boolean => id >= FIRST_ID && id < FIRST_ID + 100;
const symbolOf = (card: Card): CardFace => card.picture?.id ?? 'blackout';

export class Fan {
  /** What hangs on the cards. */
  readonly tags: FanTags;
  private readonly corners: CornerPictures;
  /** The card you have just taken, as long as it lies in the middle. */
  taken: CardView | null = null;

  constructor(
    private readonly g: Game,
    tags: TagPictures,
    private readonly sounds: TableSounds,
  ) {
    this.tags = new FanTags(tags, (card) => g.world.cards.get(FIRST_ID + card));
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
    this.tags.forget();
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
    this.tags.forget();
  }

  /**
   * She wants her hands for something else: all cards slide off the table on your side, also a Blackout that she still
   * holds. The next deal takes them away.
   */
  putAway(): void {
    const { hers, cards, lumi } = this.world;
    for (const id of hers) cards.get(id)!.y.to += BELOW_THE_PICTURE;
    if (this.taken) {
      this.taken.zone = 'fly';
      this.taken.y.to += BELOW_THE_PICTURE;
    }
    lumi.hands = 'arms';
  }

  /** She needs her hands for a moment. The cards go below the edge of the table and come back with `raise`. */
  lower(): void {
    this.sink(BELOW_THE_PICTURE);
    this.world.lumi.hands = 'arms';
  }

  raise(): void {
    this.sink(-BELOW_THE_PICTURE);
    this.world.lumi.hands = 'cards';
  }

  /** Also the Blackout, if she still holds it. */
  private sink(by: number): void {
    const { hers, cards } = this.world;
    for (const id of hers) cards.get(id)!.y.to += by;
    if (this.taken) this.taken.y.to += by;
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
      await g.wait(ONE_SWAP_MS);
    }
    this.lay(cards);
    world.pack(3);
    await g.wait(ONE_SWAP_MS);
    world.layout();
    await g.wait(SPREAD_MS);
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
    this.tags.lift(card);
  }

  /** These parts are about to point. A card that gets a tag shows more of itself, so that the tag will lie on it alone. */
  makeRoom(claims: readonly { card: number }[]): void {
    for (let card = 0; card < this.size; card++)
      this.view(card).tagged = claims.filter((claim) => claim.card === card).length;
    this.world.layout();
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

  /** Her bow jumps to this card, or to none. The card shows more of itself, like one with a tag. */
  tieBow(card: number | null): void {
    for (let i = 0; i < this.size; i++) this.view(i).bow = i === card;
    this.world.layout();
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
    view.bow = false;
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
