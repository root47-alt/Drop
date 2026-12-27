/** Watt's lamp shop, between the nights. He sells light, and he buys dust. */
import { HOUSE_RULE_IDS, houseRule, payFor, type HouseRuleId } from './houserules.ts';
import { lampKind, type LampId } from './lamps.ts';
import type { Run, Session } from './model.ts';
import { NIGHTS, startNight } from './night.ts';
import { pickSome } from './random.ts';
import { isLit } from './sockets.ts';
import { STICKER_IDS, stickerKind } from './stickers.ts';
import { houseRulesFrom, houseRulesOnLastNight } from './tariffs.ts';
import { TRICK_IDS, trickKind, type TrickId } from './tricks.ts';

export const LAMPS_ON_THE_COUNTER = 4;
export const POCKETS = 3;
export const MOST_FUSES = 1;
export const FUSE_PRICE = 6;
/** Watt shows stickers from the second evening on: one new thing at a time. */
const FIRST_STICKER_NIGHT = 1;

export function openShop({ run }: Session): void {
  run.phase = 'shop';
  for (const lamp of run.sockets) if (lamp) lamp.dark = false;
  run.shop = { lamps: [], trick: null, sticker: null, rerolls: 0, notes: [], chosenNote: 0 };
  layOutGoods(run);
  run.shop.notes = run.again ? [run.tonight] : writeNotes(run);
  chooseNote({ run }, 0);
}

function layOutGoods(run: Run): void {
  const shop = run.shop!;
  const owned = run.sockets.map((lamp) => lamp?.id);
  shop.lamps = pickSome(
    run.random,
    run.range.lamps.filter((id) => !owned.includes(id)),
    LAMPS_ON_THE_COUNTER,
  );
  shop.trick = pickSome(run.random, run.range.tricks, 1)[0] ?? null;
  shop.sticker = run.night >= FIRST_STICKER_NIGHT ? pickSome(run.random, STICKER_IDS, 1)[0] : null;
}

/** From the third night on she writes two notes and you choose one, the kinder note first. On the hardest nights there are two rules on each. */
function writeNotes(run: Run): HouseRuleId[][] {
  const night = run.night + 1;
  if (night < houseRulesFrom(run.tariff)) return [[]];
  const count = night >= NIGHTS ? 2 : night === NIGHTS - 1 ? houseRulesOnLastNight(run.tariff) : 1;
  const possible = HOUSE_RULE_IDS.filter((id) => houseRule(id).from <= Math.max(2, night));
  const fresh = possible.filter((id) => !run.pastRules.includes(id));
  const rules = pickSome(run.random, fresh.length >= count * 2 ? fresh : possible, count * 2);
  return [rules.slice(0, count), rules.slice(count)].sort((a, b) => payFor(a) - payFor(b));
}

export function chooseNote({ run }: Pick<Session, 'run'>, note: number): void {
  run.shop!.chosenNote = note;
  run.tomorrow = [...run.shop!.notes[note]];
}

/** Every new look costs one more than the last. A shop sign on your string makes them all one cheaper. */
export const rerollPrice = (run: Run): number => 1 + run.shop!.rerolls - (isLit(run, 'bag') ? 1 : 0);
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

export const newLamp = (id: LampId) => ({ id, dark: false, grown: lampKind(id).burnsFor ?? 0 });

export function buyTrick({ run }: Session): void {
  const trick = run.shop!.trick!;
  pay(run, trickKind(trick).price);
  run.tricks.push(trick);
  run.shop!.trick = null;
}

export function buySticker({ run }: Session, picture: number): void {
  const sticker = run.shop!.sticker!;
  pay(run, stickerKind(sticker).price);
  run.pictures[picture].sticker = sticker;
  run.shop!.sticker = null;
}

export function buyFuse({ run }: Session): void {
  pay(run, FUSE_PRICE);
  run.fuses++;
}

export function sellLamp({ run }: Session, socket: number): void {
  run.dust += sellingPrice(run.sockets[socket]!.id);
  run.sockets[socket] = null;
}

export function swapLamps({ run }: Session, from: number, to: number): void {
  [run.sockets[from], run.sockets[to]] = [run.sockets[to], run.sockets[from]];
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
export const allTricks: readonly TrickId[] = TRICK_IDS;
