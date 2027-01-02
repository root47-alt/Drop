/**
 * Looks for a night with a great number. A robot plays up to the third pair, as with `&auto=reader&until=charged` in the
 * address, and then the switch goes down:
 *
 *   node tools/trailer/seek/watts.ts 300 7 prism,cuckoo,kisses,mirror,cat,toast,dice,heart
 *
 * The words are: how many nights to look at, the night of the week, and the lamps.
 */
import type { Run } from '../../../src/rules/model.ts';
import { canFlipSwitch } from '../../../src/rules/round.ts';
import { newRobot, think } from '../../run/robots.ts';
import { act, layTable } from './table.ts';

const PAIRS = 3;
const MOST_STEPS = 40;
const SHOWN = 12;

const [many, night, lamps] = process.argv.slice(2);
const found = [];
for (let seed = 1; seed <= Number(many); seed++) {
  const run = layTable(seed, Number(night), lamps);
  if (!playUntilCharged(run)) continue;
  const { volts, amps } = run.table.meter;
  const events = act(run, { do: 'switch' });
  const light = events.find((event) => event.type === 'to her head');
  const isAsleep = events.some(({ type }) => type === 'she flops');
  if (light) found.push({ seed, volts, amps, watts: light.watts, isAsleep });
}
found.sort((a, b) => b.watts - a.watts);
for (const { seed, volts, amps, watts, isAsleep } of found.slice(0, SHOWN))
  console.log(`table=${seed}  ${volts} V x ${amps} A, ${watts} W${isAsleep ? ', and she sleeps' : ''}`);

/** False: the round was lost before. */
function playUntilCharged(run: Run): boolean {
  const robot = newRobot('well', 'well', run.seed + 17);
  for (let step = 0; step < MOST_STEPS && run.phase === 'card' && run.table.pairs < PAIRS; step++) {
    const events = act(run, think(run, robot));
    if (events.some(({ type }) => type === 'blackout' || type === 'to her head')) return false;
  }
  return run.phase === 'card' && canFlipSwitch(run);
}
