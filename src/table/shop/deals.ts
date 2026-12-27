/** What you see and hear for everything that can be done at the counter. The rules are through with it by then: nobody decides anything here. */
import {
  FUSE_LINE,
  LAMP_LINES,
  type LampForSale,
  NOTE_LINES,
  OTHERS_LINES,
  SELLING_LINES,
  STICKER_LINES,
  TRICK_LINES,
} from '../../content/watt.ts';
import { SHOP } from '../../content/shop.ts';
import { lampKind } from '../../rules/lamps.ts';
import type { Choice, Run } from '../../rules/model.ts';
import { stickerKind } from '../../rules/stickers.ts';
import { trickKind } from '../../rules/tricks.ts';
import type { Counter } from './counter.ts';
import type { Flying } from './flights.ts';
import { LampView } from './lampview.ts';
import { OFFER_SIZE } from './offers.ts';
import { DRAWER, SLOT } from './till.ts';

/** `before` is the run as it was, `from` the place of a lamp that you hold in your hand. */
export function showDeal(counter: Counter, choice: Choice, before: Run, from?: Flying): void {
  switch (choice.do) {
    case 'buy lamp':
      return showLamp(counter, before, choice.offer, choice.socket);
    case 'sell':
      return showSale(counter, before, choice.socket, from);
    case 'swap':
      return counter.mine.glide(choice.from, choice.to);
    case 'reroll':
      return showOthers(counter, before);
    case 'buy trick':
      return showTrick(counter, before);
    case 'buy sticker':
      return showSticker(counter, before, choice.picture);
    case 'buy fuse':
      return showFuse(counter, before);
    case 'choose note':
      return showNote(counter);
  }
}

function pay({ pockets, run, table }: Counter, before: Run): void {
  pockets.purse.pay(before.dust - run.dust, SLOT);
  table.sounds.buy();
}

/** A new lamp flies up to your string and is screwed in. */
function showLamp(counter: Counter, before: Run, offer: number, socket: number): void {
  const { run, g, offers, mine, flights, pictures, table } = counter;
  const id = before.shop!.lamps[offer] as LampForSale;
  const lamp = run.sockets[socket]!;
  const { name, price } = lampKind(id);
  pay(counter, before);
  counter.say(LAMP_LINES[id], { name: g.tr(name), price: String(price) });
  offers.all[offer].sell();
  mine.lift(lamp);
  const from = { place: offers.all[offer].hook, size: OFFER_SIZE };
  const home = (): Flying => mine.homeOf(lamp);
  const view = new LampView(pictures, id);
  const screwIn = (): void => table.sounds.screwIn();
  void flights.toSocket(view, from, home, screwIn).then(() => {
    mine.land(lamp, view.picture.light);
    return mine.greet(lamp);
  });
}

/** A lamp of yours falls into the drawer, and dust comes out of it. */
function showSale(counter: Counter, before: Run, socket: number, from?: Flying): void {
  const { run, g, mine, till, flights, pockets, pictures, table } = counter;
  const { id } = before.sockets[socket]!;
  const place = from ?? { place: mine.hookOf(socket), size: mine.size };
  const price = run.dust - before.dust;
  till.open();
  counter.say(counter.oneOf('selling', SELLING_LINES), { name: g.tr(lampKind(id).name), price: `+${price}` });
  void flights.toDrawer(new LampView(pictures, id), place, DRAWER).then(() => {
    till.shut();
    table.sounds.sell();
    pockets.purse.earn(price, SLOT);
  });
}

/** The bell rings, and four other lamps swing in. */
function showOthers(counter: Counter, before: Run): void {
  const { offers, goods, pockets, run, table } = counter;
  pockets.purse.pay(before.dust - run.dust, SLOT);
  table.sounds.others();
  offers.renew();
  goods.ring();
  counter.say(counter.oneOf('others', OTHERS_LINES));
}

/** A trick flies into your pocket. */
function showTrick(counter: Counter, before: Run): void {
  const { g, run, goods, flights, pockets, table } = counter;
  const id = before.shop!.trick!;
  const { name, price } = trickKind(id);
  pay(counter, before);
  counter.say(TRICK_LINES[id], { name: g.tr(name), price: String(price) });
  const { trick } = goods.all;
  void flights.carry(trick.copy(), trick.place, pockets.placeOfTrick(run.tricks.length - 1), 0.6).then(() => {
    table.sounds.intoPocket();
    pockets.fill();
  });
}

/** The sticker lands on the picture that you have chosen. */
function showSticker(counter: Counter, before: Run, picture: number): void {
  const { g, table } = counter;
  const id = before.shop!.sticker!;
  const { name, price } = stickerKind(id);
  const album = counter.album ?? counter.openAlbum(before);
  counter.album = null;
  pay(counter, before);
  counter.say(STICKER_LINES[id], { name: g.tr(name), price: String(price) });
  table.sounds.sticker();
  void album.stick(picture);
}

function showFuse(counter: Counter, before: Run): void {
  const { g, goods, flights, pockets, table } = counter;
  pay(counter, before);
  counter.say(FUSE_LINE, { name: g.tr(SHOP.fuse), price: String(before.dust - counter.run.dust) });
  const { fuse } = goods.all;
  void flights.carry(fuse.copy(), fuse.place, pockets.placeOfFuse, 0.5).then(() => {
    table.sounds.intoPocket();
    pockets.fill();
  });
}

/** You have thought again about tomorrow. */
function showNote(counter: Counter): void {
  const { g, run, tomorrow } = counter;
  g.snd.sfx('page', { vol: 0.6, rate: 1.2 });
  tomorrow.show(run);
  counter.say(counter.oneOf('notes', NOTE_LINES));
}
