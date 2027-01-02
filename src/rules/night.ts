/** One night: she can take a certain amount of light, and you have a few rounds to make her dizzy. */
import { fire, strengthOf } from './flares.ts';
import { houseRule, isTonight, payFor, type HouseRuleId } from './houserules.ts';
import { lampKind } from './lamps.ts';
import type { Run, Session } from './model.ts';
import { dealRound } from './dealing.ts';
import { openShop } from './shop.ts';
import { darkSockets } from './sockets.ts';
import { stringKind } from './strings.ts';
import { termsOf } from './tariffs.ts';

export const NIGHTS = 7;
export const ROUNDS = 4;
export const SOCKETS = 8;

/**
 * She trains every day: watts she can take, night by night.
 * A quarter or half of them, more or less, is a round number again: then what stands on her notes is true to the watt.
 */
export const LIMITS = [60, 240, 1200, 4800, 16_000, 40_000, 120_000];
/**
 * After the week she can take twice as much every night, and before long three, four, five times as much.
 * A good string of lights grows a lot faster than twice a night, and without a wall ahead nobody looks at a tag any more.
 */
const stepUp = (nightsBeyond: number): number => 2 + ((nightsBeyond - 1) * (nightsBeyond - 2)) / 8;
function timesTheLastNight(nightsBeyond: number): number {
  let times = 1;
  for (let nth = 1; nth <= nightsBeyond; nth++) times *= stepUp(nth);
  return times;
}

/**
 * Whoever dares to choose a nasty note gets dust. In the first two nights that would buy half a week, and on the last one
 * dust is worth nothing: there every dust that a note would have paid makes her a little weaker instead.
 */
const FIRST_NIGHT_THAT_PAYS = 2;
const WEAKER_FOR_EVERY_DUST = 0.05;

const DUST_FOR_A_NIGHT = 4;
const DUST_FOR_AN_UNUSED_ROUND = 1;
const DUST_FROM_HER_WINGS = 4;
/** So many times over what she can take, and the dust it shakes out of her wings: there is always a next goal, and it is worth a risk. */
const OVERLOAD: readonly { times: number; dust: number }[] = [
  { times: 2, dust: 1 },
  { times: 3, dust: 2 },
  { times: 5, dust: 4 },
  { times: 8, dust: 6 },
  { times: 12, dust: 8 },
  { times: 20, dust: 10 },
  { times: 30, dust: 12 },
  { times: 50, dust: 14 },
  { times: 100, dust: 16 },
  { times: 200, dust: 18 },
  { times: 500, dust: 20 },
  { times: 1000, dust: 22 },
];
export const OVERLOAD_STEPS: readonly number[] = OVERLOAD.map(({ times }) => times);

/** From so many times over on, she says one thing more in her sleep. */
const TALKATIVE: readonly number[] = [3, 8, 20];

/** From this night on (counted from 0) it takes some skill to win with only a few lamps. */
const HARD_WITHOUT_LIGHT = 3;

/** Rounds of a night when the sun is coming. */
export const ROUNDS_IN_A_HURRY = 3;
/** Rounds of every other night of this run. */
export const usualRounds = ({ start, tariff }: Run): number =>
  (stringKind(start).rounds ?? ROUNDS) - termsOf(tariff).roundsLess;

/** Counted from 0, like all nights. */
const LAST_OF_THE_WEEK = NIGHTS - 1;
/** After it the run is won. "Just cards" has none: there she comes back every night. */
const isLast = ({ justCards }: Run, night: number): boolean => !justCards && night === LAST_OF_THE_WEEK;
export const isLastNight = (run: Run): boolean => isLast(run, run.night);
const daringPays = (run: Run, night: number): boolean =>
  night >= FIRST_NIGHT_THAT_PAYS && !isLast(run, night);

/** The night that comes after this shop. */
export const nightAfterTheShop = (run: Run): number => (run.again ? run.night : run.night + 1);

/** Watts she can take in the night after this shop, if she holds these house rules. */
export const limitWith = (run: Run, rules: readonly HouseRuleId[]): number =>
  limitOf(run, nightAfterTheShop(run), rules);

/** Dust for daring to choose these house rules in this shop. */
export const dustWith = (run: Run, rules: readonly HouseRuleId[]): number =>
  !run.again && daringPays(run, nightAfterTheShop(run)) ? payFor(rules) : 0;

function limitOf(run: Run, night: number, rules: readonly HouseRuleId[]): number {
  const inTheWeek = LIMITS[Math.min(night, LAST_OF_THE_WEEK)];
  const beyond = timesTheLastNight(night - LAST_OF_THE_WEEK);
  const nastiness = rules.reduce((factor, id) => factor * (houseRule(id).limit ?? 1), 1);
  const daring = daringPays(run, night) ? 1 : 1 - WEAKER_FOR_EVERY_DUST * payFor(rules);
  const start = stringKind(run.start).limit ?? 1;
  return roundly(inTheWeek * beyond * nastiness * daring * start * termsOf(run.tariff).limit);
}

/**
 * Two figures are enough: 14,062 W would be hard to compare with anything.
 * A big number that begins with a 1 gets a third one, or a twentieth less would not show.
 */
function roundly(watts: number): number {
  const power = 10 ** Math.floor(Math.log10(watts));
  const figures = watts >= 1000 && watts < 2 * power ? 3 : 2;
  const step = Math.max(1, power / 10 ** (figures - 1));
  return Math.round(watts / step) * step;
}

export function startNight(session: Session): void {
  const { run, tell } = session;
  const paid = !run.again && daringPays(run, run.night) ? payFor(run.tomorrow) : 0;
  run.dust += paid;
  if (paid) run.stats.paidNotes++;
  run.shop = null;
  run.tonight = run.tomorrow;
  run.tomorrow = [];
  if (!run.again) run.pastRules.push(...run.tonight);
  run.again = false;
  run.round = 0;
  run.pairsTonight = 0;
  run.caughtTonight = 0;
  run.lostTonight = 0;
  run.paidTonight = 0;
  run.inARow = 0;
  run.rounds = isTonight(run, 'hurry') ? ROUNDS_IN_A_HURRY : usualRounds(run);
  run.head = 0;
  run.limit = limitOf(run, run.night, run.tonight);
  for (const lamp of run.sockets) if (lamp) lamp.dark = false;
  run.table.kissed = [];
  tell({ type: 'night', night: run.night, limit: run.limit, rules: run.tonight, paid });
  fire(session, 'night');
  dealRound(session);
}

/** The light of a round goes to her head. Then she flops, wants another round, or is still sober. */
export function finishRound(session: Session, watts: number): void {
  const { run, tell } = session;
  const before = run.head;
  run.head = isTonight(run, 'allAtOnce') ? Math.max(before, watts) : before + watts;
  run.round++;
  run.stats.bestWatts = Math.max(run.stats.bestWatts, watts);
  if (watts > 0) tell({ type: 'to her head', watts, before, after: run.head, limit: run.limit });
  burnDown(session);

  if (run.head >= run.limit) sheFlops(session);
  else if (run.round < run.rounds) dealRound(session);
  else sheStaysSober(session);
}

/** Candles live for a few rounds only, except under glass. While they are out they do not burn down. */
function burnDown({ run, tell }: Session): void {
  run.sockets.forEach((lamp, socket) => {
    if (!lamp || lamp.dark || lamp.underGlass || !lampKind(lamp.id).burnsFor) return;
    lamp.grown--;
    if (lamp.grown > 0) return;
    run.sockets[socket] = null;
    tell({ type: 'burned down', socket, lamp: lamp.id });
  });
}

export const overloadDust = (overload: number): number =>
  OVERLOAD.findLast(({ times }) => overload >= times)?.dust ?? 0;

/** The more light, the more she says in her sleep. */
export const sentencesFor = (overload: number): number =>
  1 + TALKATIVE.filter((times) => overload >= times).length;

/** What falls off her wings if she has flopped with so many times over what she can take. */
export function dustOfAFlop(run: Run, overload: number): number {
  const unusedRounds = run.rounds - run.round;
  const forTooMuch = overloadDust(overload) * (1 + strengthOf(run, 'plasma'));
  return (
    DUST_FOR_A_NIGHT - termsOf(run.tariff).dustLess + unusedRounds * DUST_FOR_AN_UNUSED_ROUND + forTooMuch
  );
}

function sheFlops(session: Session): void {
  const { run, tell } = session;
  const overload = run.head / run.limit;
  const unusedRounds = run.rounds - run.round;
  const dust = dustOfAFlop(run, overload);
  run.dust += dust;
  countVictory(run, overload, unusedRounds);
  fire(session, 'flop', { roundsLeft: unusedRounds });
  tell({ type: 'she flops', overload, dust, sentences: sentencesFor(overload) });
  if (run.night === LAST_OF_THE_WEEK) winTheWeek(session);
  if (run.phase !== 'won') openShop(session);
}

/** She has slept for the seventh time. Usually that is the end of it, and you decide whether you stay up. */
function winTheWeek({ run, tell }: Session): void {
  run.stats.won = true;
  if (!run.justCards) run.phase = 'won';
  tell({ type: 'won' });
}

function countVictory(run: Run, overload: number, unusedRounds: number): void {
  const { stats } = run;
  stats.mostOverload = Math.max(stats.mostOverload, overload);
  stats.mostDust = Math.max(stats.mostDust, run.dust);
  if (run.round === 1) stats.firstRoundNights++;
  if (unusedRounds === 0) stats.lastRoundNights++;
  if (run.caughtTonight === 0) stats.blindNights++;
  if (run.lostTonight >= 3) stats.comebackNights++;
  const lights = run.sockets.length - darkSockets(run);
  if (lights <= 3 && run.night >= HARD_WITHOUT_LIGHT) stats.darkNights++;
}

/** You know that you cannot win this night any more. Nobody has to play it to the end. */
export function callItANight(session: Session): void {
  session.run.round = session.run.rounds;
  sheStaysSober(session);
}

/** She is not even warm. With a spare fuse she takes a lamp home and comes again tomorrow, without one she takes them all. */
function sheStaysSober(session: Session): void {
  const { run, tell } = session;
  if (run.head > run.limit * 0.9) run.stats.lostByLittle = true;
  if (run.fuses === 0) {
    run.phase = 'lost';
    tell({ type: 'lights out' });
    return;
  }
  run.fuses--;
  run.again = true;
  run.dust += DUST_FROM_HER_WINGS;
  tell({ type: 'still sober', takes: takeLampsHome(run), dust: DUST_FROM_HER_WINGS });
  openShop(session);
}

/** She takes the lamp she kissed last, and on the higher tariffs your dearest one as well. What is under glass she cannot take. */
function takeLampsHome(run: Run): { socket: number; lamp: ReturnType<typeof lampIn> }[] {
  const sockets = run.sockets.flatMap((lamp, socket) => (lamp && !lamp.underGlass ? [socket] : []));
  const dearestFirst = sockets.sort(
    (a, b) => lampKind(lampIn(run, b)).price - lampKind(lampIn(run, a)).price,
  );
  const kissed = run.table.kissed.filter((socket) => run.sockets[socket]);
  const favourites = [...new Set([...kissed.slice(0, 1), ...dearestFirst])];
  return favourites.slice(0, termsOf(run.tariff).lampsSheTakes).map((socket) => {
    const lamp = lampIn(run, socket);
    run.sockets[socket] = null;
    return { socket, lamp };
  });
}

const lampIn = (run: Run, socket: number) => run.sockets[socket]!.id;
