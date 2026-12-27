/** The first runs teach the game: which paper comes when, and the cards that were picked for the very first run. */
import { describe, expect, it } from 'vitest';
import { FIRST_RUN_SEED, LESSONS, type LessonId } from '../../src/content/lessons.ts';
import { nightText } from '../../src/content/nights.ts';
import { WEEK } from '../../src/content/nights/week.ts';
import type { Run } from '../../src/rules/model.ts';
import { FIRST_PLAN, newProfile, rangeOf } from '../../src/rules/profile.ts';
import { newRun, play } from '../../src/rules/run.ts';
import { canWait, nextLesson, temptation } from '../../src/table/lessons/plan.ts';
import { setSlips, tableWith } from '../rules/table.ts';

const firstRun = (): Run => newRun(FIRST_RUN_SEED, { ...FIRST_PLAN, ...rangeOf(newProfile()), gentle: true });
const cardOfMouth = ({ table }: Run): number => table.claims.find(({ part }) => part === 'mouth')!.card;

/** The next paper for somebody who has read these. */
const lesson = (run: Run, known: readonly LessonId[], isEnough = false): LessonId | null =>
  nextLesson({ run, fuseIsGone: false }, (id) => known.includes(id), isEnough);

describe('the very first run', () => {
  it('shows a lie and a truth on two cards, whatever you take first', () => {
    for (let card = 0; card < 7; card++) {
      const run = firstRun();
      play(run, { do: 'take', card });
      const [mouth, other] = [...run.table.claims].sort((a) => (a.part === 'mouth' ? -1 : 1));
      expect(mouth).toMatchObject({ part: 'mouth', lie: true });
      expect(other.lie).toBe(false);
      expect(other.card).not.toBe(mouth.card);
    }
  });

  it('tells the first version of every night', () => {
    WEEK.forEach((versions, night) => {
      expect(nightText({ seed: FIRST_RUN_SEED, night, again: false })).toBe(versions[0]);
    });
  });
});

describe('one paper after the other', () => {
  it('in the first round: a card, the tags, the switch', () => {
    const run = firstRun();
    expect(lesson(run, [], true)).toBe('take');
    play(run, { do: 'take', card: 0 });
    expect(lesson(run, ['take'], true)).toBe('truth');
    play(run, { do: 'take', card: cardOfMouth(run) });
    expect(lesson(run, ['take', 'truth'], true)).toBe('switch');
    expect(lesson(run, ['take', 'truth', 'switch'], true)).toBe('light');
  });

  it('explains the words when you hold the Blackout, and nothing else then', () => {
    const run = firstRun();
    run.phase = 'word';
    expect(lesson(run, [])).toBe('word');
    expect(lesson(run, ['word'])).toBeNull();
  });

  it('keeps what can wait for another round', () => {
    const run = tableWith(['rose'], 5);
    run.table.free = false;
    run.table.pairs = 0;
    const basics = (Object.keys(LESSONS) as LessonId[]).filter((id) => !canWait(id));
    setSlips(run, { mouth: { lies: 2, truths: 0 } });
    expect(lesson(run, basics, true)).toBeNull();
    expect(lesson(run, basics)).toBe('notebook');
  });

  it('talks about the pink row of the notebook only while there is one', () => {
    const run = tableWith(['rose'], 5);
    const others = (Object.keys(LESSONS) as LessonId[]).filter((id) => id !== 'notebook');
    setSlips(run, { mouth: { lies: 2, truths: 0 } });
    expect(lesson(run, others)).toBe('notebook');
    for (const slips of Object.values(run.table.slips)) slips.truths = 1;
    expect(lesson(run, others)).toBeNull();
  });

  it('talks about a spare fuse as soon as it has burned out', () => {
    const run = tableWith([]);
    const isKnown = (id: LessonId): boolean => !canWait(id);
    expect(nextLesson({ run, fuseIsGone: true }, isKnown, false)).toBe('fuse');
  });

  it('shows a lamp that tempts exactly one part of her, close to her head', () => {
    const lamps = tableWith(['rose', 'mint', 'rainbow', 'warm']);
    expect(temptation(lamps)).toEqual({ socket: 1, part: 'antennae' });
    expect(temptation(tableWith(['warm']))).toBeNull();
  });
});
