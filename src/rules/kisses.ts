/**
 * Her kisses. A lamp that she has kissed works twice, but it goes out if the round is lost.
 * After the week Watt sells kisses under glass: such a lamp works twice for good, and nothing can happen to it any more.
 */
import { isCounted } from './flares.ts';
import { isTonight } from './houserules.ts';
import { lampKind, type LampId } from './lamps.ts';
import type { Run, Session } from './model.ts';
import { pickSome } from './random.ts';
import { actingLamp, copiesItsNeighbour, timesLit } from './sockets.ts';

/**
 * She kisses lamps that have something to do in this round, and never the same one twice in a row: a kiss moves on.
 * Only if she has promised more kisses than there are other lamps, some of them stay where they are.
 * On the very first round she has not thought of it yet.
 */
export function chooseKisses(run: Run, kissedLast: readonly number[]): number[] {
  if (run.stats.rounds === 0) return [];
  const count = 1 + (isTonight(run, 'kissyNight') ? 1 : 0) + timesLit(run, 'kisses');
  const inviting = run.sockets.flatMap((_, socket) => (isWorthAKiss(run, socket) ? [socket] : []));
  const others = inviting.filter((socket) => !kissedLast.includes(socket));
  const kisses = pickSome(run.random, others, count);
  if (count === 1 || kisses.length === count) return kisses;
  const sameAgain = inviting.filter((socket) => kissedLast.includes(socket));
  return [...kisses, ...pickSome(run.random, sameAgain, count - kisses.length)];
}

/** Would it change anything in this round if the lamp in this socket worked twice? */
export function isWorthAKiss(run: Run, socket: number): boolean {
  const lamp = actingLamp(run, socket);
  if (!lamp || run.sockets[socket]!.underGlass) return false;
  const { on, canWork } = lampKind(lamp.id);
  const answersInARound = isCounted(lamp.id) || Object.keys(on).some((moment) => moment !== 'night');
  return answersInARound && (canWork?.(run, lamp) ?? true);
}

// ------------------------------------------------------------------ under glass

const FIRST_KISS = 10;
const DEARER_EVERY_TIME = 4;

export const kissPrice = ({ stats }: Run): number => FIRST_KISS + DEARER_EVERY_TIME * stats.kissesBought;

/** Some lamps would do nothing more if they worked twice: nobody can waste a kiss on them. */
const canWorkTwice = (id: LampId): boolean =>
  copiesItsNeighbour(id) || isCounted(id) || Object.keys(lampKind(id).on).length > 0;

/** Lamps that can still get a kiss under glass. */
export const socketsForGlass = ({ sockets }: Run): number[] =>
  sockets.flatMap((lamp, socket) => (lamp && !lamp.underGlass && canWorkTwice(lamp.id) ? [socket] : []));

export function putUnderGlass({ run, tell }: Session, socket: number): void {
  const lamp = run.sockets[socket]!;
  lamp.underGlass = true;
  run.stats.kissesBought++;
  tell({ type: 'kiss under glass', socket, lamp: lamp.id });
}
