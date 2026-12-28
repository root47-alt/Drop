/** How a round begins: her fan, her slips, her kisses, and which part of her points where. */
import { pointAtCards } from './claims.ts';
import { fire } from './flares.ts';
import { isTonight } from './houserules.ts';
import { chooseKisses } from './kisses.ts';
import type { Card, Claim, Magic, Picture, Round, Run, Session } from './model.ts';
import { pickSome, rollBelow, shuffle } from './random.ts';
import { allFreshSlips } from './slips.ts';
import { timesLit } from './sockets.ts';
import type { StickerId } from './stickers.ts';
import { termsOf } from './tariffs.ts';

export const PICTURES_IN_HER_FAN = 6;
/** The first card of a round is free, so the switch works only from the second pair on: no charge without a risk. */
const PAIRS_BEFORE_THE_SWITCH = 2;
const PAIRS_UNDER_HER_HAND = 4;

export const pairsBeforeTheSwitch = (run: Run): number =>
  isTonight(run, 'handOnSwitch') ? PAIRS_UNDER_HER_HAND : PAIRS_BEFORE_THE_SWITCH;

export const NO_MAGIC: Magic = {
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

export function dealRound(session: Session): void {
  const { run, tell } = session;
  const kissedLast = run.table.kissed;
  run.table = newRound(run);
  run.table.kissed = chooseKisses(run, kissedLast);
  run.phase = 'card';
  run.stats.rounds++;
  tell({ type: 'deal', round: run.round, kissed: run.table.kissed });
  fire(session, 'deal');
  shuffleAndPoint(session);
}

function newRound(run: Run): Round {
  const fan = dealFan(run);
  return {
    fan,
    openPictures: fan.flatMap(({ picture, open }) => (picture && open ? [picture.id] : [])),
    claims: [],
    slips: allFreshSlips(run),
    pointedLast: '',
    meter: { volts: 0, amps: 1 },
    pairs: 0,
    onTable: [],
    quiet: 0,
    caught: [],
    kissed: [],
    free: termsOf(run.tariff).firstCardIsFree && !isTonight(run, 'coldStart'),
    returned: 0,
    talks: 0,
    wordClaims: [],
    rightWord: 'mine',
    timer: windUpTheTimer(run),
    magic: { ...NO_MAGIC, seen: [] },
  };
}

/** An egg timer rings after so many pairs: when you may flip the switch, and before you have them all. */
function windUpTheTimer(run: Run): number {
  if (!run.sockets.some((lamp) => lamp?.id === 'timer')) return 0;
  const soonest = pairsBeforeTheSwitch(run);
  return soonest + rollBelow(run.random, PICTURES_IN_HER_FAN - soonest);
}

function dealFan(run: Run): Card[] {
  const magnets = run.pictures.filter((picture) => stickerOf(run, picture) === 'magnet');
  const others = run.pictures.filter((picture) => !magnets.includes(picture));
  const inFan = [...magnets, ...pickSome(run.random, others, PICTURES_IN_HER_FAN)].slice(
    0,
    PICTURES_IN_HER_FAN,
  );
  const fan: Card[] = inFan.map((picture) => ({ picture, open: stickerOf(run, picture) === 'corner' }));
  const closed = fan.filter((card) => !card.open);
  const moreOpenCards = (isTonight(run, 'fullMoon') ? 1 : 0) + 2 * timesLit(run, 'keyhole');
  for (const card of pickSome(run.random, closed, moreOpenCards)) card.open = true;
  const blackouts = isTonight(run, 'twoBlackouts') ? 2 : 1;
  for (let n = 0; n < blackouts; n++) fan.push({ picture: null, open: false });
  return fan;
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

/** The sticker on a picture, unless she has wiped the cards tonight. */
export const stickerOf = (run: Run, picture: Picture): StickerId | null =>
  isTonight(run, 'cleanBacks') ? null : picture.sticker;
