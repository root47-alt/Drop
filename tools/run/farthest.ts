/**
 * "Just cards": robots play on until she wins. In which night?
 *
 *   node tools/run/farthest.ts 12 builder expert    so many runs of each robot
 *   node tools/run/farthest.ts 12 expert tariff=5   another tariff
 *
 * One run takes a few seconds, because good robots think long about many lamps.
 */
import { LAMP_IDS } from '../../src/rules/lamps.ts';
import { lastNightOf } from '../../src/rules/books.ts';
import { NIGHTS } from '../../src/rules/night.ts';
import { RANKS } from '../../src/rules/ranks.ts';
import { newRun } from '../../src/rules/run.ts';
import { kindsIn, KINDS, optionIn, playToTheEnd, type Kind } from './kinds.ts';
import { newRobot } from './robots.ts';

/** The night in which she has won, counted from 1. */
function lastNight(kind: Kind, seed: number, tariff: number): number {
  const run = newRun(seed * 7 + 1, { tariff, lamps: LAMP_IDS, justCards: true });
  return lastNightOf(playToTheEnd(run, newRobot(...KINDS[kind], seed + 17, [])));
}

function report(kind: Kind, nights: readonly number[]): void {
  const sorted = [...nights].sort((a, b) => a - b);
  const farthest = sorted.at(-1)!;
  console.log(`\n${kind}: middle ${sorted[sorted.length >> 1]}, farthest ${farthest}`);
  for (const { from, name } of RANKS.filter((rank) => rank.from <= farthest)) {
    const reached = sorted.filter((night) => night >= from).length;
    const share = `${Math.round((100 * reached) / sorted.length)}%`.padStart(4);
    console.log(
      `  night ${String(from).padStart(2)} ${share}  ${name.en}${from === NIGHTS ? ', the last of the week' : ''}`,
    );
  }
}

const [runs = '12', ...args] = process.argv.slice(2);
const tariff = Number(optionIn(args, 'tariff') ?? 1);
for (const kind of kindsIn(args))
  report(
    kind,
    Array.from({ length: Number(runs) }, (_, nth) => lastNight(kind, nth + 1, tariff)),
  );
