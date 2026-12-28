/**
 * Which lamps do good buyers take when they can pay them, and how often do they win with them?
 * A lamp that everybody takes is too cheap. One that nobody takes is too dear, or too weak.
 *
 *   node tools/run/picks.ts 100 builder            a hundred runs
 *   node tools/run/picks.ts 100 expert tariff=3    on another tariff
 */
import { LAMP_IDS, lampKind, PLAIN_LAMPS, type LampId } from '../../src/rules/lamps.ts';
import { newRun, play } from '../../src/rules/run.ts';
import { isKind, isOver, KINDS, optionIn, useLimitsIn } from './kinds.ts';
import { newRobot, think } from './robots.ts';

interface Row {
  id: LampId;
  /** It lay on the counter, and there was enough dust for it. */
  offered: number;
  taken: number;
  /** Runs in which somebody has bought it, and those of them that were won. */
  runs: number;
  won: number;
}

const [count = '100', ...args] = process.argv.slice(2);
useLimitsIn(args);
const kind = args.find(isKind) ?? 'builder';
const tariff = Number(optionIn(args, 'tariff') ?? 1);
const FIRST_SEED = 1000;

const forSale = LAMP_IDS.filter((id) => !PLAIN_LAMPS.includes(id));
const rows = new Map(forSale.map((id): [LampId, Row] => [id, { id, offered: 0, taken: 0, runs: 0, won: 0 }]));

/** Plays one run and notes what was bought in it. True: it was won. */
function shopAllWeek(seed: number): boolean {
  const run = newRun(seed, { tariff });
  const robot = newRobot(...KINDS[kind], seed + 17);
  const bought = new Set<LampId>();
  const offers = new Set<string>();
  while (!isOver(run)) {
    const { shop, night, dust } = run;
    for (const id of shop?.lamps ?? []) {
      const offer = `${night}/${shop!.rerolls}/${id}`;
      if (!id || lampKind(id).price > dust || offers.has(offer)) continue;
      offers.add(offer);
      rows.get(id)!.offered++;
    }
    const choice = think(run, robot);
    if (choice.do === 'buy lamp') {
      const id = shop!.lamps[choice.offer]!;
      rows.get(id)!.taken++;
      bought.add(id);
    }
    play(run, choice);
  }
  const isWon = run.phase === 'won';
  for (const id of bought) {
    rows.get(id)!.runs++;
    if (isWon) rows.get(id)!.won++;
  }
  return isWon;
}

const share = (part: number, whole: number): string =>
  (whole ? `${Math.round((100 * part) / whole)}%` : '-').padStart(5);

const last = FIRST_SEED + Number(count);
let wins = 0;
for (let seed = FIRST_SEED; seed < last; seed++) if (shopAllWeek(seed)) wins++;

console.log(`${kind}, tariff ${tariff}: won ${wins} of ${count}\n`);
console.log('lamp          price  taken  of   won with it');
const byShare = [...rows.values()].sort((a, b) => b.taken / (b.offered || 1) - a.taken / (a.offered || 1));
for (const { id, offered, taken, runs, won } of byShare)
  console.log(
    `${id.padEnd(14)}${String(lampKind(id).price).padStart(4)}  ${share(taken, offered)}  ${String(offered).padStart(3)}  ${share(won, runs)} of ${runs}`,
  );
