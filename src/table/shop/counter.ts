/** Watt's counter between two nights, and everything that lies on it. The rules decide, the counter shows what happened. */
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Choice, Run } from '../../rules/model.ts';
import type { Grace } from '../../ui/grace.ts';
import type { Nav } from '../../ui/nav.ts';
import type { CardTable } from '../cardtable.ts';
import { todaysPost } from '../issues.ts';
import { loadLamps, type LampPictures } from '../lampart.ts';
import { Album } from './album.ts';
import { showDeal } from './deals.ts';
import { Flights, type Flying } from './flights.ts';
import { FuseArrow } from './fusearrow.ts';
import { Goods } from './goods.ts';
import { Hand } from './hand.ts';
import { Hints } from './hints.ts';
import { MyPockets } from './mypockets.ts';
import { MyString } from './mystring.ts';
import { FIRST_LOOK_MS, navigate } from './navigate.ts';
import { Newspaper } from './newspaper.ts';
import { Offers } from './offers.ts';
import { ShopRoom, walkOver } from './room.ts';
import { Till } from './till.ts';
import { Tomorrow } from './tomorrow.ts';
import { Watt } from './watt.ts';
import { wayOut } from './wayout.ts';
import type { WhichLamp } from './whichlamp.ts';
import { Wishes } from './wishes.ts';

/** Nobody can see something new and want it in less time, also with a mouse. With keys its neighbour is chosen by itself. */
const A_LOOK_MS = { mouse: 450, touch: 450, keys: FIRST_LOOK_MS };
/** After everything else that you can do here, something new lies where your hand is. */
const NOTHING_NEW: readonly Choice['do'][] = ['sell', 'arrange', 'choose note'];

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
  /** Not every evening. */
  readonly newspaper: Newspaper | null;
  private readonly fuseArrow = new FuseArrow();
  readonly wayOut: HTMLElement;
  readonly hand: Hand;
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
    const post = todaysPost(g.data.taught, { night: run.night, runs: g.data.profile.runs });
    this.newspaper = post && new Newspaper(g, post);
    this.wayOut = wayOut(g, run, () => this.grace.counts() && this.leave({ do: 'next night' }));
    this.hand = new Hand(this);
    this.hints = new Hints(this);
    if (this.newspaper) this.el.append(this.newspaper.el);
    this.el.append(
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
    this.nav = navigate(this);
    this.walkBack = walkOver(g.world, room);
    g.ticks.add(this.tick);
  }

  /** Something new has just come up: a press may still be meant for what was there before. */
  get grace(): Grace {
    return this.nav.grace;
  }

  // ------------------------------------------------------------------ coming and going

  private async arrive(): Promise<void> {
    const { g, run, table } = this;
    const { hud } = table;
    // Whoever stays up, or goes on with a saved run, comes from an empty table: the jar has not been in sight there.
    const isTheTableEmpty = hud.el.classList.contains('gone');
    hud.el.classList.remove('gone');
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
    this.grace.begin(Infinity); // no press counts before the counter stands
    await this.room.turnOn(this.el, ...(isTheTableEmpty ? [hud.pockets.el] : []));
    this.grace.beginUntilAimed(FIRST_LOOK_MS);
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
    this.newspaper?.takeAlong();
    g.spot = '';
    sounds.leaveShop();
    table.showOnlyHer();
    await room.turnOff();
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
    const isNoted = this.table.perform(choice);
    showDeal(this, choice, before, from);
    this.refresh();
    void isNoted.then(() => this.countForTheList());
    if (!NOTHING_NEW.includes(choice.do)) this.grace.beginUntilAimed(A_LOOK_MS[this.g.input.mode]);
  }

  /** The goals on your list hear of a deal only when it is done, and some papers say how far you are. */
  private countForTheList(): void {
    this.offers.show(this.run);
    this.goods.show(this.run);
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
