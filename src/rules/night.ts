/** One night: she can take a certain amount of light, and you have a few rounds to make her dizzy. */
import { fire, strengthOf } from './flares.ts';
import { houseRule, isTonight, payFor } from './houserules.ts';
import { lampKind } from './lamps.ts';
import type { Run, Session } from './model.ts';
import { dealRound } from './round.ts';
import { openShop } from './shop.ts';
import { darkSockets } from './sockets.ts';
import { stringKind } from './strings.ts';
import { lampsSheTakes, limitFactor } from './tariffs.ts';

export const NIGHTS = 7;
export const ROUNDS = 4;
export const SOCKETS = 8;

/** She trains every day: watts she can take, night by night. */
export const LIMITS = [60, 150, 420, 1200, 3500, 10000, 26000];
/** After the week she can take twice as much every night. */
const ENDLESS_GROWTH = 2;

const DUST_FOR_A_NIGHT = 4;
const DUST_FOR_AN_UNUSED_ROUND = 1;
const DUST_FROM_HER_WINGS = 4;
/** So many times over what she can take. Every step makes more dust fall off her wings, so there is always a next goal. */
export const OVERLOAD_STEPS: readonly number[] = [2, 3, 5, 8, 12, 20, 30, 50, 100, 200, 500, 1000];

/** From this night on (counted from 0) it takes some skill to win with only a few lamps. */
const HARD_WITHOUT_LIGHT = 3;

export const isLastNight = (run: Run): boolean => run.night === NIGHTS - 1;

function limitOf(run: Run): number {
  const inTheWeek = LIMITS[Math.min(run.night, NIGHTS - 1)];
  const beyond = ENDLESS_GROWTH ** Math.max(0, run.night - NIGHTS + 1);
  const rules = run.tonight.reduce((factor, id) => factor * (houseRule(id).limit ?? 1), 1);
  const start = stringKind(run.start).limit ?? 1;
  return Math.round(inTheWeek * beyond * rules * start * limitFactor(run.tariff));
}

export function startNight(session: Session): void {
  const { run, tell } = session;
  const paid = run.again ? 0 : payFor(run.tomorrow);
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
  run.inARow = 0;
  run.rounds = isTonight(run, 'hurry') ? 3 : (stringKind(run.start).rounds ?? ROUNDS);
  run.head = 0;
  run.limit = limitOf(run);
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

  if (run.head >= run.limit) sheFlops(session);
  else if (run.round < run.rounds) dealRound(session);
  else sheStaysSober(session);
}

/** Two for the first step, and one more for every other one. */
export function overloadDust(overload: number): number {
  const steps = OVERLOAD_STEPS.filter((times) => overload >= times).length;
  return steps === 0 ? 0 : steps + 1;
}

/** What falls off her wings if she has flopped with so many times over what she can take. */
export function dustOfAFlop(run: Run, overload: number): number {
  const unusedRounds = run.rounds - run.round;
  const forTooMuch = overloadDust(overload) * (1 + strengthOf(run, 'plasma'));
  return DUST_FOR_A_NIGHT + unusedRounds * DUST_FOR_AN_UNUSED_ROUND + forTooMuch;
}

function sheFlops(session: Session): void {
  const { run, tell } = session;
  const overload = run.head / run.limit;
  const unusedRounds = run.rounds - run.round;
  const dust = dustOfAFlop(run, overload);
  run.dust += dust;
  countVictory(run, overload, unusedRounds);
  fire(session, 'flop', { roundsLeft: unusedRounds });
  tell({ type: 'she flops', overload, dust });
  if (isLastNight(run)) {
    run.phase = 'won';
    run.stats.won = true;
    tell({ type: 'won' });
    return;
  }
  openShop(session);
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

/** She takes the lamp she kissed last, and on the higher tariffs your dearest one as well. */
function takeLampsHome(run: Run): { socket: number; lamp: ReturnType<typeof lampIn> }[] {
  const sockets = run.sockets.flatMap((lamp, socket) => (lamp ? [socket] : []));
  const dearestFirst = sockets.sort(
    (a, b) => lampKind(lampIn(run, b)).price - lampKind(lampIn(run, a)).price,
  );
  const kissed = run.table.kissed.filter((socket) => run.sockets[socket]);
  const favourites = [...new Set([...kissed.slice(0, 1), ...dearestFirst])];
  return favourites.slice(0, lampsSheTakes(run.tariff)).map((socket) => {
    const lamp = lampIn(run, socket);
    run.sockets[socket] = null;
    return { socket, lamp };
  });
}

const lampIn = (run: Run, socket: number) => run.sockets[socket]!.id;
