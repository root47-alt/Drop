import type { Rng } from './rng.ts';

/**
 * How Lumi reads you while you hold the Blackout. She keeps three plain notes about you, she always does what they say,
 * and from night 4 on you can see them. She learns only from what she has seen herself: the card she took, and where the
 * Blackout was when it got her. So whoever reads her notes can lead her by the nose, but the same trick never works twice.
 */
export interface Cue {
  id: number;
  /** Position in the fan, 0 = far left, 1 = far right. */
  x: number;
  lifted: boolean;
  /** Your answer when she rests a finger on this card: +1 "hold on", -1 "let go", 0 not asked. */
  grip: number;
}
export type Place = 'left' | 'middle' | 'right';
export interface ReaderState {
  /** "HOLD ON" means: -1 it is a good one, 1 it is the Blackout. "LET GO" means the opposite. */
  hold: -1 | 1;
  /** A card that sticks out is: -1 a present, 1 a trap. */
  lift: -1 | 1;
  /** Where the Blackout lives. She writes it down when she found it in the same place twice in a row. */
  home: Place | null; last: Place | null;
}
export type Note = 'hold' | 'lift' | 'home';

/** Before she knows you she is naive: people hold on to what they like, and a card that sticks out is a present. */
export const newReader = (): ReaderState => ({ hold: -1, lift: -1, home: null, last: null });
export const placeOf = (x: number): Place => (x < 0.34 ? 'left' : x > 0.66 ? 'right' : 'middle');

/** The cards she would go for now. `wants`: she is after the Blackout, because tonight it wins. `not`: a card she has just decided against. */
export function pool(r: ReaderState, cues: readonly Cue[], wants = false, not = -1): number[] {
  const all = cues.map((_, i) => i).filter((i) => i !== not || cues.length < 2), up = all.find((i) => cues[i].lifted) ?? -1;
  if (up >= 0 && r.lift > 0 === wants) return [up]; let left = up >= 0 && all.length > 1 ? all.filter((i) => i !== up) : all;
  if (r.home) { const best = left.filter((i) => (placeOf(cues[i].x) === r.home) === wants); if (best.length) left = best; } return left;
}
/** Which card she takes, as an index. A sleep mask leaves her guessing. */
export function decide(r: ReaderState, cues: readonly Cue[], rng: Rng, blind = false, wants = false): number {
  const all = cues.map((_, i) => i), asked = cues.findIndex((c) => c.grip !== 0); if (all.length < 2) return 0;
  if (blind) return asked < 0 ? rng.pick(all) : rng.chance(0.5) ? asked : rng.pick(all.filter((i) => i !== asked));
  return asked >= 0 && cues[asked].grip * r.hold > 0 === wants ? asked : rng.pick(pool(r, cues, wants, asked));
}
/** What she writes down after taking card `took`. `odd` is where the Blackout was: she only knows that when she has just taken it. */
export function learn(r: ReaderState, cues: readonly Cue[], took: number, odd: number): ReaderState {
  if (cues.length < 2 || took < 0) return r; const n = { ...r }, found = took === odd, asked = cues.findIndex((c) => c.grip !== 0), up = cues.findIndex((c) => c.lifted);
  /** 1 the Blackout, -1 harmless, 0 she cannot know. */
  const was = (i: number): number => (i < 0 ? 0 : found ? (i === odd ? 1 : -1) : i === took ? -1 : 0);
  if (was(asked)) n.hold = was(asked) * Math.sign(cues[asked].grip) > 0 ? 1 : -1; if (was(up)) n.lift = was(up) > 0 ? 1 : -1;
  if (found) { const p = placeOf(cues[took].x); n.home = r.last === p ? p : null; n.last = p; } return n;
}
/** The lines that are different now. */
export const changed = (a: ReaderState, b: ReaderState): Note[] => (['hold', 'lift', 'home'] as const).filter((k) => a[k] !== b[k]);
