/** One round: she deals, you take card after card, and either you flip the switch or the Blackout takes the charge. */
import {
  blackoutsIn,
  canTalk,
  isDarkCard,
  picturesIn,
  pointAtCards,
  pointAtWord,
  pointAtWords,
} from './claims.ts';
import { answersOf, fire, strengthOf, type Occasion } from './flares.ts';
import { isTonight } from './houserules.ts';
import { lampKind, type LampId } from './lamps.ts';
import type {
  Card,
  Claim,
  Magic,
  Meter,
  Part,
  Picture,
  Round,
  Run,
  Session,
  Word,
  WordClaim,
} from './model.ts';
import { finishRound } from './night.ts';
import { PICTURES } from './pictures.ts';
import { pickSome, rollBelow, shuffle } from './random.ts';
import { allFreshSlips, useSlips } from './slips.ts';
import { isLit, litSockets, workingLamp } from './sockets.ts';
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
  sweetCards: 0,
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
    talks: 0,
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
  const moreOpenCards = (isTonight(run, 'fullMoon') ? 1 : 0) + (isLit(run, 'keyhole') ? 1 : 0);
  for (const card of pickSome(run.random, fan, moreOpenCards)) card.open = true;
  const blackouts = isTonight(run, 'twoBlackouts') ? 2 : 1;
  for (let n = 0; n < blackouts; n++) fan.push({ picture: null, open: false });
  return fan;
}

/** Lamps that work without a moment of their own, and work twice when kissed. */
const WORTH_A_KISS: readonly LampId[] = ['fairy', 'mirror', 'toast', 'cuckoo', 'plasma'];

/**
 * She kisses lamps that have something to do, and never the same one twice in a row.
 * On the very first round she has not thought of it yet.
 */
function chooseKisses(run: Run): number[] {
  if (run.stats.rounds === 0) return [];
  const kissedLast = run.table.kissed;
  const count = 1 + (isTonight(run, 'kissyNight') ? 1 : 0) + (isLit(run, 'kisses') ? 1 : 0);
  const useful = run.sockets.flatMap((_, socket) => {
    if (kissedLast.includes(socket)) return [];
    const lamp = workingLamp(run, socket);
    const isUseful = lamp && (WORTH_A_KISS.includes(lamp.id) || Object.keys(lampKind(lamp.id).on).length > 0);
    return isUseful ? [socket] : [];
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
  Object.assign(round.magic, { seesLies: false, seen: [] });
  round.magic.bow = isTonight(run, 'bow') ? rollBelow(run.random, round.fan.length) : null;
  pointAtCards(run);
  tell({ type: 'points', claims: shownClaims(round.claims), shuffled: true });
}

/** What everybody may know about a claim: not whether it is a lie. */
export const shownClaims = (claims: readonly Claim[]): Omit<Claim, 'lie'>[] =>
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
  round.magic.honest = false;
  sugarMelts(round.magic);
  if (picture) takePicture(session, card, picture);
  else takeBlackout(session, wasFree);
}

function sugarMelts(magic: Magic): void {
  if (!magic.sweet || --magic.sweetCards > 0) return;
  magic.sweet = null;
}

function spendSlips({ run, tell }: Session, used: readonly { part: Part; lie: boolean }[]): void {
  for (const part of useSlips(run, used)) tell({ type: 'fresh slips', part });
}

function takePicture(session: Session, card: number, picture: Picture): void {
  const { run, tell } = session;
  const round = run.table;
  const claims = round.claims.filter((claim) => claim.card === card);
  const truths = round.claims.filter((claim) => !claim.lie);
  const atEnd = card === 0 || card === round.fan.length - 1;
  const inTheDark = isDarkCard(run);
  const hadBow = round.magic.bow === card;
  const wasQuiet = round.quiet > 0;
  const quiet = claims.length === 0;

  round.fan.splice(card, 1);
  round.onTable.push(picture);
  round.pairs++;
  run.pairsTonight++;
  round.quiet = quiet ? round.quiet + 1 : 0;

  countPair(session, picture, { quiet, changed: round.pairs > 1 && quiet !== wasQuiet, atEnd });
  if (claims.some((claim) => claim.lie)) catchLiars(session, picture, claims);
  else if (round.claims.some((claim) => claim.lie)) endRow(session);
  for (const { part } of truths) fire(session, 'truth', { part });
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
function countPair(session: Session, picture: Picture, how: Occasion): void {
  const { run, tell } = session;
  const round = run.table;
  const sticker = stickerOf(run, picture);
  const { volts } = PICTURES[picture.id];
  const times =
    round.magic.nextPairCounts +
    (sticker === 'bell' ? 1 : 0) +
    (round.pairs === 4 ? strengthOf(run, 'toast') : 0) +
    (run.pairsTonight % 3 === 0 ? strengthOf(run, 'cuckoo') : 0);
  round.magic.nextPairCounts = 1;
  for (let nth = 1; nth <= times; nth++) {
    round.meter.volts += volts;
    tell({ type: 'pair', picture, volts, nth, meter: { ...round.meter } });
    if (sticker) useSticker(session, sticker);
    fire(session, 'pair', { ...how, sticker, picture: picture.id, worth: volts });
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

/** Everybody who lied about this card is caught. In a row, every lie brings one amp more than the one before. The row lives all night. */
function catchLiars(session: Session, picture: Picture, claims: readonly Claim[]): void {
  const { run, tell } = session;
  const round = run.table;
  const countsTwice = stickerOf(run, picture) === 'lips';
  const liars = claims
    .filter((claim) => claim.lie)
    .flatMap(({ part }) => (countsTwice ? [part, part] : [part]));
  liars.forEach((part, index) => {
    const amps = ++run.inARow;
    round.meter.amps += amps;
    round.caught.push(part);
    run.caughtTonight++;
    run.stats.caught[part]++;
    run.stats.longestRow = Math.max(run.stats.longestRow, run.inARow);
    tell({ type: 'caught', part, amps, meter: { ...round.meter } });
    fire(session, 'lie', { part, nth: index + 1 });
  });
  if (liars.length && new Set(round.caught).size === 4) run.stats.fullConfessions++;
}

/** She got away with a lie, or you hold the Blackout. */
function endRow({ run, tell }: Session): void {
  if (run.inARow === 0) return;
  run.inARow = 0;
  tell({ type: 'got away' });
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

/** The first card of a round is free, so the switch works only from the second pair on: no charge without a risk. */
const PAIRS_BEFORE_THE_SWITCH = 2;
const PAIRS_UNDER_HER_HAND = 4;

export const pairsBeforeTheSwitch = (run: Run): number =>
  isTonight(run, 'handOnSwitch') ? PAIRS_UNDER_HER_HAND : PAIRS_BEFORE_THE_SWITCH;

export const canFlipSwitch = (run: Run): boolean =>
  run.phase === 'card' && run.table.pairs >= pairsBeforeTheSwitch(run);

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
  if (!free && isSaved(session)) {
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
  endRow(session);
  const isHopeless = !canTalk(run) && !run.tricks.includes('letter');
  tell({ type: 'blackout', canTalk: !isHopeless });
  fire(session, 'blackout');
  if (isHopeless) {
    loseRound(session);
    return;
  }
  run.phase = 'word';
  if (canTalk(run)) pointAtWords(run);
  else round.wordClaims = [];
  tell({ type: 'words', claims: shownWordClaims(round), nth: round.talks + 1 });
}

const shownWordClaims = ({ wordClaims }: Round): Omit<WordClaim, 'lie'>[] =>
  wordClaims.map(({ part, word }) => ({ part, word }));

/** An umbrella on a picture saves you once, and so does a UFO that has not flown tonight. */
function isSaved({ run, tell }: Session): boolean {
  const { magic } = run.table;
  const ufo = litSockets(run).find((at) => {
    const lamp = workingLamp(run, at);
    return lamp?.id === 'ufo' && lamp.grown > 0;
  });
  if (magic.umbrella) magic.umbrella = false;
  else if (ufo !== undefined) run.sockets[ufo]!.grown = 0;
  else return false;
  tell({ type: 'umbrella', socket: ufo ?? null });
  return true;
}

/** You hold the Blackout and say "mine!" or "yours!". `word` is null if a love letter speaks for you. */
export function sayWord(session: Session, word: Word | null): void {
  const { run, tell } = session;
  const round = run.table;
  const works = word === null || word === round.rightWord;
  if (word) round.talks++;
  tell({ type: 'word', word, works, claims: round.wordClaims });
  if (!round.magic.honest) spendSlips(session, round.wordClaims);
  if (!works) {
    loseRound(session);
    return;
  }
  round.returned++;
  run.stats.returned++;
  run.phase = 'card';
  fire(session, 'returned');
  shuffleAndPoint(session);
}

/** Dust loosens every tongue: one more part of her points at a word. */
export const BRIBE = 2;

export function bribe({ run, tell }: Session, part: Part): void {
  run.dust -= BRIBE;
  const claim = pointAtWord(run, part);
  run.table.wordClaims.push(claim);
  tell({ type: 'bribe', claim: { part, word: claim.word }, dust: BRIBE });
}

/** She thinks again about the two words. Whoever has just got a lamp from you tells the truth now. */
export function pointAtWordsAgain({ run, tell }: Session, parts: readonly Part[]): void {
  const round = run.table;
  round.wordClaims = parts.map((part) => pointAtWord(run, part));
  tell({ type: 'words', claims: shownWordClaims(round), nth: round.talks + 1 });
}

/** Without a word and without a letter there is only one thing left to do. */
export const giveUp = (session: Session): void => loseRound(session);

function loseRound(session: Session): void {
  const { run, tell } = session;
  const round = run.table;
  const watts = wattsOf(round.meter);
  const hasFuse = isLit(run, 'fuse');
  const saved = round.magic.safe || hasFuse ? Math.ceil(watts / 2) : 0;
  run.lostTonight++;
  run.stats.lostRounds++;
  run.stats.biggestLoss = Math.max(run.stats.biggestLoss, watts - saved);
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
