import { describe, expect, it } from 'vitest';
import { POSTS, type Post } from '../../src/content/newspaper.ts';
import { NIGHTS } from '../../src/rules/night.ts';
import { hasIssue, issueOf, ISSUES, markOf, todaysPost } from '../../src/table/issues.ts';

const EVENINGS = NIGHTS - 1;

/** What lies at Watt's in so many runs of a whole week, evening after evening. */
function read(runs: number): Post[][] {
  const taught: string[] = [];
  return Array.from({ length: runs }, (_, run) =>
    Array.from({ length: EVENINGS }, (_, night) => {
      const post = todaysPost(taught, { night, isFirstRun: run === 0 });
      if (!hasIssue(taught, post)) taught.push(markOf(post));
      return post;
    }),
  );
}

describe('The Evening Bulb', () => {
  it('prints every photo in exactly one issue', () => {
    expect(ISSUES.map(({ photo }) => photo).sort()).toEqual(POSTS.map(({ photo }) => photo).sort());
    expect(ISSUES.map(issueOf)).toEqual(ISSUES.map((_, i) => i + 1));
  });

  it('shows her new friend, her other account and Watt in the first run, and something new every evening', () => {
    const photos = read(1)[0].map(({ photo }) => photo);
    expect(photos.slice(0, 4)).toEqual(['d1a', 'd2a', 'd3c', 'shop']);
    expect(new Set(photos).size).toBe(EVENINGS);
  });

  it('has news in the second, third and fourth run as well, on every second evening', () => {
    const numbers = read(4).map((week) => week.map(issueOf));
    expect(numbers[1]).toEqual([7, 7, 8, 8, 9, 9]);
    expect(numbers[2]).toEqual([10, 10, 11, 11, 12, 12]);
    expect(numbers[3].slice(0, 3)).toEqual([13, 13, 14]);
  });

  it('shows the old ones again to whoever has them all', () => {
    const all = ISSUES.map(markOf);
    expect(ISSUES).toContain(todaysPost(all, { night: 0, isFirstRun: false }));
  });
});
