/** One round: she deals, you take card after card, and either you flip the switch or the Blackout takes the charge. */
import { blackoutsIn, isBlackout, isDarkCard, picturesIn, pointAtCards, pointAtWords } from './claims.ts';
import { answersOf, fire, strengthOf } from './flares.ts';
import { isTonight } from './houserules.ts';
import { lampKind } from './lamps.ts';
import type { Card, Claim, Magic, Meter, Part, Picture, Round, Run, Session, Word } from './model.ts';
import { finishRound } from './night.ts';
import { PICTURES } from './pictures.ts';
import { pickSome, rollBelow, shuffle } from './random.ts';
import { allFreshSlips, useSlips } from './slips.ts';
import { isLit, workingLamp } from './sockets.ts';
import { stickerKind, type StickerId } from './stickers.ts';
import { firstCardIsFree } from './tariffs.ts';

export const PICTURES_IN_HER_FAN = 6;
/** What a pair brings that you take while the light is off. */
const AMPS_IN_THE_DARK = 4;
const BOW_FACTOR = 1.5;

const NO_MAGIC: Magic = {
  honest: false,
  seesLies: false,
  sweet: null,
  safe: false,
  umbrella: false,
  nextPairCounts: 1,
  seen: [],
  bow: null,
};

// ------------------------------------------------------------------ dealing

export function dealRound(session: Session): void {
  const { run, tell } = session;
  burnDown(session);
  run.table = newRound(run);
  run.phase = 'card';
  run.stats.rounds++;
  tell({ type: 'deal', round: run.round, kissed: run.table.kissed });
  fire(session, 'deal');
  shuffleAndPoint(session);
}

function newRound(run: Run): Round {
  return {
    fan: dealFan(run),
    claims: [],
    slips: allFreshSlips(run),
    pointedLast: '',
    meter: { volts: 0, amps: 1 },
    pairs: 0,
    onTable: [],
    quiet: 0,
    caught: [],
    kissed: chooseKisses(run),
    free: firstCardIsFree(run.tariff) && !isTonight(run, 'coldStart'),
    returned: 0,
    words: isTonight(run, 'earsShut') ? 0 : 1,
    wordClaims: [],
    rightWord: 'mine',
    magic: { ...NO_MAGIC, seen: [] },
  };
}

function dealFan(run: Run): Card[] {
  const magnets = run.pictures.filter((picture) => stickerOf(run, picture) === 'magnet');
  const others = run.pictures.filter((picture) => !magnets.includes(picture));
  const inFan = [...magnets, ...pickSome(run.random, others, PICTURES_IN_HER_FAN)].slice(
    0,
    PICTURES_IN_HER_FAN,
  );
  const fan: Card[] = inFan.map((picture) => ({ picture, open: stickerOf(run, picture) === 'corner' }));
  if (isTonight(run, 'fullMoon')) fan[rollBelow(run.random, fan.length)].open = true;
  const blackouts = isTonight(run, 'twoBlackouts') ? 2 : 1;
  for (let n = 0; n < blackouts; n++) fan.push({ picture: null, open: false });
  return fan;
}

/** She kisses lamps that have something to do. On the very first round she has not thought of it yet. */
function chooseKisses(run: Run): number[] {
  if (run.stats.rounds === 0) return [];
  const count = 1 + (isTonight(run, 'kissyNight') ? 1 : 0) + (isLit(run, 'kisses') ? 1 : 0);
  const useful = run.sockets.flatMap((_, socket) => {
    const lamp = workingLamp(run, socket);
    return lamp && (lamp.id === 'fairy' || lamp.id === 'toast' || Object.keys(lampKind(lamp.id).on).length)
      ? [socket]
      : [];
  });
  return pickSome(run.random, useful, count);
}

/** Candles live for a few rounds only. */
function burnDown({ run, tell }: Session): void {
  run.sockets.forEach((lamp, socket) => {
    if (!lamp || !lampKind(lamp.id).burnsFor) return;
    if (lamp.grown > 0) {
      lamp.grown--;
      return;
    }
    run.sockets[socket] = null;
    tell({ type: 'burned down', socket, lamp: lamp.id });
  });
}

export function shuffleAndPoint({ run, tell }: Session): void {
  const round = run.table;
  shuffle(run.random, round.fan);
  Object.assign(round.magic, { honest: false, seesLies: false, seen: [] });
  round.magic.bow = isTonight(run, 'bow') ? rollBelow(run.random, round.fan.length) : null;
  pointAtCards(run);
  tell({ type: 'points', claims: shownClaims(round.claims) });
}

/** What everybody may know about a claim: not whether it is a lie. */
const shownClaims = (claims: readonly Claim[]): Omit<Claim, 'lie'>[] =>
  claims.map(({ part, card }) => ({ part, card }));

// ------------------------------------------------------------------ taking a card

export function takeCard(session: Session, card: number): void {
  const { run, tell } = session;
  const round = run.table;
  const wasFree = round.free;
  const { picture } = round.fan[card];
  round.free = false;
  run.stats.cards++;
  tell({ type: 'reveal', card, blackouts: blackoutsIn(round), claims: round.claims });
  if (!round.magic.honest) spendSlips(session, round.claims);
  if (picture) takePicture(session, card, picture);
  else takeBlackout(session, wasFree);
}

function spendSlips({ run, tell }: Session, used: readonly { part: Part; lie: boolean }[]): void {
  for (const part of useSlips(run, used)) tell({ type: 'fresh slips', part });
}

function takePicture(session: Session, card: number, picture: Picture): void {
  const { run, tell } = session;
  const round = run.table;
  const claims = round.claims.filter((claim) => claim.card === card);
  const inTheDark = isDarkCard(run);
  const hadBow = round.magic.bow === card;
  const wasQuiet = round.quiet > 0;
  const quiet = claims.length === 0;

  round.fan.splice(card, 1);
  round.onTable.push(picture);
  round.pairs++;
  run.pairsTonight++;
  round.quiet = quiet ? round.quiet + 1 : 0;

  countPair(session, picture, { quiet, changed: round.pairs > 1 && quiet !== wasQuiet });
  catchLiars(session, picture, claims);
  if (hadBow) {
    multiplyAmps(round.meter, BOW_FACTOR);
    tell({ type: 'bow', meter: { ...round.meter } });
  }
  if (inTheDark) {
    round.meter.amps += AMPS_IN_THE_DARK;
    tell({ type: 'in the dark', meter: { ...round.meter } });
  }

  if (picturesIn(round) === 0) winJackpot(session);
  else shuffleAndPoint(session);
}

/** A pair brings its volts, its sticker does its bit, and the lamps answer. Some pairs count more than once. */
function countPair(session: Session, picture: Picture, how: { quiet: boolean; changed: boolean }): void {
  const { run, tell } = session;
  const round = run.table;
  const sticker = stickerOf(run, picture);
  const { volts } = PICTURES[picture.id];
  const times =
    round.magic.nextPairCounts +
    (sticker === 'bell' ? 1 : 0) +
    (round.pairs === 4 ? strengthOf(run, 'toast') : 0);
  round.magic.nextPairCounts = 1;
  for (let nth = 1; nth <= times; nth++) {
    round.meter.volts += volts;
    tell({ type: 'pair', picture, volts, nth, meter: { ...round.meter } });
    if (sticker) useSticker(session, sticker);
    fire(session, 'pair', { ...how, sticker });
  }
}

function useSticker({ run, tell }: Session, sticker: StickerId): void {
  const { volts = 0, amps = 0, dust = 0 } = stickerKind(sticker);
  const round = run.table;
  round.meter.volts += volts;
  round.meter.amps += amps;
  run.dust += dust;
  if (sticker === 'umbrella') round.magic.umbrella = true;
  if (volts || amps || dust || sticker === 'umbrella')
    tell({ type: 'sticker', sticker, meter: { ...round.meter } });
}

/** Everybody who lied about this card is caught. */
function catchLiars(session: Session, picture: Picture, claims: readonly Claim[]): void {
  const { run, tell } = session;
  const round = run.table;
  const countsTwice = stickerOf(run, picture) === 'lips';
  const liars = claims
    .filter((claim) => claim.lie)
    .flatMap(({ part }) => (countsTwice ? [part, part] : [part]));
  liars.forEach((part, index) => {
    round.meter.amps++;
    round.caught.push(part);
    run.stats.caught[part]++;
    tell({ type: 'caught', part, meter: { ...round.meter } });
    fire(session, 'lie', { part, nth: index + 1 });
  });
  if (liars.length && new Set(round.caught).size === 4) run.stats.fullConfessions++;
}

function winJackpot(session: Session): void {
  const { run, tell } = session;
  multiplyAmps(run.table.meter, 2);
  run.stats.jackpots++;
  tell({ type: 'jackpot', meter: { ...run.table.meter } });
  fire(session, 'jackpot', { jackpot: true });
  release(session, true);
}

// ------------------------------------------------------------------ the switch

export const canFlipSwitch = (run: Run): boolean =>
  run.phase === 'card' && run.table.pairs >= (isTonight(run, 'handOnSwitch') ? 4 : 1);

export function flipSwitch(session: Session): void {
  const { run, tell } = session;
  tell({ type: 'switch', blackouts: blackoutsIn(run.table), claims: run.table.claims });
  release(session, false);
}

/** The lamps have their last word, and everything goes to her head. */
function release(session: Session, jackpot: boolean): void {
  fire(session, 'switch', { jackpot });
  finishRound(session, wattsOf(session.run.table.meter));
}

export const wattsOf = ({ volts, amps }: Meter): number => volts * amps;

function multiplyAmps(meter: Meter, factor: number): void {
  meter.amps = Math.ceil(meter.amps * factor);
}

// ------------------------------------------------------------------ the Blackout

function takeBlackout(session: Session, free: boolean): void {
  const { run, tell } = session;
  const round = run.table;
  if (!free && round.magic.umbrella) {
    round.magic.umbrella = false;
    tell({ type: 'umbrella' });
    shuffleAndPoint(session);
    return;
  }
  run.stats.blackouts++;
  if (free) {
    tell({ type: 'free blackout' });
    fire(session, 'blackout', { free });
    shuffleAndPoint(session);
    return;
  }
  const canTalk = round.words > 0 || run.tricks.includes('letter');
  tell({ type: 'blackout', canTalk });
  fire(session, 'blackout');
  if (!canTalk) {
    loseRound(session);
    return;
  }
  run.phase = 'word';
  pointAtWords(run);
  tell({ type: 'words', claims: round.wordClaims.map(({ part, word }) => ({ part, word })) });
}

/** You hold the Blackout and say "mine!" or "yours!". `word` is null if a love letter speaks for you. */
export function sayWord(session: Session, word: Word | null): void {
  const { run, tell } = session;
  const round = run.table;
  const works = word === null || word === round.rightWord;
  if (word) round.words--;
  tell({ type: 'word', word, works, claims: round.wordClaims });
  spendSlips(session, round.wordClaims);
  if (!works) {
    loseRound(session);
    return;
  }
  round.returned++;
  run.stats.returned++;
  run.phase = 'card';
  shuffleAndPoint(session);
}

/** Without a word and without a letter there is only one thing left to do. */
export function giveUp(session: Session): void {
  spendSlips(session, session.run.table.wordClaims);
  loseRound(session);
}

function loseRound(session: Session): void {
  const { run, tell } = session;
  const round = run.table;
  const watts = wattsOf(round.meter);
  const hasFuse = isLit(run, 'fuse');
  const saved = round.magic.safe ? watts : hasFuse ? Math.ceil(watts / 2) : 0;
  run.stats.lostRounds++;
  tell({ type: 'charge lost', saved });
  fire(session, 'lost');
  if (!hasFuse) putOutKissedLamps(session);
  finishRound(session, saved);
}

function putOutKissedLamps({ run, tell }: Session): void {
  for (const socket of run.table.kissed) {
    const lamp = run.sockets[socket];
    if (!lamp) continue;
    lamp.dark = true;
    run.stats.lampsOut++;
    tell({ type: 'lamp out', socket });
  }
}

/** The sticker on a picture, unless she has wiped the cards tonight. */
export const stickerOf = (run: Run, picture: Picture): StickerId | null =>
  isTonight(run, 'cleanBacks') ? null : picture.sticker;

export { answersOf };
