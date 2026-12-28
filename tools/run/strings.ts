/**
 * Which lamps belong together? Looks for the strongest strings one could hang up for a night, to find what breaks the game.
 *
 *   node tools/run/strings.ts                      night 5, up to four special lamps
 *   node tools/run/strings.ts night=7 lamps=5 best=40 dust=26
 *
 * It starts with the best pairs and keeps adding the lamp that helps most. Lamps that grow have what they collect in two nights.
 */
import { lampKind, type LampId } from '../../src/rules/lamps.ts';
import type { Run } from '../../src/rules/model.ts';
import { LIMITS, startNight } from '../../src/rules/night.ts';
import { newRun } from '../../src/rules/run.ts';
import { SOON, tryString, type Trial } from './outlook.ts';
import { ALL_SPECIAL_LAMPS, newRobot } from './robots.ts';

interface Found {
  lamps: LampId[];
  trial: Trial;
}

const option = (key: string, otherwise: number): number => {
  const given = process.argv.find((arg) => arg.startsWith(`${key}=`));
  return given ? Number(given.slice(key.length + 1)) : otherwise;
};

const NIGHT = option('night', 5);
const MOST_LAMPS = option('lamps', 4);
const KEEP = option('best', 30);
const DUST = option('dust', 24);

const robot = newRobot('glance', 'well', 7);
const priceOf = (lamps: readonly LampId[]): number => lamps.reduce((sum, id) => sum + lampKind(id).price, 0);

/** The night begins with exactly these lamps, in this order, and nothing else on the string. */
function nightWith(lamps: readonly LampId[]): Run {
  const run = newRun(1);
  run.night = NIGHT - 1;
  run.sockets = run.sockets.map((_, socket) => {
    const id = lamps[socket];
    return id ? { id, dark: false, grown: SOON[id] ?? 0 } : null;
  });
  run.stats.rounds = 1; // so that she kisses lamps
  startNight({ run, tell: () => {} });
  return run;
}

const tried = new Set<string>();
function look(lamps: LampId[], rounds: number): Found[] {
  const key = lamps.join();
  if (tried.has(key) || priceOf(lamps) > DUST) return [];
  tried.add(key);
  return [{ lamps, trial: tryString(nightWith(lamps), robot, rounds) }];
}

const strongest = (found: Found[], count: number): Found[] =>
  found.sort((a, b) => b.trial.score - a.trial.score).slice(0, count);

/** Adds every lamp at both ends and in the middle of a string, because some lamps look at their neighbours. */
function grow({ lamps }: Found): Found[] {
  return ALL_SPECIAL_LAMPS.filter((id) => !lamps.includes(id)).flatMap((id) =>
    [0, 1, lamps.length].flatMap((place) => look([...lamps.slice(0, place), id, ...lamps.slice(place)], 4)),
  );
}

const percent = (part: number): string => `${Math.round(100 * part)}%`.padStart(4);

function print(found: Found[]): void {
  for (const { lamps, trial } of found) {
    const { watts, lost, pays, plan } = trial;
    console.log(
      `one round pays the night ${percent(pays)}, lost ${percent(lost)}, the middle round ${String(watts).padStart(6)} W, ` +
        `${String(priceOf(lamps)).padStart(2)} dust, up to ${plan.pairs} pairs: ${lamps.join(' + ')}`,
    );
  }
}

let best = strongest(
  ALL_SPECIAL_LAMPS.flatMap((id) => look([id], 8)),
  ALL_SPECIAL_LAMPS.length,
);
for (let size = 2; size <= MOST_LAMPS; size++) {
  const next = strongest(best.flatMap(grow), KEEP * 2);
  best = strongest(
    next.map(({ lamps }) => ({ lamps, trial: tryString(nightWith(lamps), robot, 60) })),
    KEEP,
  );
  console.log(`\n--- ${size} lamps, night ${NIGHT}, she can take ${LIMITS[NIGHT - 1]} W ---`);
  print(best);
}
