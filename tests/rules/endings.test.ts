import { describe, expect, it } from 'vitest';
import { afterRun } from '../../src/rules/books.ts';
import { ENDING_IDS, endingOf, isTimeToKnock, type EndingId } from '../../src/rules/endings.ts';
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

const first = (run: Run): EndingId => endingOf(run, []);

describe('the ending of a run', () => {
  it('is LIGHTS OUT for a lost run', () => {
    expect(first(ended(4, 'lost'))).toBe('lightsout');
  });

  it('is something else for the first and for the last night', () => {
    expect(first(ended(1, 'lost'))).toBe('window');
    expect(first(ended(7, 'lost'))).toBe('sleep');
  });

  it('is THE STAIRS if her dust is still in your jar', () => {
    expect(first(ended(4, 'lost', FIVE, { dust: 10 }))).toBe('stairs');
    expect(first(ended(4, 'lost', FIVE, { dust: 9 }))).toBe('lightsout');
  });

  it('is GOOD NIGHT for whoever gives up', () => {
    expect(first(ended(3, 'lost', FIVE, { gaveUp: true }))).toBe('goodnight');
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
    const run = ended(7, 'won', EIGHT);
    expect(endingOf(run, ['wrapped'])).toBe('winner');
    expect(endingOf(run, ['wrapped', 'winner'])).toBe('wrapped');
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
    expect(news.ending.id).toBe('wrapped');
    expect(afterRun(profile, won).news.ending).toEqual({ id: 'wrapped', isNew: false });
  });

  it('is another one after staying up', () => {
    const { profile } = afterRun(newProfile(), ended(7, 'won'));
    const later = afterRun(profile, ended(9, 'lost'));
    expect(later.news.ending).toEqual({ id: 'onemore', isNew: true });
    expect(later.profile.endings).toEqual(['winner', 'onemore']);
  });
});
