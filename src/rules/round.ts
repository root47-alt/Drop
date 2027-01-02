/** One round: you take card after card, and either you flip the switch or the Blackout takes the light. */
import { endRow, takeBlackout } from './blackout.ts';
import { blackoutsIn, isDarkCard, picturesIn } from './claims.ts';
import { pairsBeforeTheSwitch, shuffleAndPoint, stickerOf } from './dealing.ts';
import { fire, strengthOf, type Occasion } from './flares.ts';
import { multiplyAmps, wattsOf } from './meter.ts';
import type { Claim, Picture, Run, Session } from './model.ts';
import { finishRound } from './night.ts';
import { PICTURES } from './pictures.ts';
import { layOpen } from './slips.ts';
import { stickerKind, type StickerId } from './stickers.ts';

/** Whoever looks at a round finds everything about it here. */
export { BRIBE, bribePrice } from './blackout.ts';
export { dealRound, pairsBeforeTheSwitch } from './dealing.ts';
export { wattsOf } from './meter.ts';

/** What a pair brings that you take while the light is off. */
const AMPS_IN_THE_DARK = 4;
const BOW_FACTOR = 1.5;
const JACKPOT_FACTOR = 2;

// ------------------------------------------------------------------ taking a card

export function takeCard(session: Session, card: number): void {
  const { run, tell } = session;
  const round = run.table;
  const wasFree = round.free;
  const { picture } = round.fan[card];
  round.free = false;
  run.stats.cards++;
  tell({ type: 'reveal', card, blackouts: blackoutsIn(round), claims: round.claims });
  layOpen(session, round.claims);
  round.magic.honest = false;
  if (picture) takePicture(session, card, picture);
  else takeBlackout(session, wasFree);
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
    (round.pairs === 4 ? 2 * strengthOf(run, 'toast') : 0) +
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

/** The switch flips by itself. Whatever the lamps have made of it, in the end all of it doubles. */
function winJackpot(session: Session): void {
  const { run, tell } = session;
  const { meter } = run.table;
  run.stats.jackpots++;
  tell({ type: 'jackpot' });
  fire(session, 'switch', { jackpot: true });
  fire(session, 'jackpot', { jackpot: true });
  multiplyAmps(meter, JACKPOT_FACTOR);
  tell({ type: 'doubled', meter: { ...meter } });
  finishRound(session, wattsOf(meter));
}

// ------------------------------------------------------------------ the switch

export const canFlipSwitch = (run: Run): boolean =>
  run.phase === 'card' && run.table.pairs >= pairsBeforeTheSwitch(run);

export function flipSwitch(session: Session): void {
  const { run, tell } = session;
  tell({ type: 'switch', blackouts: blackoutsIn(run.table), claims: run.table.claims });
  // The lamps have their last word, and everything goes to her head.
  fire(session, 'switch');
  finishRound(session, wattsOf(run.table.meter));
}
