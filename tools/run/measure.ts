/**
 * Robots play the main game, and this counts what happens.
 *
 *   node tools/run/measure.ts 200 newcomer reader builder expert   whole runs of each robot
 *   node tools/run/measure.ts 200 expert tariff=3 from=5000     another tariff, other seeds
 *   node tools/run/measure.ts 200 expert new                    only what a new player can find
 *   node tools/run/measure.ts 200 reader limits=60,150,400,1000,2300,5500,13000   other nights
 *   node tools/run/measure.ts 400 lamps                         what every single lamp is worth
 *   node tools/run/measure.ts 60 ways                           one way to win after another
 */
import { LAMP_IDS, LAMPS, PLAIN_LAMPS, type LampId } from '../../src/rules/lamps.ts';
import type { Event, Run } from '../../src/rules/model.ts';
import { LIMITS, NIGHTS } from '../../src/rules/night.ts';
import { newRun, play } from '../../src/rules/run.ts';
import type { StringId } from '../../src/rules/strings.ts';
import { TRICK_IDS, TRICKS, type TrickId } from '../../src/rules/tricks.ts';
import { newRobot, think, type Robot } from './robots.ts';

type Kind = 'blind' | 'newcomer' | 'reader' | 'builder' | 'expert';
/** A newcomer reads at a glance and buys whatever looks nice. A builder reads like that too, but knows what to buy. */
const KINDS: Record<Kind, [Robot['reads'], Robot['buys']]> = {
  blind: ['blind', 'random'],
  newcomer: ['glance', 'random'],
  reader: ['well', 'random'],
  builder: ['glance', 'well'],
  expert: ['well', 'well'],
};

/** The lamps somebody looks for who wants to win in a certain way. */
const WAYS: Record<string, LampId[]> = {
  'One bad liar': ['eye', 'spot', 'fairy', 'lipstick', 'strobe'],
  'Every lie counts': ['neon', 'siren', 'disco', 'grow', 'strobe'],
  'Quiet cards': ['ghost', 'banker', 'lighthouse', 'cellar', 'moon'],
  Jackpot: ['moon', 'cellar', 'lighthouse', 'banker', 'toast'],
  'Quick stop': ['timer', 'doorbell', 'exit', 'gold', 'piggy'],
  'Few lights': ['fireflies', 'saver', 'spark', 'ghost', 'fuse'],
  'Short circuit': ['spark', 'fuse', 'battery', 'phone', 'ship'],
  'Moth and dust': ['moth', 'gold', 'piggy', 'spot', 'disco'],
};

/** Seconds a person needs, from my own play. */
const SECONDS = { card: 10, word: 10, round: 14, shopMove: 8, nightWithShop: 23 };

interface Settings {
  tariff: number;
  from: number;
  start: StringId;
  onlyNew: boolean;
  wants: readonly LampId[];
}

class Tally {
  runs = 0;
  won = 0;
  rounds = 0;
  cards = 0;
  words = 0;
  shopMoves = 0;
  nights = 0;
  stops = 0;
  jackpots = 0;
  blackouts = 0;
  caught = 0;
  robots: Robot[] = [];
  bestWatts: number[] = [];
  /** By night: how often it was played and won, the watts of every round, unused rounds. */
  played: number[] = Array(NIGHTS).fill(0);
  survived: number[] = Array(NIGHTS).fill(0);
  watts: number[][] = Array.from({ length: NIGHTS }, () => []);
  roundsUsed: number[] = Array(NIGHTS).fill(0);
  rules = new Map<string, [won: number, played: number]>();

  note(run: Run, event: Event): void {
    const { night } = run;
    switch (event.type) {
      case 'jackpot':
        this.jackpots++;
        break;
      case 'switch':
        this.stops++;
        break;
      case 'charge lost':
        this.blackouts++;
        if (!event.saved) this.watts[night]?.push(0);
        break;
      case 'to her head':
        this.watts[night]?.push(event.watts);
        break;
      case 'caught':
        this.caught++;
        break;
      case 'she flops':
      case 'still sober':
      case 'lights out':
        this.endNight(run, event.type === 'she flops');
    }
  }

  private endNight(run: Run, won: boolean): void {
    this.nights++;
    this.played[run.night]++;
    if (won) this.survived[run.night]++;
    if (won) this.roundsUsed[run.night] += run.round;
    for (const rule of run.tonight.length ? run.tonight : ['none']) {
      const entry = this.rules.get(rule) ?? [0, 0];
      this.rules.set(rule, [entry[0] + (won ? 1 : 0), entry[1] + 1]);
    }
  }

  get minutes(): number {
    const seconds =
      this.cards * SECONDS.card +
      this.words * SECONDS.word +
      this.rounds * SECONDS.round +
      this.shopMoves * SECONDS.shopMove +
      this.nights * SECONDS.nightWithShop;
    return seconds / this.runs / 60;
  }
}

function playRun(seed: number, kind: Kind, tally: Tally, { tariff, start, onlyNew, wants }: Settings): Run {
  const note = (event: Event): void => tally.note(run, event);
  const lamps = onlyNew ? LAMP_IDS.filter((id) => !LAMPS[id].deed) : LAMP_IDS;
  const tricks = onlyNew ? TRICK_IDS.filter((id) => !(TRICKS[id] as { deed?: string }).deed) : TRICK_IDS;
  const run: Run = newRun(seed, { tariff, start, lamps, tricks: tricks as TrickId[] });
  const robot = newRobot(...KINDS[kind], seed + 17, wants);
  for (let moves = 0; run.phase !== 'won' && run.phase !== 'lost' && moves < 5000; moves++) {
    if (run.phase === 'shop') tally.shopMoves++;
    if (run.phase === 'word') tally.words++;
    play(run, think(run, robot), note);
  }
  tally.runs++;
  if (run.phase === 'won') tally.won++;
  tally.rounds += run.stats.rounds;
  tally.cards += run.stats.cards;
  tally.bestWatts.push(run.stats.bestWatts);
  tally.robots.push(robot);
  return run;
}

// ------------------------------------------------------------------ reports

const percent = (part: number, whole: number): string =>
  whole ? `${Math.round((100 * part) / whole)}%` : '-';
const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);

function quantile(values: readonly number[], q: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))] ?? 0;
}

function report(name: string, tally: Tally): void {
  const { runs } = tally;
  const rounds = tally.stops + tally.jackpots + tally.blackouts;
  const diaries = tally.robots.map((robot) => robot.diary);
  const cards = sum(diaries.map((diary) => diary.cards));
  const perRun = (value: number): string => (value / runs).toFixed(1);
  console.log(`\n${name}: wins ${percent(tally.won, runs)} of ${runs}, ${tally.minutes.toFixed(0)} minutes`);
  console.log(
    `  a run: ${perRun(tally.rounds)} rounds, ${perRun(tally.cards)} cards, ${perRun(tally.words)} words, ` +
      `${perRun(tally.shopMoves)} shop moves, ${perRun(tally.caught)} lies caught`,
  );
  console.log(
    `  rounds end: switch ${percent(tally.stops, rounds)}, jackpot ${percent(tally.jackpots, rounds)}, ` +
      `Blackout ${percent(tally.blackouts, rounds)}`,
  );
  if (cards) {
    console.log(
      `  cards: mean risk ${percent(sum(diaries.map((diary) => diary.risk)), cards)}, ` +
        `the best was not the safest ${percent(sum(diaries.map((diary) => diary.braver)), cards)}, ` +
        `close calls ${percent(sum(diaries.map((diary) => diary.close)), cards)}`,
    );
  }
  for (let night = 0; night < NIGHTS; night++) {
    const kept = tally.watts[night].filter((watts) => watts > 0);
    console.log(
      `  night ${night + 1}: won ${percent(tally.survived[night], tally.played[night])} of ${tally.played[night]}, ` +
        `rounds ${(tally.roundsUsed[night] / Math.max(1, tally.survived[night])).toFixed(1)}, ` +
        `a kept round ${quantile(kept, 0.5)} W, the best tenth ${quantile(tally.watts[night], 0.9)} W`,
    );
  }
  const rules = [...tally.rules].sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1]);
  console.log(
    '  house rules: ' +
      rules.map(([rule, [won, played]]) => `${rule} ${percent(won, played)}/${played}`).join(', '),
  );
  console.log(
    `  best round of a run: middle ${quantile(tally.bestWatts, 0.5)} W, best tenth ${quantile(tally.bestWatts, 0.9)} W`,
  );
}

/** Runs with a lamp in the string at the end, against runs without it. */
function reportLamps(runs: number, kind: Kind, settings: Settings): void {
  const tally = new Tally();
  const results = Array.from({ length: runs }, (_, index) => {
    const bought = new Set<LampId>();
    const run = playRun(settings.from + index, kind, tally, settings);
    for (const lamp of run.sockets) if (lamp) bought.add(lamp.id);
    return { won: run.phase === 'won', bought, night: run.night };
  });
  report(kind, tally);
  const rows = LAMP_IDS.filter((id) => !PLAIN_LAMPS.includes(id)).map((id) => {
    const withIt = results.filter(({ bought }) => bought.has(id));
    const without = results.filter(({ bought }) => !bought.has(id));
    const share = (list: typeof results): number =>
      list.filter(({ won }) => won).length / Math.max(1, list.length);
    return { id, count: withIt.length, withIt: share(withIt), without: share(without) };
  });
  rows.sort((a, b) => b.withIt - b.without - (a.withIt - a.without));
  console.log('\nlamp: runs that end with it, wins with it, wins without it');
  for (const row of rows) {
    console.log(
      `  ${row.id.padEnd(12)} ${String(row.count).padStart(4)}  ${percent(row.withIt, 1).padStart(4)}  ${percent(row.without, 1).padStart(4)}`,
    );
  }
}

function main(): void {
  const args = process.argv.slice(2);
  const option = (key: string): string | undefined =>
    args.find((arg) => arg.startsWith(`${key}=`))?.slice(key.length + 1);
  const runs = Number(args[0] ?? 100);
  const settings: Settings = {
    tariff: Number(option('tariff') ?? 1),
    from: Number(option('from') ?? 1000),
    start: (option('start') ?? 'leftovers') as StringId,
    onlyNew: args.includes('new'),
    wants: [],
  };
  const limits = option('limits');
  if (limits) LIMITS.splice(0, LIMITS.length, ...limits.split(',').map(Number));
  const kinds = args.filter((arg): arg is Kind => arg in KINDS);
  if (args.includes('lamps')) {
    reportLamps(runs, kinds[0] ?? 'reader', settings);
    return;
  }
  if (args.includes('ways')) {
    for (const [name, wants] of Object.entries(WAYS)) {
      const tally = new Tally();
      for (let index = 0; index < runs; index++)
        playRun(settings.from + index, 'expert', tally, { ...settings, wants });
      console.log(
        `${name}: wins ${percent(tally.won, runs)}, best round ${quantile(tally.bestWatts, 0.5)} / ${quantile(tally.bestWatts, 0.9)} W`,
      );
    }
    return;
  }
  for (const kind of kinds.length ? kinds : (Object.keys(KINDS) as Kind[])) {
    const tally = new Tally();
    for (let index = 0; index < runs; index++) playRun(settings.from + index, kind, tally, settings);
    report(kind, tally);
  }
}

main();
