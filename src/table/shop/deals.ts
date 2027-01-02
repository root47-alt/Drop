/** What you see and hear for everything that can be done at the counter. The rules are through with it by then: nobody decides anything here. */
import type { LampForSale } from '../../content/watt.ts';
import { kissPrice } from '../../rules/kisses.ts';
import type { Choice, Order, Run } from '../../rules/model.ts';
import { fusePrice } from '../../rules/shop.ts';
import type { Counter } from './counter.ts';
import type { Flying } from './flights.ts';
import { LampView } from './lampview.ts';
import { OFFER_SIZE } from './offers.ts';
import { DRAWER, SLOT } from './till.ts';

/** `before` is the run as it was, `from` the place of what you hold in your hand: a lamp of yours, or a kiss under glass. */
export function showDeal(counter: Counter, choice: Choice, before: Run, from?: Flying): void {
  switch (choice.do) {
    case 'buy lamp':
      return showLamp(counter, before, choice.offer, choice.socket);
    case 'sell':
      return showSale(counter, before, choice.socket, from);
    case 'arrange':
      return showOrder(counter, choice.order);
    case 'reroll':
      return showOthers(counter, before);
    case 'buy trick':
      return showTrick(counter, before);
    case 'buy sticker':
      return showSticker(counter, before, choice.picture);
    case 'buy fuse':
      return showFuse(counter, before);
    case 'buy kiss':
      return showKiss(counter, before, choice.socket, from);
    case 'choose note':
      return showNote(counter);
  }
}

function pay({ pockets, run, table }: Counter, before: Run): void {
  pockets.purse.pay(before.dust - run.dust, SLOT);
  table.sounds.buy();
}

/** The others make room for the lamp in your hand. */
function showOrder({ mine, hand, table }: Counter, order: Order): void {
  mine.glide(order);
  if (hand.socket !== null) table.sounds.makeRoom(hand.socket);
}

/** A new lamp flies up to your string and is screwed in. */
function showLamp(counter: Counter, before: Run, offer: number, socket: number): void {
  const { run, watt, offers, mine, flights, pictures, table } = counter;
  const id = before.shop!.lamps[offer] as LampForSale;
  const lamp = run.sockets[socket]!;
  pay(counter, before);
  watt.sellsLamp(id);
  offers.all[offer].sell();
  mine.lift(lamp);
  const from = { place: offers.all[offer].hook, size: OFFER_SIZE };
  const home = (): Flying => mine.homeOf(lamp);
  const view = new LampView(pictures, id);
  const screwIn = (): void => table.sounds.screwIn();
  void flights.toSocket(view, from, home, screwIn).then(() => mine.land(lamp, view.picture.light));
}

/** A lamp of yours falls into the drawer, and dust comes out of it. */
function showSale(counter: Counter, before: Run, socket: number, from?: Flying): void {
  const { run, watt, mine, till, flights, pockets, pictures, table } = counter;
  const { id } = before.sockets[socket]!;
  const place = from ?? { place: mine.hookOf(socket), size: mine.size };
  const price = run.dust - before.dust;
  till.open();
  watt.buysLamp(id, price);
  void flights.toDrawer(new LampView(pictures, id), place, DRAWER).then(() => {
    till.shut();
    table.sounds.sell();
    pockets.purse.earn(price, SLOT);
  });
}

/** The bell rings, and four other lamps swing in. */
function showOthers(counter: Counter, before: Run): void {
  const { offers, goods, pockets, run, watt, table } = counter;
  pockets.purse.pay(before.dust - run.dust, SLOT);
  table.sounds.others();
  offers.renew();
  goods.ring();
  watt.showsOthers();
}

/** A trick flies into your pocket. */
function showTrick(counter: Counter, before: Run): void {
  const { run, watt, goods, flights, pockets, table } = counter;
  const { trick } = goods.all;
  pay(counter, before);
  watt.sellsTrick(before.shop!.trick!);
  void flights.carry(trick.copy(), trick.place, pockets.placeOfTrick(run.tricks.length - 1), 0.6).then(() => {
    table.sounds.intoPocket();
    pockets.fill();
  });
}

/** The sticker lands on the picture that you have chosen. */
function showSticker(counter: Counter, before: Run, picture: number): void {
  const album = counter.album ?? counter.openAlbum(before);
  counter.album = null;
  pay(counter, before);
  counter.watt.sellsSticker(before.shop!.sticker!);
  counter.table.sounds.sticker();
  void album.stick(picture);
}

function showFuse(counter: Counter, before: Run): void {
  const { watt, goods, flights, pockets, table } = counter;
  const { fuse } = goods.all;
  pay(counter, before);
  watt.sellsFuse(fusePrice(before));
  void flights.carry(fuse.copy(), fuse.place, pockets.placeOfFuse, 0.5).then(() => {
    table.sounds.intoPocket();
    pockets.fill();
  });
}

/** The glass bell flies to the lamp that you have chosen, and its kiss stays there. */
function showKiss(counter: Counter, before: Run, socket: number, from?: Flying): void {
  const { watt, goods, flights, mine, table } = counter;
  const { place, size } = from ?? { place: goods.all.kiss.place, size: 1 };
  const [bell, lamp] = [goods.all.kiss.copy(), table.strand.at(socket)];
  pay(counter, before);
  watt.sellsKiss(kissPrice(before));
  void mine.getKiss(socket, () => flights.carry(bell, place, lamp, 0.35, size));
}

/** You have thought again about tomorrow. */
function showNote(counter: Counter): void {
  const { g, run, watt, tomorrow } = counter;
  g.snd.sfx('page', { vol: 0.6, rate: 1.2 });
  tomorrow.show(run);
  watt.seesOtherNote();
}
