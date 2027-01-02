/** The first runs teach the game: which paper comes when, and the cards that were picked for the very first run. */
import { describe, expect, it } from 'vitest';
import { FIRST_RUN_SEED, LESSONS, type LessonId } from '../../src/content/lessons.ts';
import { nightText } from '../../src/content/nights.ts';
import { WEEK } from '../../src/content/nights/week.ts';
import type { Event, Run } from '../../src/rules/model.ts';
import { play } from '../../src/rules/run.ts';
import { missingAt, type Thing } from '../../src/table/lessons/opening.ts';
import { stepAside } from '../../src/table/lessons/places.ts';
import { nextLesson, type Reveal } from '../../src/table/lessons/plan.ts';
import { cardOfMouth, firstRun, fitsAsFirstRun } from '../../tools/run/firstrun.ts';
import { readTheFirstRun } from '../../tools/run/papers.ts';
import { setSlips, tableWith } from '../rules/table.ts';

const ALL = Object.keys(LESSONS) as LessonId[];

interface Before {
  events?: readonly Event[];
  lastCard?: Reveal;
}

/** The next paper for somebody who has read these and has just had a turn without one. */
const lesson = (
  run: Run,
  known: readonly LessonId[],
  { events = [], lastCard }: Before = {},
): LessonId | null =>
  nextLesson({ run, events, lastCard: lastCard ?? null }, (id) => known.includes(id), true);
/** The same, right after another paper. */
const lessonAtOnce = (run: Run, known: readonly LessonId[]): LessonId | null =>
  nextLesson({ run, events: [], lastCard: null }, (id) => known.includes(id), false);
/** Somebody who has read everything but this. */
const allBut = (...ids: LessonId[]): LessonId[] => ALL.filter((id) => !ids.includes(id));

/** What the arrows point at, if it can be missing in the first night. */
const POINTS_AT: [LessonId, Thing][] = [
  ['row', 'row'],
  ['switch', 'switch'],
  ['enough', 'switch'],
  ['more', 'switch'],
  ['pinkRow', 'notebook'],
  ['learned', 'notebook'],
];

const average = (numbers: readonly number[]): number =>
  numbers.reduce((sum, one) => sum + one, 0) / numbers.length;

describe('the very first run', () => {
  it('begins with one certain lie, and then shows both signs, whatever you take first', () => {
    // If the rules use chance in another way now: `node tools/run/firstrun.ts` finds new cards.
    expect(fitsAsFirstRun(FIRST_RUN_SEED)).toBe(true);
    const { claims } = firstRun(FIRST_RUN_SEED).table;
    expect(claims).toEqual([expect.objectContaining({ part: 'mouth', lie: true })]);
  });

  it('tells the first version of every night', () => {
    WEEK.forEach((versions, night) => {
      expect(nightText({ seed: FIRST_RUN_SEED, night, again: false })).toBe(versions[0]);
    });
  });

  it('explains the card, the tags, the switch and the end, one paper with every card', () => {
    const run = firstRun(FIRST_RUN_SEED);
    const takeWhatHerMouthSays = (): void => play(run, { do: 'take', card: cardOfMouth(run) });
    expect(lessonAtOnce(run, [])).toBe('take');
    takeWhatHerMouthSays();
    expect(lessonAtOnce(run, ['take'])).toBe('truth');
    takeWhatHerMouthSays();
    expect(lessonAtOnce(run, ['take', 'truth'])).toBe('switch');
    takeWhatHerMouthSays();
    expect(lessonAtOnce(run, ['take', 'truth', 'switch'])).toBe('enough');
  });

  it.each(POINTS_AT)('has no paper "%s" before there is something to point at', (id, thing) => {
    // Whoever gives up in the first night begins it again, and knows some of the papers already.
    const run = firstRun(FIRST_RUN_SEED);
    for (let card = 0; card < 3; card++) {
      if (missingAt(run).includes(thing)) expect(lesson(run, allBut(id))).toBeNull();
      play(run, { do: 'take', card: cardOfMouth(run) });
    }
  });

  it('is never a pile of papers, and what one needs comes in the first three nights', () => {
    // Players had eight of them in the third night, each about something that they had found out long ago.
    const runs = Array.from({ length: 12 }, (_, nth) =>
      readTheFirstRun(FIRST_RUN_SEED + 5 ** 7 * nth, 'reader'),
    );
    const perNight = (night: number): number =>
      average(runs.map(({ papers }) => papers.filter((paper) => paper.night === night).length));
    expect(perNight(0)).toBeLessThanOrEqual(5);
    expect(perNight(1)).toBeLessThanOrEqual(5.5);
    for (const night of [2, 3, 4, 5, 6]) expect(perNight(night)).toBeLessThanOrEqual(3);
    for (const id of ['learned', 'kiss', 'pinkRow'] as const) {
      const nights = runs.flatMap(({ papers }) => papers.filter((paper) => paper.id === id));
      expect(average(nights.map(({ night }) => night + 1))).toBeLessThan(3);
    }
  });
});

describe('one paper after the other', () => {
  it('explains the words when you hold the Blackout, and nothing else then', () => {
    const run = firstRun(FIRST_RUN_SEED);
    run.phase = 'word';
    expect(lesson(run, allBut('word', 'take', 'truth', 'switch'))).toBe('word');
    expect(lesson(run, allBut('take', 'truth', 'switch'))).toBeNull();
  });

  it('gives you a turn without a paper before something that is not urgent', () => {
    const run = tableWith(['rose'], 5);
    setSlips(run, { mouth: { lies: 2, truths: 0 } });
    expect(lessonAtOnce(run, allBut('pinkRow'))).toBeNull();
    expect(lesson(run, allBut('pinkRow'))).toBe('pinkRow');
  });

  it('talks about a pink row only while there is one', () => {
    const run = tableWith(['rose'], 5);
    setSlips(run, { mouth: { lies: 2, truths: 0 } });
    expect(lesson(run, allBut('pinkRow'))).toBe('pinkRow');
    for (const slips of Object.values(run.table.slips)) slips.truths = 1;
    expect(lesson(run, allBut('pinkRow'))).toBeNull();
  });

  it('says nothing about it in the dark, where no row is pink', () => {
    const run = tableWith(['rose'], 5);
    setSlips(run, { mouth: { lies: 2, truths: 0 } });
    run.tonight = ['looseContact'];
    run.table.pairs = 2;
    expect(lesson(run, allBut('pinkRow'))).toBeNull();
    run.table.pairs = 3;
    expect(lesson(run, allBut('pinkRow'))).toBe('pinkRow');
  });

  it('does not wait with what is about this very moment: whether to stop or to go on', () => {
    const run = tableWith([], 5);
    run.table.pairs = 2;
    run.table.meter.volts = 10;
    run.head = run.limit - 1;
    expect(lessonAtOnce(run, allBut('more', 'row'))).toBe('more');
  });

  it('says that she has learned to lie at the first card after the first night', () => {
    const gentle = firstRun(FIRST_RUN_SEED);
    expect(lesson(gentle, allBut('learned'))).toBeNull();
    gentle.night = 1;
    expect(lesson(gentle, allBut('learned'))).toBe('learned');
  });

  it('says "stop, or go on" only as long as there is a round left over', () => {
    const run = tableWith([], 5);
    run.table.pairs = 2;
    run.table.meter.volts = 10;
    run.head = run.limit - 1;
    expect(lesson(run, allBut('more'))).toBe('more');
    run.round = run.rounds - 1;
    expect(lesson(run, allBut('more'))).toBeNull();
  });

  it('warns before the last round of a night, as long as there is a lamp that she could take home', () => {
    const run = tableWith(['rose'], 5);
    expect(lessonAtOnce(run, allBut('last'))).toBeNull();
    run.round = run.rounds - 1;
    expect(lessonAtOnce(run, allBut('last'))).toBe('last');
    run.sockets[0]!.underGlass = true;
    expect(lessonAtOnce(run, allBut('last'))).toBeNull();
  });
});

describe('while you look for the right word', () => {
  /** You hold the Blackout, her mouth points at a word, and there is so much dust in your jar. */
  function atTheWords(dust: number): Run {
    const run = tableWith([], 5);
    run.dust = dust;
    run.phase = 'word';
    run.table.wordClaims = [{ part: 'mouth', word: 'yours', lie: true }];
    return run;
  }

  it('says that dust loosens her tongue only while nobody can know the right word', () => {
    const run = atTheWords(9);
    setSlips(run, { mouth: { lies: 2, truths: 0 } });
    expect(lesson(run, allBut('bribe'))).toBeNull();
    setSlips(run, { mouth: { lies: 2, truths: 1 } });
    expect(lesson(run, allBut('bribe'))).toBe('bribe');
  });

  it('tells whoever has no dust left what it would have been good for', () => {
    const run = atTheWords(0);
    setSlips(run, { mouth: { lies: 2, truths: 1 } });
    expect(lesson(run, allBut('bribe', 'noDust'))).toBe('noDust');
    setSlips(run, { mouth: { lies: 2, truths: 0 } });
    expect(lesson(run, allBut('bribe', 'noDust'))).toBeNull();
    expect(lesson(atTheWords(9), allBut('noDust'))).toBeNull();
  });

  it('does not talk about dust when she cannot hear you', () => {
    const run = atTheWords(0);
    run.tonight = ['earsShut'];
    expect(lesson(run, allBut('noDust'))).toBeNull();
  });
});

describe('a Blackout that nobody pointed at', () => {
  const taken = (card: number, lies: readonly boolean[]): Reveal => ({
    type: 'reveal',
    card: 3,
    blackouts: [3],
    claims: lies.map((lie, nth) => ({ part: nth ? 'eyes' : 'mouth', card: lie ? card : 3, lie })),
  });

  it('is explained: when all of her lies, the Blackout has no tag', () => {
    const run = tableWith([], 5);
    expect(lesson(run, allBut('noTag'), { lastCard: taken(1, [true, true]) })).toBe('noTag');
  });

  it('is nothing to explain if one of the tags was true', () => {
    const run = tableWith([], 5);
    expect(lesson(run, allBut('noTag'), { lastCard: taken(1, [true, false]) })).toBeNull();
    expect(lesson(run, allBut('noTag'))).toBeNull();
  });
});

describe('a paper beside her head', () => {
  const onTheLeft = { left: 364, top: 288, right: 792, bottom: 660 };
  const onTheRight = { left: 1128, top: 190, right: 1584, bottom: 660 };

  it('moves outwards for a tag that it would hide', () => {
    expect(stepAside(onTheLeft, 'left', [[800, 680]])).toBe(-50);
    expect(stepAside(onTheRight, 'right', [[1110, 700]])).toBe(40);
  });

  it('stays where it is if every tag can be seen', () => {
    expect(stepAside(onTheLeft, 'left', [])).toBeCloseTo(0);
    expect(stepAside(onTheLeft, 'left', [[790, 760]])).toBeCloseTo(0); // It hangs below the paper.
    expect(stepAside(onTheLeft, 'left', [[960, 640]])).toBeCloseTo(0); // It hangs beside it.
  });

  it('never goes so far that it hides the number of the night', () => {
    expect(stepAside(onTheLeft, 'left', [[700, 660]])).toBe(-96);
  });
});
