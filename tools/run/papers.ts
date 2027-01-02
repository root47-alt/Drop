/**
 * Which teaching papers somebody reads in the very first run, and when (src/table/lessons/plan.ts). Robots take the cards.
 *
 *   node tools/run/papers.ts [runs]
 */
import { pathToFileURL } from 'node:url';
import { FIRST_RUN_SEED, type LessonId } from '../../src/content/lessons.ts';
import type { Event, Run } from '../../src/rules/model.ts';
import { NIGHTS } from '../../src/rules/night.ts';
import { play } from '../../src/rules/run.ts';
import { nextLesson, type Reveal } from '../../src/table/lessons/plan.ts';
import { cardOfMouth, firstRun } from './firstrun.ts';
import { isOver, KINDS, type Kind } from './kinds.ts';
import { newRobot, think } from './robots.ts';

interface Paper {
  id: LessonId;
  /** Counted from 0, like the round. */
  night: number;
  round: number;
}

interface Read {
  papers: Paper[];
  /** How often it was your turn, night by night. */
  turns: number[];
}

/** Everything that somebody reads in this run. */
export function readTheFirstRun(seed: number, kind: Kind): Read {
  const run = firstRun(seed);
  const robot = newRobot(...KINDS[kind], seed);
  const papers: Paper[] = [];
  const turns = Array.from({ length: NIGHTS }, () => 0);
  let events: Event[] = [];
  let lastCard: Reveal | null = null;
  let isRested = true;
  while (!isOver(run)) {
    const { night, round, phase } = run;
    if (phase === 'card' || phase === 'word') {
      turns[night]++;
      const isKnown = (id: LessonId): boolean => papers.some((paper) => paper.id === id);
      const id = nextLesson({ run, events, lastCard }, isKnown, isRested);
      if (id) papers.push({ id, night, round });
      isRested = !id;
    }
    events = [];
    const choice = trustsHerMouth(run)
      ? ({ do: 'take', card: cardOfMouth(run) } as const)
      : think(run, robot);
    play(run, choice, (event) => events.push(event));
    lastCard = events.find((event) => event.type === 'reveal') ?? lastCard;
  }
  return { papers, turns };
}

/** In the first night everybody does what the first papers say. */
const trustsHerMouth = (run: Run): boolean =>
  run.night === 0 && run.phase === 'card' && run.table.pairs < 3 && cardOfMouth(run) >= 0;

// ------------------------------------------------------------------ the report

const sum = (numbers: readonly number[]): number => numbers.reduce((all, one) => all + one, 0);

function tellOne(): void {
  console.log('The run that everybody plays first, in the hands of a reader:');
  const { papers } = readTheFirstRun(FIRST_RUN_SEED, 'reader');
  for (let night = 0; night < NIGHTS; night++) {
    const tonight = papers.filter((paper) => paper.night === night);
    const names = tonight.map(({ id, round }) => `${id} (round ${round + 1})`);
    if (names.length) console.log(`  night ${night + 1}: ${names.join(', ')}`);
  }
}

function tellMany(kind: Kind, runs: number): void {
  const all = Array.from({ length: runs }, (_, nth) =>
    readTheFirstRun(FIRST_RUN_SEED + 5 ** 7 * (nth + 1), kind),
  );
  console.log(`\n${runs} first runs of a ${kind}:`);
  for (let night = 0; night < NIGHTS; night++) {
    const there = all.filter(({ turns }) => turns[night]);
    if (!there.length) break;
    const counts = there.map(({ papers }) => papers.filter((paper) => paper.night === night).length);
    const papers = (sum(counts) / there.length).toFixed(1);
    const turns = (sum(there.map((read) => read.turns[night])) / there.length).toFixed(1);
    console.log(`  night ${night + 1}: ${papers} papers (at most ${Math.max(...counts)}) in ${turns} turns`);
  }
  const papers = all.flatMap((read) => read.papers);
  for (const id of new Set(papers.map((paper) => paper.id))) {
    const nights = papers
      .filter((paper) => paper.id === id)
      .map(({ night }) => night + 1)
      .sort((a, b) => a - b);
    const usually = nights[nights.length >> 1];
    console.log(`  ${id.padEnd(8)} ${String(nights.length).padStart(3)} times, usually in night ${usually}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  tellOne();
  for (const kind of ['newcomer', 'reader'] as const) tellMany(kind, Number(process.argv[2] ?? 40));
}
