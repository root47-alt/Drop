/**
 * The Evening Bulb has fourteen issues. At Watt's lies the first one that you do not have yet, and you take it along when you leave.
 * In the first run there is a new one every evening, and after it every second evening: so there is still news in the fourth.
 * What you have is remembered with the things that you have been told already (`taught`).
 */
import { POSTS, type Post } from '../content/newspaper.ts';
import { isPrintedHere } from '../edition.ts';
import type { Game } from '../game.ts';
import { NIGHTS } from '../rules/night.ts';

/** Three that everybody should see in the first week: her new friend, her other account, and Watt. */
const FIRST: readonly string[] = ['d1a', 'd2a', 'd3c', 'shop'];

/** In the order in which they are printed. */
export const ISSUES: readonly Post[] = [
  ...FIRST.flatMap((name) => POSTS.find(({ photo }) => photo === name) ?? []),
  ...POSTS.filter(({ photo }) => !FIRST.includes(photo) && isPrintedHere(photo)),
];

/** This is what stands in the save as soon as somebody has this issue. */
export const markOf = ({ photo }: Post): string => `news.${photo}`;

/** The number on its front page. */
export const issueOf = (post: Post): number => ISSUES.indexOf(post) + 1;

export const hasIssue = (taught: readonly string[], post: Post): boolean => taught.includes(markOf(post));

/** The evenings of a run are counted from 0, and the runs of a player as well. */
export interface Evening {
  night: number;
  runs: number;
}

/** Without news the last issue is still lying there. Whoever has all of them gets the old ones again in turn: some are worth a second look. */
export function todaysPost(taught: readonly string[], { night, runs }: Evening): Post {
  const next = ISSUES.find((post) => !hasIssue(taught, post));
  if (!next) return ISSUES[(runs * (NIGHTS - 1) + night) % ISSUES.length];
  const hasNews = runs === 0 || night % 2 === 0;
  return hasNews ? next : (ISSUES.findLast((post) => hasIssue(taught, post)) ?? next);
}

export const keepIssue = (g: Game, post: Post): void => void g.first(markOf(post));
