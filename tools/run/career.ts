/**
 * New players, played by robots, run after run: how often does a run leave them something new?
 *
 *   node tools/run/career.ts 40               forty careers of fifteen runs for each robot
 *   node tools/run/career.ts 40 reader runs=25
 *   node tools/run/career.ts 40 aims          they read the list of goals as well, and do on purpose what can be done so
 *   node tools/run/career.ts 40 demo runs=10  evenings with the free demo
 *
 * "Something new" is what stays: a lamp, a trick or a string that a deed has brought, a tariff, or the picture of an ending.
 */
import { afterRun, beginRun, doneSince, hearMumble, keepBooks, type News } from '../../src/rules/books.ts';
import { DEED_IDS, type DeedId } from '../../src/rules/deeds.ts';
import { ENDING_IDS } from '../../src/rules/endings.ts';
import { nextGoals } from '../../src/rules/goals.ts';
import type { Event, Run } from '../../src/rules/model.ts';
import {
  hardestOpenTariff,
  newProfile,
  openedBy,
  rangeOf,
  type Plan,
  type Profile,
} from '../../src/rules/profile.ts';
import { newRun, play } from '../../src/rules/run.ts';
import { bringToTheCounter } from '../../src/rules/shop.ts';
import { layAside } from '../../src/rules/waiting.ts';
import {
  isAtTheEndOfTheDemo,
  isKind,
  isOver,
  KINDS,
  optionIn,
  useDemoIn,
  useLimitsIn,
  type Kind,
  type Skill,
} from './kinds.ts';
import { newRobot, think } from './robots.ts';

/** A learner begins without a clue and gets better. */
type Who = 'learner' | Kind;
const EVERYBODY: readonly Who[] = ['learner', 'newcomer', 'reader', 'builder', 'expert'];

/** How well somebody plays the nth run. */
function skillIn(who: Who, nth: number): Skill {
  if (who !== 'learner') return KINDS[who];
  if (nth < 2) return KINDS.blind;
  if (nth < 6) return KINDS.newcomer;
  return nth % 2 ? KINDS.builder : KINDS.newcomer;
}

/** Nobody needs luck or skill for these, only the wish to do them. Robots know nothing of the list, people do. */
const ON_PURPOSE: readonly DeedId[] = [
  'present',
  'lastRound',
  'dared',
  'fourColours',
  'stickers',
  'tricks',
  'rich',
  'blind',
  'comeback',
  'dark',
];
/** Somebody who wants it has done it in the third run at the latest. */
const RUNS_WITHOUT_IT = 2;

type AfterRun = { profile: Profile; news: News };

interface Career {
  /** What every run left, and whether it was won. */
  news: News[];
  won: boolean[];
  profile: Profile;
  /** For so many runs a goal has been on the list. */
  waiting: Map<DeedId, number>;
}

/** What this player will do on purpose in the next run. */
function resolve({ profile, waiting }: Career): DeedId[] {
  const goals = nextGoals(profile);
  for (const id of goals) waiting.set(id, (waiting.get(id) ?? 0) + 1);
  return goals.filter((id) => ON_PURPOSE.includes(id) && waiting.get(id)! > RUNS_WITHOUT_IT);
}

function playCareer(who: Who, seed: number, runs: number, aims: boolean): Career {
  const career: Career = { news: [], won: [], profile: newProfile(), waiting: new Map() };
  for (let nth = 0; nth < runs; nth++) {
    const plans = resolve(career);
    const skill = skillIn(who, nth);
    const { profile, news } = playOnce(career.profile, skill, seed * 100 + nth, nth, aims ? plans : []);
    career.won.push(profile.wins > career.profile.wins);
    career.profile = profile;
    career.news.push(news);
  }
  return career;
}

/** Plays like a curious person: another string whenever there is one, and the hardest tariff that is open. */
function playOnce(
  before: Profile,
  skill: Skill,
  seed: number,
  nth: number,
  onPurpose: readonly DeedId[],
): AfterRun {
  const range = rangeOf(before);
  const plan: Plan = {
    start: range.strings[nth % range.strings.length],
    tariff: hardestOpenTariff(before),
  };
  let profile = beginRun(before, plan);
  const run: Run = newRun(seed, { ...plan, lamps: range.lamps, tricks: range.tricks });
  const robot = newRobot(...skill, seed + 17);
  profile.deeds.push(...onPurpose);
  profile.running!.done.push(...onPurpose);
  for (const deed of onPurpose) bringToTheCounter(run, openedBy(deed));
  while (!isOver(run)) {
    const events: Event[] = [];
    play(run, think(run, robot), (event) => events.push(event));
    const books = keepBooks(sheMumbles(profile, events), run, events);
    for (const deed of doneSince(profile, books)) bringToTheCounter(run, openedBy(deed));
    profile = books;
  }
  const after = afterRun(profile, run);
  return isAtTheEndOfTheDemo(run) ? withoutAnEnding(after, profile, run) : after;
}

/** Whoever comes to the end of the demo sees none of the painted pictures. */
function withoutAnEnding({ news }: AfterRun, before: Profile, run: Run): AfterRun {
  const ending = { ...news.ending, isNew: false };
  return { profile: layAside(before, run).profile, news: { ...news, ending } };
}

/** After a won night she says something in her sleep, and never the same twice until all has been said. */
function sheMumbles(profile: Profile, events: readonly Event[]): Profile {
  const sentences = events.reduce(
    (sum, event) => sum + (event.type === 'she flops' ? event.sentences : 0),
    0,
  );
  let after = profile;
  for (let nth = 0; nth < sentences; nth++) after = hearMumble(after, `sentence ${after.mumbles.length}`);
  return after;
}

const isNew = ({ arrived, tariff, ending }: News): boolean =>
  arrived.length > 0 || tariff !== null || ending.isNew;
const percent = (part: number, whole: number): string => `${Math.round((100 * part) / whole)}%`.padStart(4);

function report(who: Who, careers: readonly Career[]): void {
  const count = careers.length;
  const runs = careers[0].news.length;
  const won = careers.reduce((sum, { profile }) => sum + profile.wins, 0);
  console.log(`\n${who}: ${count} careers of ${runs} runs, wins ${percent(won, count * runs)}`);
  const share = (test: (career: Career, nth: number) => boolean): string =>
    Array.from({ length: runs }, (_, nth) =>
      percent(careers.filter((career) => test(career, nth)).length, count),
    ).join(' ');
  console.log(
    `  run            ${Array.from({ length: runs }, (_, nth) => String(nth + 1).padStart(4)).join(' ')}`,
  );
  console.log(`  won            ${share(({ won: wins }, nth) => wins[nth])}`);
  console.log(`  something new  ${share(({ news }, nth) => isNew(news[nth]))}`);
  const average = (number: (news: News) => number): string =>
    Array.from({ length: runs }, (_, nth) =>
      (careers.reduce((sum, { news }) => sum + number(news[nth]), 0) / count).toFixed(1).padStart(4),
    ).join(' ');
  console.log(`  things         ${average(({ arrived }) => arrived.length)}`);
  console.log(`  a thing        ${share(({ news }, nth) => news[nth].arrived.length > 0)}`);
  console.log(`  open goals     ${average(({ goals }) => goals.length)}`);
  console.log(`  a goal nearby  ${share(({ news }, nth) => !!news[nth].nearly)}`);
  console.log(`  a new lamp     ${share(({ news }, nth) => news[nth].firsts.length > 0)}`);
  console.log(`  a new ending   ${share(({ news }, nth) => news[nth].ending.isNew)}`);
  const longest = careers.map(({ news }) => longestGap(news)).sort((a, b) => a - b);
  console.log(
    `  longest gap: middle ${longest[count >> 1]} runs, worst tenth ${longest[Math.floor(count * 0.9)]}`,
  );
  reportGoals(careers);
  const pictures = careers.reduce((sum, { profile }) => sum + profile.endings.length, 0) / count;
  console.log(`  endings seen: ${pictures.toFixed(1)} of ${ENDING_IDS.length}`);
}

/** What stays open at the end, and in which run a deed was done. The first number is the run in the middle. */
function reportGoals(careers: readonly Career[]): void {
  const count = careers.length;
  const runOf = ({ news }: Career, deed: string): number => {
    const nth = news.findIndex(({ arrived }) => arrived.some((reward) => reward.deed === deed));
    return nth < 0 ? Infinity : nth + 1;
  };
  const rows = DEED_IDS.map((deed): string => {
    const runs = careers.map((career) => runOf(career, deed)).sort((a, b) => a - b);
    const done = runs.filter((nth) => nth < Infinity).length;
    const middle = runs[count >> 1];
    return `${deed} ${middle === Infinity ? '-' : middle} (${percent(done, count).trim()})`;
  });
  console.log(`  deeds in the order of the list, done in run: ${rows.join(', ')}`);
  const stuck = new Map<string, number>();
  for (const { profile } of careers)
    for (const id of nextGoals(profile)) stuck.set(id, (stuck.get(id) ?? 0) + 1);
  const open = [...stuck].sort((a, b) => b[1] - a[1]);
  console.log(
    `  open at the end: ${open.map(([id, times]) => `${id} ${percent(times, count).trim()}`).join(', ')}`,
  );
}

/** Runs in a row that left nothing new. */
function longestGap(news: readonly News[]): number {
  let gap = 0;
  let longest = 0;
  for (const one of news) {
    gap = isNew(one) ? 0 : gap + 1;
    longest = Math.max(longest, gap);
  }
  return longest;
}

function main(): void {
  const args = process.argv.slice(2);
  useLimitsIn(args);
  useDemoIn(args);
  const count = Number(args[0] ?? 40);
  const runs = Number(optionIn(args, 'runs') ?? 15);
  const aims = args.includes('aims');
  const named = args.filter((arg): arg is Who => arg === 'learner' || isKind(arg));
  for (const who of named.length ? named : EVERYBODY)
    report(
      who,
      Array.from({ length: count }, (_, index) => playCareer(who, index + 1, runs, aims)),
    );
}

main();
