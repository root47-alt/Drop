/**
 * How the light of one round comes together when the switch goes down: one beat for every lamp that makes the sum bigger,
 * and every beat comes sooner and hits harder than the one before. Pure numbers, tested in tests/table/explosion.test.ts.
 */
import { clamp, lerp } from '../engine/ease.ts';
import type { Event, Meter } from '../rules/model.ts';
import type { Step } from './steps.ts';
import { makesMore } from './truesum.ts';

/** One lamp is over within a second, and twenty of them have three. */
const FIRST_BEAT_MS = 300;
const SHORTEST_BEAT_MS = 95;
const SOONER = 0.9;

/** So long the sum flies from the table to the numbers over her head. */
export const UP_MS = 380;

/** So many times what she can take, all at once: more than that nobody has to be told. */
const GIGANTIC = 3;

export interface Explosion {
  /** The charge that you send, before the lamps have their last word. */
  from: Meter;
  /** So many lamps make it more, one after the other. */
  beats: number;
  /** All of it, in parts of what she can take. */
  size: number;
  /** With so many watts she falls asleep. */
  needed: number;
  isEnough: boolean;
  /** Many times too much, or enough and more than you have ever sent. */
  isGigantic: boolean;
}

type EventOf<Type extends Event['type']> = Extract<Event, { type: Type }>;

/** Reads what is going to happen at the switch. `record`: the most watts that you have ever sent at once. */
export function explosionIn(steps: readonly Step[], record: number): Explosion | null {
  const start = steps.findIndex(({ event }) => event.type === 'switch' || event.type === 'jackpot');
  const end = steps.findIndex(({ event }) => event.type === 'to her head');
  if (start < 0 || end < 0) return null;
  const { watts, after, limit } = steps[end].event as EventOf<'to her head'>;
  const hadAlready = after - watts; // nothing on a night when only her best round counts
  const isJackpot = steps[start].event.type === 'jackpot';
  const { meter } = steps[isJackpot ? start - 1 : start].run.table; // the jackpot has doubled it already
  const lamps = steps
    .slice(start, end)
    .filter(({ event }) => event.type === 'lamp' && makesMore(event.change));
  const isEnough = after >= limit;
  return {
    from: { ...meter },
    beats: lamps.length + (isJackpot ? 1 : 0),
    size: watts / limit,
    needed: limit - hadAlready,
    isEnough,
    isGigantic: isEnough && (watts >= limit * GIGANTIC || watts > record),
  };
}

/** So many milliseconds after this beat (from 0 on) comes the next one. */
export const beatMs = (nth: number): number => Math.max(SHORTEST_BEAT_MS, FIRST_BEAT_MS * SOONER ** nth);

/**
 * How hard the sum hits the table, from 0 to 1: before the first lamp (0), and after each of them.
 * It grows with every lamp, and all of it is harder the more light it is.
 */
export function strengthOf({ size, beats }: Pick<Explosion, 'size' | 'beats'>, nth: number): number {
  const most = clamp(0.25 + 0.55 * Math.sqrt(size));
  return most * lerp(0.45, 1, beats ? nth / beats : 1);
}
