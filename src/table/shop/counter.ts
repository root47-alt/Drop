/** Watt's counter between two nights, and everything that lies on it. The rules decide, the counter shows what happened. */
import { h } from '../../engine/dom.ts';
import { outQuad } from '../../engine/ease.ts';
import type { Key } from '../../engine/input.ts';
import type { Game } from '../../game.ts';
import type { Choice, Run } from '../../rules/model.ts';
import { lift } from '../../scenes/play.ts';
import type { Grace } from '../../ui/grace.ts';
import { Nav } from '../../ui/nav.ts';
import type { CardTable } from '../cardtable.ts';
import { loadLamps, type LampPictures } from '../lampart.ts';
import { Album } from './album.ts';
import { showDeal } from './deals.ts';
import { Flights, type Flying } from './flights.ts';
import { FuseArrow } from './fusearrow.ts';
import { Goods } from './goods.ts';
import { Hand } from './hand.ts';
import { Hints } from './hints.ts';
import { ways, type Places } from './keys.ts';
import { MyPockets } from './mypockets.ts';
import { MyString } from './mystring.ts';
import { Newspaper } from './newspaper.ts';
import { Offers } from './offers.ts';
import { ShopRoom, walkOver } from './room.ts';
import { Till } from './till.ts';
import { Tomorrow } from './tomorrow.ts';
import { Watt } from './watt.ts';
import { wayOut } from './wayout.ts';
import type { WhichLamp } from './whichlamp.ts';
import { Wishes } from './wishes.ts';

/** You come out of the dark, and Watt turns on his light. */
const LIGHT_ON_MS = 300;
/** On the way back it goes out first. So nothing that lies here can ever be seen in front of her. */
const LIGHT_OUT_MS = 170;
/** Nobody can see something new and want it in less time, also with a mouse. */
const A_LOOK_MS = 450;
/** After everything else that you can do here, something new lies where your hand is. */
const NOTHING_NEW: readonly Choice['do'][] = ['sell', 'swap', 'choose note'];

export class Counter {
  readonly el = h('div.sp');
  readonly g: Game;
  readonly run: Run;
  readonly offers: Offers;
  readonly goods: Goods;
  readonly mine: MyString;
  readonly till: Till;
  readonly watt: Watt;
  readonly pockets: MyPockets;
  readonly flights: Flights;
  /** Your pictures, while you choose one for a sticker. */
  album: Album | null = null;
  /** While you choose a lamp for a kiss under glass. */
  whichLamp: WhichLamp | null = null;
  readonly tomorrow: Tomorrow;
  private readonly newspaper: Newspaper;
  private readonly fuseArrow = new FuseArrow();
  private readonly wayOut: HTMLElement;
  private readonly hand: Hand;
  private readonly hints: Hints;
  readonly nav: Nav;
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
      if (!this.grace.counts() || this.onlyLooks(this.mine.sockets[socket])) return;
      (this.whichLamp ?? this.hand).press(socket);
    });
    this.till = new Till(g, sounds);
    this.watt = new Watt(g, run, this.till);
    this.pockets = new MyPockets(table, this.flights, (thing) => this.focus(thing));
    this.tomorrow = new Tomorrow(g, run, (note) => wishes.note(note));
    this.newspaper = new Newspaper(g);
    this.wayOut = wayOut(g, run, () => this.grace.counts() && this.leave({ do: 'next night' }));
    this.hand = new Hand(this);
    this.hints = new Hints(this);
    this.el.append(
      this.newspaper.el,
      this.tomorrow.el,
      this.tomorrow.notes.el,
      this.goods.el,
      this.fuseArrow.el,
      this.offers.el,
      this.till.el,
      this.wayOut,
      this.hints.el,
      this.mine.el,
      this.flights.el,
    );
    hud.el.append(this.el);
    hud.el.classList.add('shop');
    hud.el.classList.remove('gone'); // whoever stays up, or goes on with a saved run, comes from an empty table
    this.nav = this.navigate();
    this.walkBack = walkOver(g.world, room);
    g.ticks.add(this.tick);
  }

  private navigate(): Nav {
    const { trick, sticker, fuse, others, kiss } = this.goods.all;
    const places: Places = {
      onYourString: this.mine.sockets,
      kiss: kiss.el,
      newspaper: this.newspaper.el,
      onTheCable: this.offers.all.map(({ el }) => el),
      inYourPockets: () => this.pockets.things,
      notes: this.tomorrow.notes.all,
      goods: [trick.el, sticker.el, fuse.el, others.el],
      wayOut: this.wayOut,
    };
    // It asks for the first time while it is being made: then nothing is chosen yet.
    const { rows, first, beyond } = ways(places, () => this.nav?.el ?? null);
    return new Nav(this.g, this.table.hud.el, {
      rows,
      first,
      key: (key) => this.hand.key(key) || this.shortCut(key),
      edge: (dir) => this.goOn(beyond(dir)),
    });
  }

  /** The key of the notebook at the table. Here lies something else to read. */
  private shortCut(key: Key): boolean {
    if (key !== 'note' || this.album) return false;
    this.newspaper.read();
    return true;
  }

  /** Something new has just come up: a press may still be meant for what was there before. */
  get grace(): Grace {
    return this.nav.grace;
  }

  private goOn(to: HTMLElement | undefined): boolean {
    if (to) this.nav.focus(to);
    return !!to;
  }

  // ------------------------------------------------------------------ coming and going

  private async arrive(): Promise<void> {
    const { g, run, table } = this;
    g.dir.hold();
    g.spot = 'shop';
    table.fan.clear();
    table.partners.clear();
    table.signs.rest(); // nothing of last night sticks to your lamps any more
    table.sounds.enterShop();
    this.pockets.fill();
    this.pockets.purse.show(run.dust);
    this.refresh();
    this.watt.welcomes();
    this.grace.begin(A_LOOK_MS);
    // Whoever goes on with a saved run here comes out of the dark, not from the table.
    void lift(g, LIGHT_ON_MS);
    await g.dir.tween(LIGHT_ON_MS, (k) => (this.room.power = k), outQuad);
  }

  /** Waits until you go. Everything else that you choose happens at once, while you stay. */
  ask(): Promise<Choice> {
    return new Promise((resolve) => (this.leave = resolve));
  }

  /** Back to the table. Its papers are still about the last night, so they stay away until the new one comes. */
  async close(): Promise<void> {
    const { g, el, room, table } = this;
    const { hud, sounds } = table;
    this.nav.end();
    this.hand.stopListening();
    this.pockets.close();
    this.mine.read(null);
    this.newspaper.takeAlong();
    g.spot = '';
    sounds.leaveShop();
    table.showOnlyHer();
    await g.dir.tween(LIGHT_OUT_MS, (k) => (room.power = 1 - k), outQuad);
    this.walkBack();
    g.ticks.delete(this.tick);
    el.remove();
    hud.el.classList.remove('shop');
    sounds.play(0);
  }

  // ------------------------------------------------------------------ what happens

  /** The rules do it at once. Things fly afterwards, and nobody waits for them. `from` is where the thing in your hand is now. */
  perform(choice: Choice, from?: Flying): void {
    const before = structuredClone(this.run);
    void this.table.perform(choice);
    showDeal(this, choice, before, from);
    this.refresh();
    if (!NOTHING_NEW.includes(choice.do)) this.grace.begin(A_LOOK_MS);
  }

  /** Brings prices, papers and lamps up to date. */
  refresh(): void {
    this.offers.show(this.run);
    this.goods.show(this.run);
    this.mine.show();
    this.fuseArrow.show(this.run);
    this.room.sign.isOff = this.run.shop!.hasKiss;
    this.hints.refresh();
  }

  openAlbum(run = this.run): Album {
    this.table.sounds.album(true);
    this.album = new Album(this.g, run.pictures, run.shop!.sticker!);
    this.el.append(this.album.el);
    return this.album;
  }

  /** You keep your dust. */
  closeAlbum(): void {
    this.table.sounds.album(false);
    this.album?.close();
    this.album = null;
  }

  private update(dt: number): void {
    this.offers.update(dt);
    this.till.update(dt);
    this.hand.update(dt);
    this.album?.update(dt);
    this.whichLamp?.update(dt);
    this.hints.look(this.hand.isFull ? null : (this.whichLamp ?? this).nav.el);
    this.room.lamps = this.offers.lights;
  }

  // ------------------------------------------------------------------ small things for the others

  /** No, not like that. */
  shakeHead(): void {
    this.table.sounds.notPossible();
    this.pockets.purse.shake();
    this.nav.el?.animate([{ rotate: '-2deg' }, { rotate: '2deg' }, { rotate: '0deg' }], 200);
  }

  /** While a lamp is in your hand nothing else can be touched. */
  busy(isBusy: boolean): void {
    this.table.hud.el.classList.toggle('busy', isBusy);
  }

  /** Chooses something for you: what you have just moved is what you look at. */
  focus(el: HTMLElement): void {
    this.nav.focus(el, true);
  }

  /** With a finger the first tap only looks, because nothing can hover. */
  onlyLooks(el: HTMLElement): boolean {
    if (this.g.input.mode !== 'touch' || this.nav.el === el) return false;
    this.nav.focus(el);
    return true;
  }
}
