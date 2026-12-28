/** What a robot thinks of a night: how likely she flops from here on. */
import type { LampId } from '../../src/rules/lamps.ts';
import type { Run } from '../../src/rules/model.ts';
import { isLastNight, overloadDust } from '../../src/rules/night.ts';
import { forecast, type Outcome, type Plan } from './imagine.ts';
import type { Robot } from './robots.ts';

export interface Outlook {
  key: string;
  plan: Plan;
  /** How good it is to have so many watts in her head and so many lies in a row, with so many rounds left. */
  worth: (head: number, roundsLeft: number, row: number) => number;
}

/** One dust, compared with a night that is won. On the last night it buys nothing any more. */
const WORTH_OF_DUST = 0.03;
/** A long row makes the next round stronger. These lengths stand for all others. */
const ROWS = [0, 4, 9];

const once = (run: Run): boolean => run.tonight.includes('allAtOnce');
/** Watts in her head after a round with so many watts. */
export const together = (run: Run, head: number, watts: number): number =>
  once(run) ? Math.max(head, watts) : head + watts;
export const stillNeeded = (run: Run): number => (once(run) ? run.limit : run.limit - run.head);

/** How likely she flops from here on, if every coming round is played by the plan that suits it best. */
export function lookAhead(run: Run, robot: Robot): Outlook {
  const string = run.sockets.map((lamp) => (lamp && !lamp.dark ? lamp.id : '-')).join();
  const key = `${run.night}/${run.round}/${run.head}/${string}`;
  if (robot.outlook?.key === key) return robot.outlook;

  // Only somebody who thinks for long knows what a row is worth.
  const rows = robot.reads === 'well' ? ROWS : [run.inARow];
  const samples = robot.reads === 'well' ? 16 : 24;
  const forecasts = rows.map((inARow) =>
    forecast({ ...run, inARow }, robot.random, samples, stillNeeded(run)),
  );
  const nearest = (row: number): number =>
    rows.reduce(
      (best, length, index) => (Math.abs(length - row) < Math.abs(rows[best] - row) ? index : best),
      0,
    );

  const dust = isLastNight(run) ? 0 : WORTH_OF_DUST;
  const known = new Map<string, number>();
  const average = (outcomes: readonly Outcome[], head: number, left: number): number =>
    outcomes.reduce((sum, { watts, row }) => sum + worth(together(run, head, watts), left, row), 0) /
    outcomes.length;
  const worth = (head: number, left: number, row: number): number => {
    if (head >= run.limit) return 1 + dust * (left + overloadDust(head / run.limit));
    if (left <= 0) return 0.1 * Math.sqrt(head / run.limit);
    const place = `${Math.floor((24 * head) / run.limit)}/${left}/${nearest(row)}`;
    const before = known.get(place);
    if (before !== undefined) return before;
    const best = Math.max(
      ...forecasts[nearest(row)].map(({ outcomes }) => average(outcomes, head, left - 1)),
    );
    known.set(place, best);
    return best;
  };

  const roundsAfter = run.rounds - run.round - 1;
  const ranked = forecasts[nearest(run.inARow)].map(({ plan, outcomes }) => ({
    plan,
    value: average(outcomes, run.head, roundsAfter),
  }));
  ranked.sort((a, b) => b.value - a.value);
  robot.outlook = { key, plan: ranked[0].plan, worth };
  return robot.outlook;
}

/** How likely she flops tonight, seen from the first card of the night. */
export function chanceTonight(run: Run, robot: Robot): number {
  robot.outlook = null;
  return Math.min(1, lookAhead(run, robot).worth(run.head, run.rounds - run.round, run.inARow));
}

/** What a string brings in one round, if it is played by the plan that suits it best. */
export interface Trial {
  plan: Plan;
  /** The middle of all rounds. */
  watts: number;
  /** Rounds that end with nothing. */
  lost: number;
  /** Rounds that make her flop on their own. */
  pays: number;
  score: number;
}

export function tryString(run: Run, robot: Robot, rounds: number): Trial {
  const trials = forecast(run, robot.random, rounds, run.limit).map(({ plan, outcomes, score }): Trial => {
    const watts = outcomes.map((outcome) => outcome.watts);
    const share = (test: (value: number) => boolean): number => watts.filter(test).length / rounds;
    const pays = share((value) => value >= run.limit);
    return {
      plan,
      pays,
      lost: share((value) => value === 0),
      watts: [...watts].sort((a, b) => a - b)[Math.floor(rounds / 2)],
      score: pays + Math.min(1, score / Math.sqrt(run.limit)) / 4,
    };
  });
  return trials.sort((a, b) => b.score - a.score)[0];
}

/** What a growing lamp has probably collected after two nights: a good buyer thinks ahead. */
export const SOON: Partial<Record<LampId, number>> = {
  grow: 15,
  exit: 20,
  spark: 8,
  battery: 16,
  snail: 10,
  candle: 4,
  globe: 15,
  microphone: 15,
  bicycle: 8,
  bus: 9,
  stars: 6,
  tophat: 12,
};
