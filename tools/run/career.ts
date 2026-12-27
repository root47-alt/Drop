/**
 * New players, played by robots, run after run: how often does a run leave them something new?
 *
 *   node tools/run/career.ts 40               forty careers of eight runs for each robot
 *   node tools/run/career.ts 40 reader runs=12
 *
 * "Something new" is what stays: a lamp, a trick or a string that a deed has brought, a tariff, or the picture of an ending.
 */
import { afterRun, beginRun, hearMumble, keepBooks, type News } from '../../src/rules/books.ts';
import { DEED_IDS } from '../../src/rules/deeds.ts';
import { ENDING_IDS } from '../../src/rules/endings.ts';
import type { Event, Run } from '../../src/rules/model.ts';
import { isClose } from '../../src/rules/nearly.ts';
import { hardestOpenTariff, newProfile, rangeOf, type Plan, type Profile } from '../../src/rules/profile.ts';
import { newRun, play } from '../../src/rules/run.ts';
import { newRobot, think, type Robot } from './robots.ts';

type Skill = [Robot['reads'], Robot['buys']];
type Kind = 'learner' | 'blind' | 'reader' | 'builder' | 'expert';

/** How well somebody plays the nth run. */
const KINDS: Record<Kind, (nth: number) => Skill> = {
  learner: (nth) => {
    if (nth < 2) return ['blind', 'random'];
    if (nth < 6) return ['glance', 'random'];
    return ['glance', nth % 2 ? 'well' : 'random'];
  },
  blind: () => ['blind', 'random'],
  reader: () => ['well', 'random'],
  builder: () => ['glance', 'well'],
  expert: () => ['well', 'well'],
};

interface Career {
  /** What every run left. */
  news: News[];
  profile: Profile;
}

function playCareer(kind: Kind, seed: number, runs: number): Career {
  const career: Career = { news: [], profile: newProfile() };
  for (let nth = 0; nth < runs; nth++) {
    const { profile, news } = playOnce(career.profile, kind, seed * 100 + nth, nth);
    career.profile = profile;
    career.news.push(news);
  }
  return career;
}

/** Plays like a curious person: another string whenever there is one, and the hardest tariff that is open. */
function playOnce(before: Profile, kind: Kind, seed: number, nth: number): { profile: Profile; news: News } {
  const range = rangeOf(before);
  const plan: Plan = {
    start: range.strings[nth % range.strings.length],
    tariff: hardestOpenTariff(before),
  };
  let profile = beginRun(before, plan);
  const run: Run = newRun(seed, { ...plan, lamps: range.lamps, tricks: range.tricks });
  const robot = newRobot(...KINDS[kind](nth), seed + 17);
  while (run.phase !== 'won' && run.phase !== 'lost') {
    const events: Event[] = [];
    play(run, think(run, robot), (event) => events.push(event));
    if (events.some(({ type }) => type === 'she flops')) profile = sheMumbles(profile);
    profile = keepBooks(profile, run, events);
  }
  return afterRun(profile, run);
}

/** After a won night she says something in her sleep, and never the same twice until all has been said. */
const sheMumbles = (profile: Profile): Profile => hearMumble(profile, `sentence ${profile.mumbles.length}`);

const isNew = ({ arrived, tariff, ending }: News): boolean =>
  arrived.length > 0 || tariff !== null || ending.isNew;
const percent = (part: number, whole: number): string => `${Math.round((100 * part) / whole)}%`.padStart(4);

function report(kind: Kind, careers: readonly Career[]): void {
  const count = careers.length;
  const runs = careers[0].news.length;
  const won = careers.reduce((sum, { profile }) => sum + profile.wins, 0);
  console.log(`\n${kind}: ${count} careers of ${runs} runs, wins ${percent(won, count * runs)}`);
  const share = (test: (career: Career, nth: number) => boolean): string =>
    Array.from({ length: runs }, (_, nth) =>
      percent(careers.filter((career) => test(career, nth)).length, count),
    ).join(' ');
  console.log(
    `  run            ${Array.from({ length: runs }, (_, nth) => String(nth + 1).padStart(4)).join(' ')}`,
  );
  console.log(`  something new  ${share(({ news }, nth) => isNew(news[nth]))}`);
  const average = (number: (news: News) => number): string =>
    Array.from({ length: runs }, (_, nth) =>
      (careers.reduce((sum, { news }) => sum + number(news[nth]), 0) / count).toFixed(1).padStart(4),
    ).join(' ');
  console.log(`  things         ${average(({ arrived }) => arrived.length)}`);
  console.log(`  still to come  ${average(({ waiting }) => waiting)}`);
  console.log(
    `  a goal nearby  ${share(({ news }, nth) => !!news[nth].nearly && isClose(news[nth].nearly))}`,
  );
  console.log(`  a new lamp     ${share(({ news }, nth) => news[nth].firsts.length > 0)}`);
  console.log(`  a new ending   ${share(({ news }, nth) => news[nth].ending.isNew)}`);
  const longest = careers.map(({ news }) => longestGap(news)).sort((a, b) => a - b);
  console.log(
    `  longest gap: middle ${longest[count >> 1]} runs, worst tenth ${longest[Math.floor(count * 0.9)]}`,
  );
  const done = DEED_IDS.map((deed): [string, number] => [
    deed,
    careers.filter(({ profile }) => profile.deeds.includes(deed)).length,
  ]).sort((a, b) => b[1] - a[1]);
  console.log(`  deeds done: ${done.map(([deed, times]) => `${deed}${percent(times, count)}`).join(', ')}`);
  const pictures = careers.reduce((sum, { profile }) => sum + profile.endings.length, 0) / count;
  console.log(`  endings seen: ${pictures.toFixed(1)} of ${ENDING_IDS.length}`);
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
  const careers = Number(args[0] ?? 40);
  const runs = Number(args.find((arg) => arg.startsWith('runs='))?.slice(5) ?? 8);
  const kinds = args.filter((arg): arg is Kind => arg in KINDS);
  for (const kind of kinds.length ? kinds : (Object.keys(KINDS) as Kind[])) {
    report(
      kind,
      Array.from({ length: careers }, (_, index) => playCareer(kind, index + 1, runs)),
    );
  }
}

main();
