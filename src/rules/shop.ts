/** Watt's lamp shop, between the nights. He sells light, and he buys dust. */
import { payFor, possibleRules, type HouseRuleId } from './houserules.ts';
import { PICTURES_IN_HER_FAN } from './dealing.ts';
import { kissPrice, putUnderGlass } from './kisses.ts';
import { lampKind, multiplies, type LampId } from './lamps.ts';
import type { Order, Run, Session, Shop, Wares } from './model.ts';
import { NIGHTS, startNight } from './night.ts';
import { pickSome, shuffle } from './random.ts';
import { STICKER_IDS, stickerKind, type StickerId } from './stickers.ts';
import { rulesPerNight } from './tariffs.ts';
import { trickKind } from './tricks.ts';

export const LAMPS_ON_THE_COUNTER = 4;
export const POCKETS = 3;
export const MOST_FUSES = 1;
const FIRST_FUSE = 6;
/** Somebody who loses nights on purpose, so that a few lamps can grow, soon has to pay a lot for it. */
const NEXT_FUSE = 4;
/** Watt shows stickers from the second evening on: one new thing at a time. */
const FIRST_STICKER_NIGHT = 1;

/** A counter with nothing on it. */
export const emptyShop = (): Shop => ({
  lamps: [],
  trick: null,
  sticker: null,
  fresh: { lamps: [], tricks: [] },
  isTouched: false,
  hasKiss: false,
  rerolls: 0,
  notes: [],
  chosenNote: 0,
});

export function openShop({ run }: Session): void {
  run.phase = 'shop';
  for (const lamp of run.sockets) if (lamp) lamp.dark = false;
  run.shop = { ...emptyShop(), hasKiss: run.stats.won };
  layOutGoods(run);
  run.shop.notes = run.again ? [run.tonight] : writeNotes(run);
  chooseNote({ run }, 0);
}

function layOutGoods(run: Run): void {
  const shop = run.shop!;
  const owned = run.sockets.map((lamp) => lamp?.id);
  shop.lamps = pickSome(
    run.random,
    run.range.lamps.filter(
      (id) =>
        !owned.includes(id) &&
        !run.fresh.lamps.includes(id) &&
        !(isLastVisit(run) && ONLY_FOR_DUST.includes(id)),
    ),
    LAMPS_ON_THE_COUNTER,
  );
  shop.trick = pickSome(run.random, run.range.tricks, 1)[0] ?? null;
  shop.sticker = run.night >= FIRST_STICKER_NIGHT ? pickSome(run.random, usefulStickers(run), 1)[0] : null;
  shop.fresh = { lamps: [], tricks: [] };
  putOutFreshGoods(run, true);
}

/** These lamps bring dust or save it, and nothing else. */
const ONLY_FOR_DUST: readonly LampId[] = ['bag', 'gold', 'plasma'];

/** After this one comes the last night of the week, and there is nothing left to buy with dust. */
const isLastVisit = ({ night, again, justCards }: Run): boolean =>
  !justCards && !again && night === NIGHTS - 2;

/** Every picture with a magnet has a place in her fan. He sells no magnet for which there would be none. */
function usefulStickers({ pictures }: Run): readonly StickerId[] {
  const magnets = pictures.filter(({ sticker }) => sticker === 'magnet').length;
  return magnets < PICTURES_IN_HER_FAN ? STICKER_IDS : STICKER_IDS.filter((id) => id !== 'magnet');
}

// ------------------------------------------------------------------ what a deed has brought

/**
 * A deed has just been done, and Watt sells what it brings from now on. It lies on his counter as soon as there is a place.
 * In the run of the day everything is there from the start, so nothing in it is ever new.
 */
export function bringToTheCounter(run: Run, { lamps, tricks }: Wares): void {
  const { range, fresh } = run;
  const newLamps = lamps.filter((id) => !range.lamps.includes(id));
  const newTricks = tricks.filter((id) => !range.tricks.includes(id));
  range.lamps.push(...newLamps);
  range.tricks.push(...newTricks);
  fresh.lamps.push(...newLamps);
  fresh.tricks.push(...newTricks);
  if (run.shop) putOutFreshGoods(run, !run.shop.isTouched);
}

/** New goods take the empty places. As long as you have not touched anything, others may also make room for them. */
function putOutFreshGoods({ random, shop, fresh }: Run, canMakeRoom: boolean): void {
  if (!shop || !(fresh.lamps.length || fresh.tricks.length)) return;
  const isFree = (id: LampId | null): boolean => !id || (canMakeRoom && !shop.fresh.lamps.includes(id));
  const places = shop.lamps.flatMap((id, place) => (isFree(id) ? [place] : []));
  shuffle(random, places);
  for (const place of places.slice(0, fresh.lamps.length)) {
    shop.lamps[place] = fresh.lamps.shift()!;
    shop.fresh.lamps.push(shop.lamps[place]);
  }
  const canChangeTrick = !shop.trick || (canMakeRoom && !shop.fresh.tricks.length);
  if (!fresh.tricks.length || !canChangeTrick) return;
  shop.trick = fresh.tricks.shift()!;
  shop.fresh.tricks.push(shop.trick);
}

/** She writes two notes and you choose one, the kinder note first. On the harder tariffs there are two rules on each. */
function writeNotes(run: Run): HouseRuleId[][] {
  const night = run.night + 1;
  const count = rulesPerNight(run.tariff, night);
  if (count === 0) return [[]];
  const possible = possibleRules(run, night);
  const fresh = possible.filter((id) => !run.pastRules.includes(id));
  const rules = pickSome(run.random, fresh.length >= count * 2 ? fresh : possible, count * 2);
  return [rules.slice(0, count), rules.slice(count)].sort((a, b) => payFor(a) - payFor(b));
}

export function chooseNote({ run }: Pick<Session, 'run'>, note: number): void {
  run.shop!.chosenNote = note;
  run.tomorrow = [...run.shop!.notes[note]];
}

/**
 * Every new look costs one more than the last. A shop sign on your string makes them all one cheaper,
 * also after a night with her finger on it.
 */
export function rerollPrice({ shop, sockets }: Run): number {
  const hasSign = sockets.some((lamp) => lamp?.id === 'bag');
  return 1 + shop!.rerolls - (hasSign ? 1 : 0);
}
/** Watt gives half of what he took, but never nothing. */
export const sellingPrice = (id: LampId): number => Math.max(1, Math.floor(lampKind(id).price / 2));

function pay(run: Run, dust: number): void {
  run.dust -= dust;
  run.stats.paid += dust;
}

export function buyLamp({ run }: Session, offer: number, socket: number): void {
  const shop = run.shop!;
  const id = shop.lamps[offer]!;
  pay(run, lampKind(id).price);
  run.sockets[socket] = newLamp(id);
  shop.lamps[offer] = null;
  if (!run.sockets.includes(null)) run.stats.fullString = true;
}

/**
 * Where a new lamp hangs by itself: in the first free socket. But what multiplies belongs behind everything that adds,
 * so it takes the last one, and there is room in front of it for the lamps to come. Null: every socket is taken.
 */
export function socketFor({ sockets }: Run, id: LampId): number | null {
  const socket = multiplies(id) ? sockets.lastIndexOf(null) : sockets.indexOf(null);
  return socket < 0 ? null : socket;
}

export const newLamp = (id: LampId) => ({ id, dark: false, grown: lampKind(id).burnsFor ?? 0 });

export function buyTrick({ run }: Session): void {
  const trick = run.shop!.trick!;
  pay(run, trickKind(trick).price);
  run.tricks.push(trick);
  run.shop!.trick = null;
}

export function buySticker({ run }: Session, nth: number): void {
  const sticker = run.shop!.sticker!;
  const picture = run.pictures[nth];
  const { stuckOn } = run.stats;
  pay(run, stickerKind(sticker).price);
  picture.sticker = sticker;
  if (!stuckOn.includes(picture.id)) stuckOn.push(picture.id);
  run.shop!.sticker = null;
}

/** Every spare fuse is dearer than the last. */
export const fusePrice = ({ stats }: Run): number => FIRST_FUSE + NEXT_FUSE * stats.fusesBought;

export function buyFuse({ run }: Session): void {
  pay(run, fusePrice(run));
  run.fuses++;
  run.stats.fusesBought++;
}

/** After the week he has one of her kisses under glass every evening. */
export function buyKiss(session: Session, socket: number): void {
  const { run } = session;
  pay(run, kissPrice(run));
  run.shop!.hasKiss = false;
  putUnderGlass(session, socket);
}

export function sellLamp({ run }: Session, socket: number): void {
  run.dust += sellingPrice(run.sockets[socket]!.id);
  run.sockets[socket] = null;
}

export function arrangeLamps({ run }: Session, order: Order): void {
  const lamps = order.map((from) => (from === null ? null : run.sockets[from]));
  lamps.forEach((lamp, socket) => (run.sockets[socket] = lamp));
}

export function reroll({ run }: Session): void {
  pay(run, rerollPrice(run));
  const { rerolls } = run.shop!;
  layOutGoods(run);
  run.shop!.rerolls = rerolls + 1;
}

export function leaveShop(session: Session): void {
  if (!session.run.again) session.run.night++;
  startNight(session);
}

export const canCarryMore = (run: Run): boolean => run.tricks.length < POCKETS;
