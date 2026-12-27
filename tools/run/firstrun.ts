/**
 * Looks for the cards of the very first run (FIRST_RUN_SEED in src/content/lessons.ts).
 * Whatever changes how chance is used in src/rules changes those cards as well. Then a test turns red
 * (tests/table/lessons.test.ts), and this finds new ones:
 *
 *   node tools/run/firstrun.ts
 */
import { pathToFileURL } from 'node:url';
import type { Run } from '../../src/rules/model.ts';
import { FIRST_PLAN, newProfile, rangeOf } from '../../src/rules/profile.ts';
import { wattsOf } from '../../src/rules/round.ts';
import { newRun, play } from '../../src/rules/run.ts';

/** Every night has ten versions or five, and a multiple of this gives each of them its first one (nights.ts). */
const FIRST_VERSIONS = 2 * 5 ** 7;
const SEEDS = 2 ** 32;
const ENOUGH = 8;

export const firstRun = (seed: number): Run =>
  newRun(seed, { ...FIRST_PLAN, ...rangeOf(newProfile()), gentle: true });

/** The card that her mouth points at, or -1. */
export const cardOfMouth = ({ table }: Run): number =>
  table.claims.find(({ part }) => part === 'mouth')?.card ?? -1;

function after(seed: number, choose: (run: Run) => number, cards: number): Run {
  const run = firstRun(seed);
  for (let taken = 0; taken < cards; taken++) play(run, { do: 'take', card: choose(run) });
  return run;
}

/** Whatever you take first: then her mouth lies about one card, and another part tells the truth about the Blackout. */
export function showsBothSigns(seed: number): boolean {
  return Array.from({ length: 7 }, (_, card) => after(seed, () => card, 1)).every(({ table }) => {
    const mouth = table.claims.find(({ part }) => part === 'mouth');
    const other = table.claims.find(({ part }) => part !== 'mouth');
    return !!mouth?.lie && !!other && !other.lie;
  });
}

/** Whoever has understood her mouth has nearly enough light when the switch comes: now it is worth thinking about. */
export function isAlmostEnough(seed: number): boolean {
  const run = after(seed, cardOfMouth, 2);
  const light = wattsOf(run.table.meter) / run.limit;
  return run.table.pairs === 2 && light >= 0.75 && light < 1;
}

export const fitsAsFirstRun = (seed: number): boolean => showsBothSigns(seed) && isAlmostEnough(seed);

function search(): void {
  let found = 0;
  for (let seed = FIRST_VERSIONS; seed < SEEDS && found < ENOUGH; seed += FIRST_VERSIONS) {
    if (!fitsAsFirstRun(seed)) continue;
    found++;
    const run = after(seed, cardOfMouth, 2);
    const claims = run.table.claims.map(({ part, lie }) => `${part}${lie ? ' lies' : ''}`).join(', ');
    console.log(`${seed / 5 ** 7} * 5 ** 7: ${wattsOf(run.table.meter)} W after two cards, then ${claims}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) search();
