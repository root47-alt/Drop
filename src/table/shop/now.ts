/**
 * What does this lamp do right now? For those whose own sentence cannot say it: they count something, or do what their neighbour does.
 * A copy of the run goes on to tomorrow and the lamp answers there. So a paper never says anything else than the rules.
 */
import { fire } from '../../rules/flares.ts';
import { isTonight, type HouseRuleId } from '../../rules/houserules.ts';
import { lampKind, type LampId, type Moment } from '../../rules/lamps.ts';
import type { Event, Lamp, Run } from '../../rules/model.ts';
import { newLamp, socketFor } from '../../rules/shop.ts';
import { actingLamp } from '../../rules/sockets.ts';
import { tomorrowWith } from './ahead.ts';

/** They count something that hangs or lies there already, or wait for it, and answer at this moment. */
const COUNTING: Partial<Record<LampId, Moment>> = {
  twin: 'switch',
  chandelier: 'switch',
  cone: 'switch',
  piggy: 'switch',
  saver: 'deal',
  prism: 'switch',
  fireflies: 'switch',
};

/** These always answer the same, so only a lamp that copies them has to say what they do. */
const STEADY: Partial<Record<LampId, Moment>> = { candle: 'switch', taped: 'switch' };

/** They do the work of the lamp beside them. */
const COPYING: readonly LampId[] = ['fairy', 'mirror'];

export interface Now {
  /** Whose work it is, if it is not its own. `null`: there is nobody whose work it could do. */
  copies?: LampId | null;
  volts: number;
  amps: number;
  /** So many times the amps. 1: it does not multiply them, or not with this string. */
  times: number;
}

/** The run with one more lamp, as if you had bought it. */
export function withLamp(run: Run, id: LampId, socket: number): Run {
  const richer = structuredClone(run);
  richer.sockets[socket] = newLamp(id);
  return richer;
}

/** The same lamp on your string, where it would hang if you bought it now. Without a free socket: behind the last one, only to see what fits to it. */
export function triedOut(run: Run, id: LampId): { string: Run; socket: number } {
  const socket = socketFor(run, id) ?? run.sockets.length;
  return { string: withLamp(run, id, socket), socket };
}

/**
 * What does a lamp on the counter do as soon as it is yours? If every socket is taken, one of your lamps has to go first.
 * Then only that can be said which is true without any of them.
 */
export function nowOnTheCounter(run: Run, id: LampId): Now | null {
  const { string, socket } = triedOut(run, id);
  if (run.sockets.includes(null)) return nowOf(string, socket);
  const [one, ...others] = run.sockets.map((_, place) => nowOf(withLamp(run, id, place), place));
  return others.every((other) => isSame(one, other)) ? one : null;
}

const isSame = (a: Now | null, b: Now | null): boolean =>
  a?.copies === b?.copies && a?.volts === b?.volts && a?.amps === b?.amps && a?.times === b?.times;

/** Nothing for a lamp whose sentence says it all. */
export function nowOf(run: Run, socket: number): Now | null {
  const { id } = run.sockets[socket]!;
  if (COUNTING[id]) return answerOf(run, socket, id);
  if (!COPYING.includes(id)) return null;
  const evening = quietEvening(run);
  const other = actingLamp(evening, socket);
  if (!other) return { copies: null, volts: 0, amps: 0, times: 1 };
  const collected = run.sockets[evening.sockets.indexOf(other)]!.grown;
  return { copies: other.id, ...answerOf(run, socket, other.id, collected) };
}

/** What a lamp that counts has to say, or what a growing one has collected. */
function answerOf(run: Run, socket: number, id: LampId, collected = 0): Omit<Now, 'copies'> {
  const { label } = lampKind(id);
  if (label) return { volts: label === 'V' ? collected : 0, amps: label === 'A' ? collected : 0, times: 1 };
  const moment = COUNTING[id] ?? STEADY[id];
  const answer = { volts: 0, amps: 0, times: 1 };
  const listen = (event: Event): void => {
    if (event.type !== 'lamp' || event.socket !== socket) return;
    answer.volts += event.change.volts;
    answer.amps += event.change.amps;
    answer.times *= event.change.times;
  };
  if (moment) fire({ run: quietEvening(run), tell: listen }, moment);
  return answer;
}

/** The house rule that keeps this lamp from doing anything tomorrow, if there is one. */
export function stoppedBy(run: Run, lamp: Lamp): HouseRuleId | null {
  const { uselessWith: rule, canWork } = lampKind(lamp.id);
  if (!rule) return null;
  const evening = tomorrowWith(run);
  return isTonight(evening, rule) && !canWork?.(evening, lamp) ? rule : null;
}

/** Tomorrow without her kisses and her house rules, and with the dust that you have now. */
function quietEvening(run: Run): Run {
  const evening = tomorrowWith(run);
  evening.table.kissed = [];
  evening.tonight = [];
  evening.dust = run.dust;
  return evening;
}
