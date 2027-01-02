/**
 * Can she still fall asleep tonight? Nobody has to play a night to the end that is lost, so the table then offers to end it.
 * It may only do that if it is sure. So the rest of the night is played a few times by somebody who always knows where
 * the Blackout is, and who has to be a good deal luckier than that.
 */
import { canTalk } from './claims.ts';
import { isTonight } from './houserules.ts';
import type { LampId } from './lamps.ts';
import type { Choice, Run } from './model.ts';
import { afterSwitch } from './odds.ts';
import { randomFrom } from './random.ts';
import { canFlipSwitch } from './round.ts';
import { play } from './run.ts';
import type { TrickId } from './tricks.ts';

/** How somebody plays for whom everything goes well. Every lamp likes one of these ways best. */
interface Way {
  /** The Blackout, as the free first card of a round. */
  takesItFirst: boolean;
  /** One that has to go back to her, later in the round. */
  givesItBack: boolean;
  likes: 'lies' | 'no tags' | 'both in turn';
}
const WAYS: readonly Way[] = (['lies', 'no tags', 'both in turn'] as const).flatMap((likes) =>
  [false, true].flatMap((takesItFirst) =>
    [false, true].map((givesItBack) => ({ takesItFirst, givesItBack, likes })),
  ),
);
/** Each way is tried twice. */
const TRIES = 2 * WAYS.length;

/** Even so many times the light of the best try has to be too little. */
const LUCKIER = 2;
/** And so many times more for everything in your pocket that makes more light. */
const WITH_A_TRICK = 2;
const MAKE_LIGHT: readonly TrickId[] = ['lipstick', 'cord', 'box', 'coffee', 'alarm'];

/** One lucky throw after another, one Blackout after another: whoever has these lamps may always hope. */
const WITHOUT_END: readonly LampId[] = ['dice', 'microphone'];

/** This night cannot be won any more. Before the second round nobody can know. */
export function isBeyondHope(run: Run): boolean {
  if (run.round === 0 || !isPlaying(run)) return false;
  if (run.sockets.some((lamp) => lamp && !lamp.dark && WITHOUT_END.includes(lamp.id))) return false;
  const helpers = run.tricks.filter((trick) => MAKE_LIGHT.includes(trick)).length;
  const luck = LUCKIER * WITH_A_TRICK ** helpers;
  const needed = isTonight(run, 'allAtOnce') ? run.limit : run.limit - run.head;
  for (let nth = 0; nth < TRIES; nth++) {
    if (restOfTheNight(run, nth) * luck >= needed) return false;
  }
  return true;
}

const isPlaying = ({ phase }: Run): boolean => phase === 'card' || phase === 'word';

/** So many watts reach her head in one of the tries. */
function restOfTheNight(run: Run, nth: number): number {
  const future = structuredClone(run);
  future.random = randomFrom(run.random[0] + nth);
  future.limit = Infinity; // She stays awake, whatever comes: so every round is played.
  const rounds: number[] = [];
  while (isPlaying(future)) rounds.push(brightestEnd(future, WAYS[nth % WAYS.length]));
  return isTonight(run, 'allAtOnce') ? Math.max(...rounds) : rounds.reduce((sum, watts) => sum + watts, 0);
}

/** Plays one round and gives back the most light that the switch could have sent at any time. */
function brightestEnd(future: Run, way: Way): number {
  const { round } = future;
  let brightest = 0;
  while (future.round === round && isPlaying(future)) {
    if (canFlipSwitch(future)) brightest = Math.max(brightest, afterSwitch(future).watts);
    play(future, nextStep(future, way), (event) => {
      if (event.type === 'to her head') brightest = Math.max(brightest, event.watts);
    });
  }
  return brightest;
}

function nextStep(run: Run, way: Way): Choice {
  const { table } = run;
  if (run.phase === 'word') return { do: 'say', word: table.rightWord };
  const mayGiveItBack = way.givesItBack && table.pairs > 0 && table.talks === 0 && canTalk(run);
  const wantsTheBlackout = table.free ? way.takesItFirst : mayGiveItBack;
  if (wantsTheBlackout) return { do: 'take', card: table.fan.findIndex(({ picture }) => !picture) };
  const wantsLies = way.likes === 'lies' || (way.likes === 'both in turn' && table.pairs % 2 === 0);
  const pictures = table.fan.flatMap(({ picture }, card) => (picture ? [card] : []));
  const lies = (card: number): number =>
    table.claims.filter((claim) => claim.lie && claim.card === card).length;
  const isBetter = (one: number, other: number): boolean =>
    wantsLies ? lies(one) > lies(other) : lies(one) < lies(other);
  return { do: 'take', card: pictures.reduce((best, card) => (isBetter(card, best) ? card : best)) };
}
