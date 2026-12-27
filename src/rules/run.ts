/**
 * A run from the first night to the last one.
 * `newRun` starts it, `choices` lists what the player can do, `play` does it and tells what happened.
 */
import { LAMP_IDS, PLAIN_LAMPS, lampKind, type LampId } from './lamps.ts';
import { canUse, giveLamp, PARTS_TO_SWEETEN, useTrick } from './magic.ts';
import type { Choice, Event, Picture, Run, Session, Stats } from './model.ts';
import { SOCKETS, startNight } from './night.ts';
import { PICTURE_IDS } from './pictures.ts';
import { pickSome, randomFrom } from './random.ts';
import { canFlipSwitch, flipSwitch, giveUp, sayWord, takeCard } from './round.ts';
import {
  buyFuse,
  buyLamp,
  buySticker,
  buyTrick,
  canCarryMore,
  chooseNote,
  FUSE_PRICE,
  leaveShop,
  MOST_FUSES,
  newLamp,
  openShop,
  reroll,
  rerollPrice,
  sellLamp,
  swapLamps,
} from './shop.ts';
import { litSockets } from './sockets.ts';
import { STICKER_IDS, stickerKind } from './stickers.ts';
import { stringKind, type StringId } from './strings.ts';
import { fusesAtStart } from './tariffs.ts';
import { TRICK_IDS, trickKind, type TrickId } from './tricks.ts';

export interface RunOptions {
  start?: StringId;
  tariff?: number;
  /** What Watt can sell: everything the player has earned so far. */
  lamps?: readonly LampId[];
  tricks?: readonly TrickId[];
}

const NO_STATS: Omit<Stats, 'caught'> = {
  rounds: 0,
  cards: 0,
  bestWatts: 0,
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
  fullString: false,
  lostByLittle: false,
  won: false,
};

export function newRun(seed: number, options: RunOptions = {}, tell: Session['tell'] = () => {}): Run {
  const { start = 'leftovers', tariff = 1, lamps = LAMP_IDS, tricks = TRICK_IDS } = options;
  const { lamps: firstLamps, dust = 0, sockets = SOCKETS, stickers = 0 } = stringKind(start);
  const random = randomFrom(seed);
  const run: Run = {
    version: 1,
    seed: seed >>> 0,
    random,
    start,
    tariff,
    range: { lamps: lamps.filter((id) => !PLAIN_LAMPS.includes(id)), tricks: [...tricks] },
    phase: 'card',
    night: 0,
    again: false,
    round: 0,
    rounds: 0,
    pairsTonight: 0,
    caughtTonight: 0,
    lostTonight: 0,
    inARow: 0,
    limit: 0,
    head: 0,
    dust,
    fuses: fusesAtStart(tariff),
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
    stats: { ...NO_STATS, caught: { mouth: 0, eyes: 0, antennae: 0, wings: 0 } },
  };
  for (const picture of pickSome(random, run.pictures, stickers)) {
    [picture.sticker] = pickSome(random, STICKER_IDS, 1);
  }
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
  const { fan, magic, kissed } = run.table;
  const lit = litSockets(run);
  const list: Choice[] = fan.map((_, card) => ({ do: 'take', card }));
  if (canFlipSwitch(run)) list.push({ do: 'switch' });
  const wanted = magic.honest ? [] : kissed.filter((socket) => lit.includes(socket));
  list.push(...wanted.map((socket): Choice => ({ do: 'give', socket })));
  for (const trick of new Set(run.tricks)) if (canUse(run, trick)) list.push(...waysToUse(run, trick, lit));
  return list;
}

function waysToUse(run: Run, trick: TrickId, lit: readonly number[]): Choice[] {
  const { fan, kissed, magic } = run.table;
  switch (trickKind(trick).target) {
    case 'card':
      return fan.flatMap((card, index) =>
        card.open || magic.seen.includes(index) ? [] : [{ do: 'trick', trick, card: index }],
      );
    case 'socket':
      return lit.flatMap((socket) => (kissed.includes(socket) ? [] : [{ do: 'trick', trick, socket }]));
    case 'part':
      return PARTS_TO_SWEETEN(run).map((part) => ({ do: 'trick', trick, part }));
    default:
      return [{ do: 'trick', trick }];
  }
}

function choicesWithTheBlackout(run: Run): Choice[] {
  const list: Choice[] = [];
  if (run.table.words > 0) list.push({ do: 'say', word: 'mine' }, { do: 'say', word: 'yours' });
  if (canUse(run, 'letter')) list.push({ do: 'trick', trick: 'letter' });
  if (run.table.words === 0) list.push({ do: 'give up' });
  return list;
}

function choicesInTheShop(run: Run): Choice[] {
  const { lamps, trick, sticker, notes, chosenNote } = run.shop!;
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
  if (run.fuses < MOST_FUSES && run.dust >= FUSE_PRICE) list.push({ do: 'buy fuse' });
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
  switch (choice.do) {
    case 'take':
      return takeCard(session, choice.card);
    case 'switch':
      return flipSwitch(session);
    case 'say':
      return sayWord(session, choice.word);
    case 'give up':
      return giveUp(session);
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
    case 'sell':
      return sellLamp(session, choice.socket);
    case 'swap':
      return swapLamps(session, choice.from, choice.to);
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
