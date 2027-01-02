import { describe, expect, it } from 'vitest';
import { afterRun } from '../../src/rules/books.ts';
import { ENDING_IDS, endingOf, isTimeToKnock, nextPicture, type EndingId } from '../../src/rules/endings.ts';
import type { LampId } from '../../src/rules/lamps.ts';
import type { Run } from '../../src/rules/model.ts';
import { newProfile } from '../../src/rules/profile.ts';
import { tableWith } from './table.ts';

const EIGHT: LampId[] = ['warm', 'red', 'rose', 'mint', 'violet', 'black', 'disco', 'siren'];
const FIVE = EIGHT.slice(0, 5);

/** A run that has just come to its end in this night (counted from 1). */
function ended(night: number, phase: 'won' | 'lost', lamps = FIVE, changes: Partial<Run> = {}): Run {
  const run = tableWith(lamps);
  Object.assign(run, { night: night - 1, phase, head: phase === 'won' ? run.limit : 0 }, changes);
  run.stats.won = phase === 'won' || night > 7;
  return run;
}

/** Which picture somebody sees who knows these ones, and has earned those. The first win is behind them. */
const pictureOf = (run: Run, endings: EndingId[] = ['winner'], earned: EndingId[] = []): EndingId =>
  endingOf(run, { endings, earned });
const first = (run: Run): EndingId => pictureOf(run);

describe('the ending of a run', () => {
  it('is LIGHTS OUT for a lost run', () => {
    expect(first(ended(4, 'lost'))).toBe('lightsout');
  });

  it('is something else for the first and for the last night, if they were really lost', () => {
    expect(first(ended(1, 'lost'))).toBe('window');
    expect(first(ended(7, 'lost'))).toBe('sleep');
    expect(first(ended(1, 'lost', FIVE, { gaveUp: true }))).toBe('lightsout');
    expect(pictureOf(ended(7, 'lost', FIVE, { gaveUp: true }), ['goodnight'])).toBe('lightsout');
  });

  it('is THE STAIRS if her dust is still in your jar', () => {
    expect(first(ended(4, 'lost', FIVE, { dust: 10 }))).toBe('stairs');
    expect(first(ended(4, 'lost', FIVE, { dust: 9 }))).toBe('lightsout');
  });

  it('is GOOD NIGHT for whoever gives up', () => {
    expect(first(ended(3, 'lost', FIVE, { gaveUp: true }))).toBe('goodnight');
  });

  it('is WINNER for the very first win, whatever was special about it', () => {
    expect(pictureOf(ended(7, 'won', EIGHT), [])).toBe('winner');
  });

  it('is WINNER for a won run, unless there was something special about it', () => {
    expect(first(ended(7, 'won'))).toBe('winner');
    expect(first(ended(7, 'won', EIGHT))).toBe('wrapped');
    expect(first(ended(7, 'won', ['warm', 'red', 'rose']))).toBe('specimen');
    expect(first(ended(7, 'won', ['moon', ...FIVE]))).toBe('moonrise');
    const { limit } = ended(7, 'won');
    expect(first(ended(7, 'won', FIVE, { head: limit * 5 }))).toBe('bzzt');
  });

  it('is THREADBARE if Watt got a lot of dust', () => {
    const run = ended(7, 'won');
    run.stats.paid = 1000;
    expect(first(run)).toBe('threadbare');
  });

  it('is a late one for whoever stays up after the week', () => {
    expect(first(ended(8, 'lost'))).toBe('onemore');
    expect(first(ended(10, 'lost'))).toBe('oldmaids');
    expect(first(ended(9, 'lost', FIVE, { gaveUp: true }))).toBe('onemore');
  });

  it('is one that the player has not seen yet, if there is one', () => {
    const run = ended(7, 'won', ['moon', ...EIGHT.slice(0, 7)]);
    expect(pictureOf(run, ['winner'])).toBe('moonrise');
    expect(pictureOf(run, ['winner', 'moonrise'])).toBe('wrapped');
  });

  it('is the one with the confetti for a won run without anything new, and for a lost one what was special about it', () => {
    const won = ended(7, 'won', ['moon', ...EIGHT.slice(0, 7)]);
    expect(pictureOf(won, ['winner', 'moonrise', 'wrapped'])).toBe('winner');
    expect(pictureOf(ended(7, 'lost'), ['lightsout', 'sleep'])).toBe('sleep');
  });

  it('may be one that an earlier run has earned, if both were over in the same way', () => {
    expect(pictureOf(ended(7, 'won'), ['winner'], ['sleep', 'wrapped'])).toBe('wrapped');
    expect(pictureOf(ended(4, 'lost'), ['winner'], ['sleep', 'wrapped'])).toBe('sleep');
    expect(pictureOf(ended(8, 'lost'), ['winner'], ['sleep', 'wrapped'])).toBe('onemore');
  });

  it('is the own one first, and only then an earlier one', () => {
    expect(pictureOf(ended(7, 'won', ['moon']), ['winner'], ['wrapped'])).toBe('moonrise');
  });
});

describe('the next picture', () => {
  const nextFor = (endings: EndingId[], earned: EndingId[] = []): EndingId | null =>
    nextPicture({ endings, earned });

  it('is never one for which you would have to lose', () => {
    const all = ENDING_IDS.map((_, nth) => nextFor(ENDING_IDS.slice(0, nth)));
    for (const lost of ['goodnight', 'window', 'sleep', 'stairs', 'lightsout', 'knock']) {
      expect(all).not.toContain(lost);
    }
    expect(all[0]).toBe('bzzt');
  });

  it('is missing when only her knock is still to come, or what was earned already', () => {
    const endings = ENDING_IDS.filter((id) => id !== 'knock');
    expect(nextFor(endings)).toBeNull();
    expect(
      nextFor(
        endings.filter((id) => id !== 'moonrise'),
        ['moonrise'],
      ),
    ).toBeNull();
  });
});

describe('the knock on the door', () => {
  it('comes after all the others, and only once', () => {
    const others = ENDING_IDS.filter((id) => id !== 'knock');
    expect(isTimeToKnock(others.slice(1))).toBe(false);
    expect(isTimeToKnock(others)).toBe(true);
    expect(isTimeToKnock(ENDING_IDS)).toBe(false);
  });
});

describe('the picture in the books', () => {
  it('is new only once', () => {
    const lost = ended(4, 'lost');
    const once = afterRun(newProfile(), lost);
    expect(once.news.ending).toEqual({ id: 'lightsout', isNew: true });
    expect(once.profile.endings).toEqual(['lightsout']);
    expect(afterRun(once.profile, lost).news.ending).toEqual({ id: 'lightsout', isNew: false });
  });

  it('stays the same for whoever leaves a won run and comes back to it', () => {
    const won = ended(7, 'won', EIGHT);
    const { profile, news } = afterRun(newProfile(), won);
    expect(news.ending?.id).toBe('winner');
    expect(afterRun(profile, won).news.ending).toEqual({ id: 'winner', isNew: false, isBack: true });
  });

  it('is not lost because another one went first', () => {
    const once = afterRun(newProfile(), ended(7, 'won', EIGHT)).profile;
    expect(once.earned).toEqual(['wrapped']);
    const lost = afterRun({ ...once, running: null }, ended(4, 'lost'));
    expect(lost.news.ending?.id).toBe('lightsout');
    const twice = afterRun(lost.profile, ended(7, 'won'));
    expect(twice.news.ending).toEqual({ id: 'wrapped', isNew: true });
    expect(twice.profile.earned).toEqual([]);
  });

  it('is another one after staying up', () => {
    const { profile } = afterRun(newProfile(), ended(7, 'won'));
    const later = afterRun(profile, ended(9, 'lost'));
    expect(later.news.ending).toEqual({ id: 'onemore', isNew: true });
    expect(later.profile.endings).toEqual(['winner', 'onemore']);
  });
});
