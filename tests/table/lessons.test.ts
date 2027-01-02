/** The first runs teach the game: which paper comes when, and the cards that were picked for the very first run. */
import { describe, expect, it } from 'vitest';
import { FIRST_RUN_SEED, LESSONS, type LessonId } from '../../src/content/lessons.ts';
import { nightText } from '../../src/content/nights.ts';
import { WEEK } from '../../src/content/nights/week.ts';
import type { Event, Run } from '../../src/rules/model.ts';
import { bribePrice } from '../../src/rules/round.ts';
import { play } from '../../src/rules/run.ts';
import { missingAt, type Thing } from '../../src/table/lessons/opening.ts';
import { stepAside } from '../../src/table/lessons/places.ts';
import { nextLesson, refilled, temptation } from '../../src/table/lessons/plan.ts';
import { cardOfMouth, firstRun, fitsAsFirstRun } from '../../tools/run/firstrun.ts';
import { letPoint, listen, setSlips, tableWith } from '../rules/table.ts';

const ALL = Object.keys(LESSONS) as LessonId[];

/** The next paper for somebody who has read these and has just had a turn without one. */
const lesson = (run: Run, known: readonly LessonId[], events: readonly Event[] = []): LessonId | null =>
  nextLesson({ run, events }, (id) => known.includes(id), true);
/** The same, right after another paper. */
const lessonAtOnce = (run: Run, known: readonly LessonId[]): LessonId | null =>
  nextLesson({ run, events: [] }, (id) => known.includes(id), false);
/** Somebody who has read everything but this. */
const allBut = (...ids: LessonId[]): LessonId[] => ALL.filter((id) => !ids.includes(id));

/** What the arrows point at, if it can be missing in the first night. */
const POINTS_AT: [LessonId, Thing][] = [
  ['light', 'charge'],
  ['row', 'row'],
  ['switch', 'switch'],
  ['enough', 'switch'],
  ['more', 'switch'],
  ['notebook', 'notebook'],
  ['fresh', 'notebook'],
  ['learned', 'notebook'],
  ['trick', 'tricks'],
  ['rule', 'night'],
];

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
});

describe('one paper after the other', () => {
  it('explains the words when you hold the Blackout, and nothing else then', () => {
    const run = firstRun(FIRST_RUN_SEED);
    run.phase = 'word';
    expect(lesson(run, [])).toBe('word');
    expect(lesson(run, ['word'])).toBeNull();
  });

  it('gives you a turn without a paper before something that is not urgent', () => {
    const run = tableWith(['rose'], 5);
    setSlips(run, { mouth: { lies: 2, truths: 0 } });
    expect(lessonAtOnce(run, allBut('notebook'))).toBeNull();
    expect(lesson(run, allBut('notebook'))).toBe('notebook');
  });

  it('talks about the pink row of the notebook only while there is one', () => {
    const run = tableWith(['rose'], 5);
    setSlips(run, { mouth: { lies: 2, truths: 0 } });
    expect(lesson(run, allBut('notebook'))).toBe('notebook');
    for (const slips of Object.values(run.table.slips)) slips.truths = 1;
    expect(lesson(run, allBut('notebook'))).toBeNull();
  });

  it('waits for the light with everything that is not urgent: in the dark no row is pink', () => {
    const run = tableWith(['rose'], 5);
    setSlips(run, { mouth: { lies: 2, truths: 0 } });
    run.tonight = ['looseContact'];
    run.table.pairs = 2;
    expect(lesson(run, allBut('notebook'))).toBeNull();
    run.table.pairs = 3;
    expect(lesson(run, allBut('notebook'))).toBe('notebook');
  });

  it('tells where to look everything up right after the light, before there is more to look up', () => {
    const run = tableWith(['rose'], 5);
    setSlips(run, { mouth: { lies: 2, truths: 0 } });
    run.table.pairs = 1;
    expect(lesson(run, allBut('light', 'help', 'notebook'))).toBe('light');
    expect(lesson(run, allBut('help', 'notebook'))).toBe('help');
    expect(lesson(run, allBut('notebook'))).toBe('notebook');
  });

  it('explains two tags at one card only while nobody can know whether they lie', () => {
    const run = tableWith([], 5);
    letPoint(run, ['mouth', 1], ['eyes', 1]);
    setSlips(run, { mouth: { lies: 1, truths: 1 }, eyes: { lies: 1, truths: 1 } });
    expect(lesson(run, allBut('both'))).toBe('both');
    setSlips(run, { eyes: { lies: 1, truths: 0 } });
    expect(lesson(run, allBut('both'))).toBeNull();
    letPoint(run, ['mouth', 1], ['antennae', 2]);
    setSlips(run, { antennae: { lies: 1, truths: 1 } });
    expect(lesson(run, allBut('both'))).toBeNull();
  });

  it('does not wait with what is about this very moment: the row, and whether to stop or to go on', () => {
    const run = tableWith([], 5);
    run.inARow = 2;
    expect(lessonAtOnce(run, allBut('row'))).toBe('row');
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

  it('says that dust loosens her tongue only while nobody can know the right word', () => {
    const run = tableWith([], 5);
    run.dust = bribePrice(run);
    run.phase = 'word';
    run.table.wordClaims = [{ part: 'mouth', word: 'yours', lie: true }];
    setSlips(run, { mouth: { lies: 2, truths: 0 } });
    expect(lesson(run, allBut('bribe'))).toBeNull();
    setSlips(run, { mouth: { lies: 2, truths: 1 } });
    expect(lesson(run, allBut('bribe'))).toBe('bribe');
  });

  it('shows a lamp that tempts exactly one part of her, close to her head', () => {
    const lamps = tableWith(['rose', 'mint', 'rainbow', 'warm']);
    expect(temptation(lamps)).toEqual({ socket: 1, part: 'antennae' });
    expect(temptation(tableWith(['warm']))).toBeNull();
  });

  it('rather shows a lamp without her kiss, which could be taken for the little sign', () => {
    const run = tableWith(['rose', 'mint', 'violet']);
    run.table.kissed = [2];
    expect(temptation(run)).toEqual({ socket: 1, part: 'antennae' });
    const theOnlyOne = tableWith(['rose', 'warm']);
    theOnlyOne.table.kissed = [0];
    expect(temptation(theOnlyOne)).toEqual({ socket: 0, part: 'eyes' });
  });
});

describe('a part of her that takes everything back', () => {
  it('is worth a paper as soon as its last lie has been used', () => {
    const run = tableWith([], 5);
    setSlips(run, { eyes: { lies: 1, truths: 2 } });
    const harmless = run.table.fan.findIndex(({ picture }) => picture);
    letPoint(run, ['eyes', harmless]);
    const events = listen((tell) => play(run, { do: 'take', card: harmless }, tell));
    expect(refilled({ run, events })).toBe('eyes');
    expect(lesson(run, allBut('fresh'), events)).toBe('fresh');
  });

  it('waits until you know what the notebook is for', () => {
    const run = tableWith([], 5);
    setSlips(run, { eyes: { lies: 1, truths: 2 } });
    const harmless = run.table.fan.findIndex(({ picture }) => picture);
    letPoint(run, ['eyes', harmless]);
    const events = listen((tell) => play(run, { do: 'take', card: harmless }, tell));
    expect(lesson(run, allBut('fresh', 'notebook'), events)).not.toBe('fresh');
  });

  it('is nothing new if it has had no lie at all', () => {
    const run = firstRun(FIRST_RUN_SEED);
    const truth: Event = {
      type: 'reveal',
      card: 0,
      blackouts: [],
      claims: [{ part: 'eyes', card: 1, lie: false }],
    };
    const events: Event[] = [truth, { type: 'fresh slips', part: 'eyes' }];
    expect(refilled({ run, events })).toBeNull();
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
