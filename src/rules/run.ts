/**
 * A run from the first night to the last one.
 * `newRun` starts it, `choices` lists what the player can do, `play` does it and tells what happened.
 */
import { bribe, bribePrice, giveUp, sayWord } from './blackout.ts';
import { possibleRules } from './houserules.ts';
import { kissPrice, socketsForGlass } from './kisses.ts';
import { isForSale, LAMP_IDS, lampKind, type LampId } from './lamps.ts';
import { canUse, giveLamp, lampsToKiss, PARTS_TO_SWEETEN, useTrick } from './magic.ts';
import type { Choice, Event, Picture, Run, Session, Stats } from './model.ts';
import { callItANight, SOCKETS, startNight } from './night.ts';
import { PICTURE_IDS } from './pictures.ts';
import { pickSome, randomFrom } from './random.ts';
import { canFlipSwitch, flipSwitch, takeCard } from './round.ts';
import { canTalk, isDarkCard, silentAtTheWords } from './claims.ts';
import {
  arrangeLamps,
  buyFuse,
  buyKiss,
  buyLamp,
  buySticker,
  buyTrick,
  canCarryMore,
  chooseNote,
  fusePrice,
  leaveShop,
  MOST_FUSES,
  newLamp,
  openShop,
  reroll,
  rerollPrice,
  sellLamp,
} from './shop.ts';
import { litSockets } from './sockets.ts';
import { STICKER_IDS, stickerKind } from './stickers.ts';
import { stringKind, type StringId } from './strings.ts';
import { rulesPerNight } from './tariffs.ts';
import { TRICK_IDS, trickKind, type TrickId } from './tricks.ts';

export interface RunOptions {
  start?: StringId;
  tariff?: number;
  /** What Watt can sell: everything the player has earned so far. */
  lamps?: readonly LampId[];
  tricks?: readonly TrickId[];
  /** The very first run of a player. */
  gentle?: boolean;
  /** No last night: it goes on until she wins. */
  justCards?: boolean;
}

/** What a run counts, before anything has happened. */
export const noStats = (): Stats => ({
  rounds: 0,
  cards: 0,
  bestWatts: 0,
  caught: { mouth: 0, eyes: 0, antennae: 0, wings: 0 },
  longestRow: 0,
  blackouts: 0,
  returned: 0,
  jackpots: 0,
  givenLamps: 0,
  lampsOut: 0,
  lostRounds: 0,
  biggestLoss: 0,
  mostDust: 0,
  paid: 0,
  mostOverload: 0,
  firstRoundNights: 0,
  lastRoundNights: 0,
  darkNights: 0,
  comebackNights: 0,
  paidNotes: 0,
  blindNights: 0,
  fullConfessions: 0,
  tricks: 0,
  stuckOn: [],
  fusesBought: 0,
  kissesBought: 0,
  fullString: false,
  lostByLittle: false,
  nightsLost: 0,
  won: false,
  flawless: false,
});

export function newRun(seed: number, options: RunOptions = {}, tell: Session['tell'] = () => {}): Run {
  const { start = 'leftovers', tariff = 1, lamps = LAMP_IDS, tricks = TRICK_IDS } = options;
  const { gentle = false, justCards = false } = options;
  const { lamps: firstLamps, dust = 0, sockets = SOCKETS, stickers = 0 } = stringKind(start);
  const random = randomFrom(seed);
  const run: Run = {
    version: 1,
    seed: seed >>> 0,
    random,
    start,
    tariff,
    gentle,
    justCards,
    range: { lamps: lamps.filter((id) => isForSale(id, tariff)), tricks: [...tricks] },
    fresh: { lamps: [], tricks: [] },
    phase: 'card',
    night: 0,
    again: false,
    round: 0,
    rounds: 0,
    pairsTonight: 0,
    caughtTonight: 0,
    lostTonight: 0,
    paidTonight: 0,
    inARow: 0,
    limit: 0,
    head: 0,
    dust: gentle ? 0 : dust, // Your very first night begins with nothing but cards. Dust is explained when she drops it.
    fuses: 1,
    sockets: Array.from({ length: sockets }, (_, socket) =>
      firstLamps[socket] ? newLamp(firstLamps[socket]) : null,
    ),
    pictures: PICTURE_IDS.map((id): Picture => ({ id, sticker: null })),
    tricks: [],
    tonight: [],
    tomorrow: [],
    pastRules: [],
    table: { kissed: [] } as unknown as Run['table'],
    shop: null,
    stats: noStats(),
  };
  for (const picture of pickSome(random, run.pictures, stickers)) {
    [picture.sticker] = pickSome(random, STICKER_IDS, 1);
  }
  const firstRules = rulesPerNight(tariff, 0);
  if (firstRules) run.tomorrow = pickSome(random, possibleRules(run, 0), firstRules);
  startNight({ run, tell });
  return run;
}

/** Everything the player can do right now. Swapping lamps in the shop is always possible and not listed. */
export function choices(run: Run): Choice[] {
  switch (run.phase) {
    case 'card':
      return choicesAtACard(run);
    case 'word':
      return choicesWithTheBlackout(run);
    case 'shop':
      return choicesInTheShop(run);
    case 'won':
      return [{ do: 'stay up' }];
    case 'lost':
      return [];
  }
}

function choicesAtACard(run: Run): Choice[] {
  const list: Choice[] = run.table.fan.map((_, card) => ({ do: 'take', card }));
  if (canFlipSwitch(run)) list.push({ do: 'switch' });
  list.push(...presents(run));
  for (const trick of new Set(run.tricks)) {
    if (canUse(run, trick)) list.push(...waysToUse(run, trick));
  }
  list.push({ do: 'call it a night' });
  return list;
}

/**
 * She wants no other lamp than the one she has kissed, and one is enough until your next card. In the dark nobody points:
 * there is nothing that a present could make true.
 */
function presents(run: Run): Choice[] {
  const { magic, kissed } = run.table;
  if (magic.honest || (run.phase === 'card' && isDarkCard(run))) return [];
  const lit = litSockets(run);
  return kissed.filter((socket) => lit.includes(socket)).map((socket) => ({ do: 'give', socket }));
}

function waysToUse(run: Run, trick: TrickId): Choice[] {
  const { fan, kissed, magic } = run.table;
  switch (trickKind(trick).target) {
    case 'card':
      return fan.flatMap((card, index) =>
        card.open || magic.seen.includes(index) ? [] : [{ do: 'trick', trick, card: index }],
      );
    case 'socket':
      return kissed.flatMap((from) =>
        lampsToKiss(run).map((socket): Choice => ({ do: 'trick', trick, socket, from })),
      );
    case 'part':
      return PARTS_TO_SWEETEN(run).map((part) => ({ do: 'trick', trick, part }));
    default:
      return [{ do: 'trick', trick }];
  }
}

function choicesWithTheBlackout(run: Run): Choice[] {
  const letters: Choice[] = canUse(run, 'letter') ? [{ do: 'trick', trick: 'letter' }] : [];
  if (!canTalk(run)) return [...letters, { do: 'give up' }];
  const bribes = run.dust >= bribePrice(run) && !run.table.magic.honest ? silentAtTheWords(run) : [];
  return [
    { do: 'say', word: 'mine' },
    { do: 'say', word: 'yours' },
    ...letters,
    ...bribes.map((part): Choice => ({ do: 'bribe', part })),
    ...presents(run),
  ];
}

function choicesInTheShop(run: Run): Choice[] {
  const { lamps, trick, sticker, hasKiss, notes, chosenNote } = run.shop!;
  const free = run.sockets.flatMap((lamp, socket) => (lamp ? [] : [socket]));
  const list: Choice[] = [];
  lamps.forEach((id, offer) => {
    if (id && run.dust >= lampKind(id).price)
      list.push(...free.map((socket): Choice => ({ do: 'buy lamp', offer, socket })));
  });
  if (trick && run.dust >= trickKind(trick).price && canCarryMore(run)) list.push({ do: 'buy trick' });
  if (sticker && run.dust >= stickerKind(sticker).price) {
    list.push(...run.pictures.map((_, picture): Choice => ({ do: 'buy sticker', picture })));
  }
  if (run.fuses < MOST_FUSES && run.dust >= fusePrice(run)) list.push({ do: 'buy fuse' });
  if (hasKiss && run.dust >= kissPrice(run))
    list.push(...socketsForGlass(run).map((socket): Choice => ({ do: 'buy kiss', socket })));
  if (run.dust >= rerollPrice(run)) list.push({ do: 'reroll' });
  notes.forEach((_, note) => {
    if (note !== chosenNote) list.push({ do: 'choose note', note });
  });
  run.sockets.forEach((lamp, socket) => {
    if (lamp) list.push({ do: 'sell', socket });
  });
  list.push({ do: 'next night' });
  return list;
}

/** Does what the player has chosen. Tells what happened, in the order in which it has to be shown. */
export function play(run: Run, choice: Choice, tell: (event: Event) => void = () => {}): void {
  const session: Session = { run, tell };
  if (run.shop) run.shop.isTouched = true;
  switch (choice.do) {
    case 'take':
      return takeCard(session, choice.card);
    case 'switch':
      return flipSwitch(session);
    case 'say':
      return sayWord(session, choice.word);
    case 'bribe':
      return bribe(session, choice.part);
    case 'give up':
      return giveUp(session);
    case 'call it a night':
      return callItANight(session);
    case 'give':
      return giveLamp(session, choice.socket);
    case 'trick':
      return useTrick(session, choice);
    case 'buy lamp':
      return buyLamp(session, choice.offer, choice.socket);
    case 'buy trick':
      return buyTrick(session);
    case 'buy sticker':
      return buySticker(session, choice.picture);
    case 'buy fuse':
      return buyFuse(session);
    case 'buy kiss':
      return buyKiss(session, choice.socket);
    case 'sell':
      return sellLamp(session, choice.socket);
    case 'arrange':
      return arrangeLamps(session, choice.order);
    case 'choose note':
      return chooseNote(session, choice.note);
    case 'reroll':
      return reroll(session);
    case 'next night':
      return leaveShop(session);
    case 'stay up':
      return openShop(session);
  }
}
