import type { Rng } from './rng.ts';

/** How Lumi reads the player when the player holds the Blackout: a tiny honest learner, no peeking at the cards. */
export interface Cue {
  id: number;
  /** Position in the fan, 0 = far left, 1 = far right. */
  x: number;
  raised: boolean;
  /** Share of the time the pointer rested on this card while she was choosing (0..1). */
  gaze: number;
  /** The player held on when she touched it. */
  clutch: boolean;
}
export type Habit = 'left' | 'middle' | 'right' | 'raised' | 'gaze' | 'clutch';
export const HABITS: readonly Habit[] = ['left', 'middle', 'right', 'raised', 'gaze', 'clutch'];
/** Positive weight: "the Blackout is usually the card with this property". */
export interface ReaderState { w: Record<Habit, number>; seen: number }

export const newReader = (): ReaderState => ({
  // First impressions before she knows you: people stare at what scares them, offer what they want to lose, hold on to what they like.
  w: { left: 0, middle: 0.15, right: 0, raised: 0.7, gaze: 0.8, clutch: -0.6 },
  seen: 0,
});

export function features(c: Cue): Record<Habit, number> {
  return { left: c.x < 0.34 ? 1 : 0, middle: c.x >= 0.34 && c.x <= 0.66 ? 1 : 0, right: c.x > 0.66 ? 1 : 0, raised: c.raised ? 1 : 0, gaze: c.gaze, clutch: c.clutch ? 1 : 0 };
}

const score = (r: ReaderState, c: Cue) => { const f = features(c); let s = 0; for (const h of HABITS) s += r.w[h] * f[h]; return s; };

/** Her belief that each card is the Blackout. Sums to 1. */
export function beliefs(r: ReaderState, cues: readonly Cue[]): number[] {
  const e = cues.map((c) => Math.exp(score(r, c)));
  const z = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / z);
}

export interface Reading { index: number; belief: number[]; reason: Habit | null }

/** skill 0 = pure guess, about 1 = trusts her reading, 2 = very sure of herself. */
export function choose(r: ReaderState, cues: readonly Cue[], skill: number, rng: Rng, fearsBlackout = true): Reading {
  const s = cues.map((c) => score(r, c) * (fearsBlackout ? -1 : 1) * skill);
  const m = Math.max(...s);
  const w = s.map((v) => Math.exp(v - m));
  const index = rng.weighted(cues.map((_, i) => i), (i) => w[i]);
  // Which habit pushed her away from the card she trusts least? Used for what she says out loud.
  const belief = beliefs(r, cues);
  const sus = belief.indexOf(Math.max(...belief));
  const f = features(cues[sus]);
  let reason: Habit | null = null, best = 0.35;
  for (const h of HABITS) if (r.w[h] * f[h] > best) { best = r.w[h] * f[h]; reason = h; }
  return { index, belief, reason };
}

/** Online logistic update once the true place of the Blackout is known. */
export function learn(r: ReaderState, cues: readonly Cue[], blackoutIndex: number, rate = 0.55): ReaderState {
  if (cues.length < 2 || blackoutIndex < 0) return r;
  const p = beliefs(r, cues); const fs = cues.map(features); const w = { ...r.w };
  for (const h of HABITS) {
    let mean = 0; for (let i = 0; i < cues.length; i++) mean += p[i] * fs[i][h];
    w[h] = Math.max(-2.2, Math.min(2.2, w[h] + rate * (fs[blackoutIndex][h] - mean)));
  }
  return { w, seen: r.seen + 1 };
}
