/** What the nights of a new run will tell: whatever you have not heard for the longest time. */
import { seedThatTells } from '../content/nights.ts';
import { WEEK } from '../content/nights/week.ts';
import type { Game } from '../game.ts';

/** Cards by chance, but her greetings and her training from a bag that remembers all of your runs. */
export const freshSeed = (g: Game): number =>
  seedThatTells(
    WEEK.map((_, night) => nextVersion(g, night)),
    Math.random(),
  );

function nextVersion(g: Game, night: number): number {
  const name = `night.${night}`;
  const versions = WEEK[night].map((_, version) => version);
  // The very first run has told the first version of every night (FIRST_RUN_SEED).
  g.data.bags[name] ??= versions.slice(1);
  return g.bag(name, versions)!;
}
