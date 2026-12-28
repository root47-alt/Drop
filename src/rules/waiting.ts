/**
 * A run that waits for its next night. The free demo lays a run aside when its last night is won, and the full game
 * takes it up again. In between it stands in the books like any other run, but it has been neither won nor lost.
 */
import { closeBooks } from './books.ts';
import { goalsFor } from './goals.ts';
import type { Run } from './model.ts';
import { completeRunning, type Profile, type Running } from './profile.ts';
import { playable } from './saved.ts';

export interface Waiting {
  run: Run;
  /** What was noted about it so far. */
  running: Running;
}

/** It leaves the table, with everything that was noted about it. */
export function layAside(before: Profile, run: Run): { profile: Profile; waiting: Waiting } {
  const { running, ...profile } = closeBooks(before, run);
  return {
    profile: { ...profile, running: null },
    waiting: structuredClone({ run, running: running! }),
  };
}

/**
 * It goes on. So it is not over yet, and it is taken out of the statistics until it is: nobody counts it twice.
 * Where it goes on there may be more to do than where it comes from.
 */
export function takeUp(profile: Profile, { running }: Waiting): Profile {
  return {
    ...profile,
    runs: Math.max(0, profile.runs - 1),
    running: { ...running, counted: false, goals: goalsFor(profile, running.plan) },
  };
}

/** A waiting run out of a save file, with whatever else was saved with it. Null if it can no longer be played. */
export function stillWaiting<Saved extends Waiting>(saved: Saved | null | undefined): Saved | null {
  const run = playable(saved?.run);
  return run && { ...saved!, run, running: completeRunning(saved!.running) };
}
