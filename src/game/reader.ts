import type { Rng } from './rng.ts';

/** How Lumi reads the player when the player holds the Blackout: a tiny honest learner, no peeking at the cards. */
export interface Cue {
  id: number;
  /** Position in the fan, 0 = far left, 1 = far right. */
  x: number;
  lifted: boolean;
  /** Your answer when she rests a finger on this card: +1 "hold on", -1 "let go", 0 not asked. */
  grip: number;
}
export type Habit = 'left' | 'middle' | 'right' | 'lifted' | 'grip';
export const HABITS: readonly Habit[] = ['left', 'middle', 'right', 'lifted', 'grip'];
/** Positive weight: "the Blackout is usually the card with this property". */
export interface ReaderState { w: Record<Habit, number>; seen: number; burned: number }

/** Before she knows you she is naive: a card that sticks out is a present, and people hold on to what they like. */
export const newReader = (): ReaderState => ({ w: { left: 0, middle: 0, right: 0, lifted: -1, grip: -0.5 }, seen: 0, burned: 0 });

export function features(c: Cue): Record<Habit, number> {
  return { left: c.x < 0.34 ? 1 : 0, middle: c.x >= 0.34 && c.x <= 0.66 ? 1 : 0, right: c.x > 0.66 ? 1 : 0, lifted: c.lifted ? 1 : 0, grip: c.grip };
}
const score = (r: ReaderState, c: Cue) => { const f = features(c); let s = 0; for (const h of HABITS) s += r.w[h] * f[h]; return s; };

/** Her belief that each card is the Blackout. Sums to 1. */
export function beliefs(r: ReaderState, cues: readonly Cue[]): number[] {
  const e = cues.map((c) => Math.exp(score(r, c))); const z = e.reduce((a, b) => a + b, 0); return e.map((v) => v / z);
}
export interface Reading { index: number; belief: number[]; reason: Habit | null }

/** skill 0 = pure guess, about 1 = trusts her reading, 2 = very sure of herself. */
export function choose(r: ReaderState, cues: readonly Cue[], skill: number, rng: Rng, fearsBlackout = true): Reading {
  const s = cues.map((c) => score(r, c) * (fearsBlackout ? -1 : 1) * skill); const m = Math.max(...s); const w = s.map((v) => Math.exp(v - m));
  const index = rng.weighted(cues.map((_, i) => i), (i) => w[i]); const belief = beliefs(r, cues);
  // The habit that made her most suspicious of one card. Used for what she tells you.
  const sus = belief.indexOf(Math.max(...belief)); const f = features(cues[sus]); let reason: Habit | null = null, best = 0.35;
  for (const h of HABITS) if (r.w[h] * f[h] > best) { best = r.w[h] * f[h]; reason = h; }
  return { index, belief, reason };
}

/** Online logistic update once the true place of the Blackout is known. */
export function learn(r: ReaderState, cues: readonly Cue[], blackoutIndex: number, rate = 0.5): ReaderState {
  if (cues.length < 2 || blackoutIndex < 0) return r;
  const p = beliefs(r, cues); const fs = cues.map(features); const w = { ...r.w };
  for (const h of HABITS) { let mean = 0; for (let i = 0; i < cues.length; i++) mean += p[i] * fs[i][h]; w[h] = Math.max(-2, Math.min(2, w[h] + rate * (fs[blackoutIndex][h] - mean))); }
  return { w, seen: r.seen + 1, burned: r.burned + (cues[blackoutIndex].lifted ? 1 : 0) };
}
