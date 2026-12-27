/** Watt's counter between two nights, and everything that lies on it. The rules decide, the counter shows what happened. */
import { SHOP } from '../../content/shop.ts';
import { TABLE } from '../../content/table.ts';
import { FIRST_LINE, LAST_EVENING_LINE, SOBER_LINE, WELCOME_LINES } from '../../content/watt.ts';
import { h } from '../../engine/dom.ts';
import { outQuad } from '../../engine/ease.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { Choice, Run } from '../../rules/model.ts';
import { NIGHTS } from '../../rules/night.ts';
import { Nav } from '../../ui/nav.ts';
import { btn } from '../../ui/parts.ts';
import { PINK } from '../../ui/scrawl.ts';
import type { CardTable } from '../cardtable.ts';
import { loadLamps, type LampPictures } from '../lampart.ts';
import { Album } from './album.ts';
import { showDeal } from './deals.ts';
import { Flights, type Flying, type Place } from './flights.ts';
import { Goods } from './goods.ts';
import { Hand } from './hand.ts';
import { Hints } from './hints.ts';
import { MyString } from './mystring.ts';
import { Newspaper } from './newspaper.ts';
import { Offers } from './offers.ts';
import { Purse } from './purse.ts';
import { ShopRoom, walkOver } from './room.ts';
import { Till, type Item } from './till.ts';
import { Tomorrow } from './tomorrow.ts';
import { Wishes } from './wishes.ts';

const WALK_MS = 300;

export class Counter {
  readonly el = h('div.sp');
  readonly g: Game;
  readonly run: Run;
  readonly offers: Offers;
  readonly goods: Goods;
  readonly mine: MyString;
  readonly till: Till;
  readonly purse: Purse;
  readonly flights: Flights;
  /** Your pictures, while you choose one for a sticker. */
  album: Album | null = null;
  private readonly tomorrow: Tomorrow;
  private readonly newspaper: Newspaper;
  private readonly wayOut: HTMLElement;
  private readonly hand: Hand;
  private readonly hints: Hints;
  private readonly nav: Nav;
  private readonly walkBack: () => void;
  private leave: (choice: Choice) => void = () => {};
  private readonly tick = (dt: number): void => this.update(dt);

  static async open(table: CardTable): Promise<Counter> {
    const { g, strand } = table;
    const [pictures, room] = await Promise.all([loadLamps(g.gfx), ShopRoom.open(g, strand)]);
    const counter = new Counter(table, pictures, room);
    if (import.meta.env.DEV) Object.assign(window, { __counter: counter });
    await counter.arrive();
    return counter;
  }

  private constructor(
    readonly table: CardTable,
    readonly pictures: LampPictures,
    private readonly room: ShopRoom,
  ) {
    const { g, run, sounds, hud } = table;
    this.g = g;
    this.run = run;
    const wishes = new Wishes(this);
    this.flights = new Flights(g);
    this.offers = new Offers(g, pictures, (offer) => wishes.lamp(offer));
    this.goods = new Goods(g, (name) => wishes.good(name));
    this.mine = new MyString(table, (socket) => {
      if (!this.onlyLooks(this.mine.sockets[socket])) this.hand.press(socket);
    });
    this.till = new Till(g, sounds);
    this.purse = new Purse(this.inPockets('.tb-dust'), () => this.middleOf('.tb-dust'), this.flights);
    this.tomorrow = new Tomorrow(g);
    this.newspaper = new Newspaper(g, run);
    this.wayOut = this.makeWayOut();
    this.hand = new Hand(this);
    this.hints = new Hints(this);
    this.el.append(
      this.tomorrow.el,
      this.offers.el,
      this.goods.el,
      this.newspaper.el,
      this.till.el,
      this.wayOut,
      this.hints.el,
      this.mine.el,
      this.flights.el,
    );
    hud.el.append(this.el);
    hud.el.classList.add('shop');
    this.nav = this.navigate();
    this.walkBack = walkOver(g.world, room);
    g.ticks.add(this.tick);
  }

  private makeWayOut(): HTMLElement {
    const { g } = this;
    const go = (): void => this.leave({ do: 'next night' });
    return btn(g.tr(TABLE.nextNight), go, {
      fill: PINK,
      cls: 'big.sp-out',
      sub: g.tr(SHOP.leave),
      go: 'next night',
      seed: 4,
    });
  }

  private navigate(): Nav {
    const { trick, sticker, fuse, others } = this.goods.all;
    const onTheCable = this.offers.all.map(({ el }) => el);
    const onTheCounter = [this.newspaper.el, trick.el, sticker.el, fuse.el, others.el, this.wayOut];
    return new Nav(this.g, this.el, {
      rows: () => [this.mine.sockets, onTheCable, onTheCounter],
      first: () => onTheCable.find((offer) => !offer.hasAttribute('inert')) ?? this.wayOut,
      key: (key) => this.hand.key(key),
    });
  }

  // ------------------------------------------------------------------ coming and going

  private async arrive(): Promise<void> {
    const { g, run, table } = this;
    g.dir.hold();
    g.spot = 'shop';
    table.fan.clear();
    table.partners.clear();
    table.sounds.enterShop();
    this.tomorrow.show(run);
    this.fillPockets();
    this.purse.show(run.dust);
    this.refresh();
    this.say(this.welcome());
    await g.dir.tween(WALK_MS, (k) => (this.room.there = k), outQuad);
  }

  private welcome(): T {
    if (this.run.again) return SOBER_LINE;
    if (this.run.night === NIGHTS - 2) return LAST_EVENING_LINE;
    return this.g.first('shop.welcome') ? FIRST_LINE : this.oneOf('welcome', WELCOME_LINES);
  }

  /** Waits until you go. Everything else that you choose happens at once, while you stay. */
  ask(): Promise<Choice> {
    return new Promise((resolve) => (this.leave = resolve));
  }

  async close(): Promise<void> {
    const { g, el, room, table } = this;
    const { strand, hud, sounds } = table;
    this.nav.end();
    this.mine.read(null);
    g.spot = '';
    sounds.leaveShop();
    el.classList.add('leaving');
    hud.el.classList.remove('shop');
    this.walkBack();
    g.world.strand = room;
    await g.dir.tween(WALK_MS, (k) => (room.there = 1 - k), outQuad);
    g.world.strand = strand;
    g.ticks.delete(this.tick);
    el.remove();
    strand.show(this.run);
    sounds.play(0);
  }

  // ------------------------------------------------------------------ what happens

  /** The rules do it at once. Things fly afterwards, and nobody waits for them. `from` is where a lamp in your hand is now. */
  perform(choice: Choice, from?: Flying): void {
    const before = structuredClone(this.run);
    void this.table.perform(choice);
    showDeal(this, choice, before, from);
    this.refresh();
  }

  /** Brings prices, papers and lamps up to date. */
  refresh(): void {
    this.offers.show(this.run);
    this.goods.show(this.run);
    this.mine.show();
    this.hints.refresh();
  }

  openAlbum(run = this.run): Album {
    this.album = new Album(this.g, run.pictures, run.shop!.sticker!);
    this.el.append(this.album.el);
    return this.album;
  }

  private update(dt: number): void {
    this.offers.update(dt);
    this.till.update(dt);
    this.hand.update(dt);
    this.album?.update(dt);
    this.hints.look(this.hand.isFull ? null : this.nav.el);
    this.room.lamps = this.offers.lights;
  }

  // ------------------------------------------------------------------ small things for the others

  say(line: T, item?: Item): void {
    this.till.print(this.g.tr(line), item);
  }

  /** Watt does not repeat himself until he has said everything. */
  oneOf(subject: string, lines: readonly T[]): T {
    return this.g.bag(`watt.${subject}`, lines)!;
  }

  /** No, not like that. */
  shakeHead(): void {
    this.table.sounds.noDust();
    this.purse.shake();
    this.nav.el?.animate([{ rotate: '-2deg' }, { rotate: '2deg' }, { rotate: '0deg' }], 200);
  }

  /** While a lamp is in your hand nothing else can be pressed. */
  reach(isBusy: boolean): void {
    this.el.toggleAttribute('inert', isBusy);
  }

  /** With keys something is always chosen. The mouse chooses by itself. */
  focus(el: HTMLElement): void {
    if (this.g.input.mode === 'keys') this.nav.focus(el, true);
  }

  /** With a finger the first tap only looks, because nothing can hover. */
  onlyLooks(el: HTMLElement): boolean {
    if (this.g.input.mode !== 'touch' || this.nav.el === el) return false;
    this.nav.focus(el);
    return true;
  }

  /** Shows your tricks and your fuse. The dust counts for itself. */
  fillPockets(): void {
    this.table.hud.pockets.show(this.run);
    this.purse.refresh();
  }

  private inPockets(selector: string, n = 0): HTMLElement {
    return this.table.hud.pockets.el.querySelectorAll<HTMLElement>(selector)[n];
  }

  /** The middle of something in your pockets, on the stage. */
  middleOf(selector: string, n = 0): Place {
    const box = this.inPockets(selector, n).getBoundingClientRect();
    const { x, y } = this.g.stage.map(box.left + box.width / 2, box.top + box.height / 2);
    return [x, y];
  }
}
