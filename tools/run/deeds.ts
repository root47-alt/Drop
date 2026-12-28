/**
 * How far do runs get in everything that a deed can ask for? The numbers in src/rules/deeds.ts come from here.
 *
 *   node tools/run/deeds.ts 40               forty runs for each robot
 *   node tools/run/deeds.ts 40 reader blind
 *   node tools/run/deeds.ts 40 demo          the four nights of the free demo
 *
 * One line for every number a run keeps: what a poor, an ordinary, a good and the best run reached,
 * and then how often each deed was done.
 */
import { DEED_IDS, isDone, type DeedId } from '../../src/rules/deeds.ts';
import type { Run } from '../../src/rules/model.ts';
import { newProfile } from '../../src/rules/profile.ts';
import { newRun } from '../../src/rules/run.ts';
import { kindsIn, KINDS, playToTheEnd, useDemoIn, useLimitsIn, type Kind } from './kinds.ts';
import { newRobot } from './robots.ts';

/** Everything that can be counted when a run is over. */
const NUMBERS: Record<string, (run: Run) => number> = {
  'night reached': ({ night }) => night + 1,
  'lies caught': ({ stats }) => Object.values(stats.caught).reduce((sum, n) => sum + n, 0),
  'lies of her mouth': ({ stats }) => stats.caught.mouth,
  'longest row': ({ stats }) => stats.longestRow,
  blackouts: ({ stats }) => stats.blackouts,
  'taken back': ({ stats }) => stats.returned,
  jackpots: ({ stats }) => stats.jackpots,
  'presents for her': ({ stats }) => stats.givenLamps,
  'lamps lost': ({ stats }) => stats.lampsOut,
  'rounds lost': ({ stats }) => stats.lostRounds,
  'biggest loss': ({ stats }) => stats.biggestLoss,
  'most dust': ({ stats }) => stats.mostDust,
  'overload, times': ({ stats }) => Math.floor(stats.mostOverload),
  'best watts': ({ stats }) => stats.bestWatts,
  'nights in the first round': ({ stats }) => stats.firstRoundNights,
  'nights in the last round': ({ stats }) => stats.lastRoundNights,
  'dark nights': ({ stats }) => stats.darkNights,
  'nights after three losses': ({ stats }) => stats.comebackNights,
  'notes that paid': ({ stats }) => stats.paidNotes,
  'nights without a caught lie': ({ stats }) => stats.blindNights,
  'rounds with all four parts': ({ stats }) => stats.fullConfessions,
  'tricks used': ({ stats }) => stats.tricks,
  'sockets filled': ({ sockets }) => sockets.filter(Boolean).length,
  stickers: ({ pictures }) => pictures.filter(({ sticker }) => sticker).length,
  'house rules': ({ pastRules }) => pastRules.length,
};

const [count = '40', ...args] = process.argv.slice(2);
useLimitsIn(args);
useDemoIn(args);
for (const kind of kindsIn(args)) report(kind, playRuns(kind, Number(count)));

function playRuns(kind: Kind, runs: number): Run[] {
  return Array.from({ length: runs }, (_, seed) =>
    playToTheEnd(newRun(seed + 1), newRobot(...KINDS[kind], seed + 17)),
  );
}

function report(kind: Kind, runs: readonly Run[]): void {
  console.log(`\n${kind}, ${runs.length} runs        poor  half  good  best`);
  for (const [name, read] of Object.entries(NUMBERS)) {
    const sorted = runs.map(read).sort((a, b) => a - b);
    const at = (part: number): number => sorted[Math.floor(part * (sorted.length - 1))];
    const row = [0.2, 0.5, 0.8, 1].map((part) => String(at(part)).padStart(6));
    console.log(`${name.padEnd(28)}${row.join('')}`);
  }
  const share = (id: DeedId): number =>
    runs.filter((run) => isDone(id, run, newProfile())).length / runs.length;
  const deeds = [...DEED_IDS].sort((a, b) => share(b) - share(a));
  console.log(deeds.map((id) => `${id} ${Math.round(100 * share(id))}%`).join(', '));
}
