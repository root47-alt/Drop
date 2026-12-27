/**
 * How robots imagine that a round goes on. They know only what a player can see,
 * so everything hidden is dealt anew before they try something out.
 */
import { blackoutsIn, canTalk } from '../../src/rules/claims.ts';
import type { Choice, Lamp, Round, Run } from '../../src/rules/model.ts';
import { chanceOfMine, risks } from '../../src/rules/odds.ts';
import { roll, rollBelow, shuffle, type RandomState } from '../../src/rules/random.ts';
import { canFlipSwitch, dealRound, wattsOf } from '../../src/rules/round.ts';
import { play } from '../../src/rules/run.ts';

/** How to play a round without thinking: the highest risk to take, and when to flip the switch. */
export interface Plan {
  /** Highest risk for a card somebody points at. */
  pointed: number;
  /** Highest risk for a quiet card. */
  quiet: number;
  /** Stops after so many pairs. */
  pairs: number;
  /** Stops as soon as it has this part of the watts it needs. */
  goal: number;
}

const plan = (pointed: number, quiet: number, pairs: number, goal = 1): Plan => ({
  pointed,
  quiet,
  pairs,
  goal,
});
export const PLANS: readonly Plan[] = [
  plan(0.25, 0.3, 2),
  plan(0.12, 0.25, 3),
  plan(0.4, 0.3, 3),
  plan(0.12, 0.2, 4),
  plan(0.4, 0.2, 4),
  plan(0.12, 0.5, 99),
  plan(0.4, 0.5, 99),
  plan(0.6, 0.5, 99),
  plan(0.25, 0.4, 99, 0.5),
  plan(0.25, 0.3, 99, 0.34),
];

/** What a thinking robot compares besides the plan of the night: all or nothing, half of it, and a careful middle. */
export const PLANS_TO_COMPARE = [PLANS[6], PLANS[8], PLANS[3]];

/** What a round has brought: light for her head, and the row of caught lies that lives on in the next round. */
export interface Outcome {
  watts: number;
  row: number;
}

// ------------------------------------------------------------------ copies

export const copyLamp = (lamp: Lamp | null): Lamp | null => lamp && { ...lamp };

function copyRound(round: Round): Round {
  const { slips } = round;
  return {
    ...round,
    fan: round.fan.map((card) => ({ ...card })),
    claims: round.claims.slice(),
    slips: {
      mouth: { ...slips.mouth },
      eyes: { ...slips.eyes },
      antennae: { ...slips.antennae },
      wings: { ...slips.wings },
    },
    meter: { ...round.meter },
    onTable: round.onTable.slice(),
    caught: round.caught.slice(),
    kissed: round.kissed.slice(),
    magic: { ...round.magic, seen: round.magic.seen.slice() },
  };
}

/** A copy of the night in which nothing is too much for her. After a round its watts are in `head`. */
export function copyForOneRound(run: Run, random: RandomState): Run {
  const anyNumber = (): number => rollBelow(random, 2 ** 32) | 0;
  return {
    ...run,
    random: [anyNumber(), anyNumber(), anyNumber(), 1],
    sockets: run.sockets.map(copyLamp),
    tricks: run.tricks.slice(),
    table: copyRound(run.table),
    stats: { ...run.stats, caught: { ...run.stats.caught } },
    limit: Infinity,
    fuses: 0,
    head: 0,
  };
}

/** The same situation, but the cards nobody has seen are dealt anew. */
export function imagine(run: Run, risk: readonly number[], random: RandomState): Run {
  const copy = copyForOneRound(run, random);
  const { fan, claims, magic } = copy.table;
  const blackouts = drawBlackouts(risk, blackoutsIn(run.table).length, random);
  const isKnown = (card: number): boolean => fan[card].open || magic.seen.includes(card);
  const hidden = fan.flatMap(({ picture }, card) => (picture && !isKnown(card) ? [picture] : []));
  shuffle(random, hidden);
  copy.table.fan = fan.map((card, index) => {
    if (blackouts.includes(index)) return { picture: null, open: false };
    if (card.picture && isKnown(index)) return card;
    return { picture: hidden.pop() ?? card.picture!, open: false };
  });
  copy.table.claims = claims.map((claim) => ({ ...claim, lie: !blackouts.includes(claim.card) }));
  return copy;
}

function drawBlackouts(risk: readonly number[], count: number, random: RandomState): number[] {
  const left = [...risk];
  const drawn: number[] = [];
  for (let n = 0; n < count; n++) {
    let mark = roll(random) * left.reduce((sum, weight) => sum + weight, 0);
    let card = left.findIndex((weight) => (mark -= weight) < 0);
    if (card < 0 || drawn.includes(card)) card = left.findIndex((_, index) => !drawn.includes(index));
    drawn.push(card);
    left[card] = 0;
  }
  return drawn;
}

// ------------------------------------------------------------------ playing by a plan

/** Plays this one round to its end by a fixed plan. */
export function follow(run: Run, { pointed, quiet, pairs, goal }: Plan, needed: number): Outcome {
  const { round } = run;
  while (run.round === round && (run.phase === 'card' || run.phase === 'word')) {
    if (run.phase === 'word') {
      play(run, bestWord(run));
      continue;
    }
    const { table } = run;
    const canStop = canFlipSwitch(run);
    if (canStop && (table.pairs >= pairs || wattsOf(table.meter) >= needed * goal)) {
      play(run, { do: 'switch' });
      continue;
    }
    const risk = risks(run);
    const { bestPointed, bestQuiet } = safestCards(run, risk);
    if (table.free) play(run, { do: 'take', card: bestPointed >= 0 ? bestPointed : bestQuiet });
    else if (bestPointed >= 0 && risk[bestPointed] <= pointed) play(run, { do: 'take', card: bestPointed });
    else if (bestQuiet >= 0 && (risk[bestQuiet] <= quiet || !canStop))
      play(run, { do: 'take', card: bestQuiet });
    else if (canStop) play(run, { do: 'switch' });
    else play(run, { do: 'take', card: bestPointed });
  }
  return outcomeOf(run);
}

const outcomeOf = ({ head, inARow }: Run): Outcome => ({ watts: head, row: inARow });

/** Takes this card, and then plays the round to its end by every plan. */
export function takeAndFollow(
  world: Run,
  card: number,
  plans: readonly Plan[],
  needed: number,
  random: RandomState,
): Outcome[] {
  const taken = copyForOneRound(world, random);
  play(taken, { do: 'take', card });
  const isOver = taken.round !== world.round;
  return plans.map((tried) =>
    isOver ? outcomeOf(taken) : follow(copyForOneRound(taken, random), tried, needed),
  );
}

export function safestCards(run: Run, risk: readonly number[]): { bestPointed: number; bestQuiet: number } {
  let bestPointed = -1;
  let bestQuiet = -1;
  risk.forEach((value, card) => {
    if (run.table.claims.some((claim) => claim.card === card)) {
      if (bestPointed < 0 || value < risk[bestPointed]) bestPointed = card;
    } else if (bestQuiet < 0 || value < risk[bestQuiet]) bestQuiet = card;
  });
  return { bestPointed, bestQuiet };
}

export function bestWord(run: Run): Choice {
  if (canTalk(run)) return { do: 'say', word: chanceOfMine(run) >= 0.5 ? 'mine' : 'yours' };
  return run.tricks.includes('letter') ? { do: 'trick', trick: 'letter' } : { do: 'give up' };
}

/** What somebody who follows this plan can expect of the coming rounds. */
export interface Forecast {
  plan: Plan;
  outcomes: Outcome[];
  score: number;
}

/**
 * Many imagined rounds with this string for every plan, the best plan first. They are spread over the rest of the night.
 * All plans play the same rounds: then the better plan wins, not the luckier one.
 */
export function forecast(run: Run, random: RandomState, count: number, needed: number): Forecast[] {
  const roundsLeft = Math.max(1, run.rounds - run.round);
  const dealt = Array.from({ length: count }, (_, index) => {
    const copy = copyForOneRound(run, random);
    copy.round = run.round + (index % roundsLeft);
    dealRound({ run: copy, tell: () => {} });
    return copy;
  });
  const results = PLANS.map((tried): Forecast => {
    const outcomes = dealt.map((round) => follow(copyForOneRound(round, random), tried, needed));
    const score = outcomes.reduce((sum, { watts }) => sum + Math.sqrt(watts), 0) / count;
    return { plan: tried, outcomes, score };
  });
  return results.sort((a, b) => b.score - a.score);
}
