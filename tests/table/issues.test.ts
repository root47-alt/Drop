import { describe, expect, it } from 'vitest';
import { POSTS } from '../../src/content/newspaper.ts';
import { NIGHTS } from '../../src/rules/night.ts';
import { hasIssue, issueOf, ISSUES, todaysPost } from '../../src/table/issues.ts';

/** What a player remembers after so many evenings at Watt's. */
function taughtAfter(evenings: number): string[] {
  const taught: string[] = [];
  for (let evening = 0; evening < evenings; evening++) taught.push(`news.${todaysPost(taught).photo}`);
  return taught;
}

describe('The Evening Bulb', () => {
  it('prints every photo in exactly one issue', () => {
    expect(ISSUES.map(({ photo }) => photo).sort()).toEqual(POSTS.map(({ photo }) => photo).sort());
    expect(ISSUES.map(issueOf)).toEqual(ISSUES.map((_, i) => i + 1));
  });

  it('shows her new friend, her other account and Watt in the first run', () => {
    const firstRun = Array.from({ length: NIGHTS - 1 }, (_, evening) => todaysPost(taughtAfter(evening)));
    const photos = firstRun.map(({ photo }) => photo);
    expect(photos.slice(0, 4)).toEqual(['d1a', 'd2a', 'd3c', 'shop']);
    expect(new Set(photos).size).toBe(photos.length);
  });

  it('brings something new every evening, until you have them all', () => {
    const all = taughtAfter(ISSUES.length);
    expect(new Set(all).size).toBe(ISSUES.length);
    expect(ISSUES.every((post) => hasIssue(all, post))).toBe(true);
    expect(ISSUES).toContain(todaysPost(all));
  });
});
