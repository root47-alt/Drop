/** Some lamps are things that make a noise of their own: the cuckoo calls, the toast pops up, the telephone rings. */
import type { LampId } from '../rules/lamps.ts';

/** In the order of the recordings (`WORDS` in tools/audio/sfx_lampwords.py). */
export const TALKERS: readonly LampId[] = [
  ...(['cuckoo', 'toast', 'doorbell', 'phone', 'siren'] as const),
  ...(['timer', 'ship', 'dice', 'piggy', 'ufo'] as const),
  ...(['sparkler', 'emergency', 'radio', 'microphone', 'cat'] as const),
];

/** Two lamps that talk at once are only noise, and nobody could hear the ladder under them. One of them has the word for so many milliseconds. */
const HAS_THE_WORD = 400;
/** The first time in a night a lamp says it out loud. Later it only mumbles. */
const LOUDNESS = [0.85, 0.65, 0.5];

export interface LampWord {
  take: number;
  vol: number;
}

export class LampWords {
  private readonly saidTonight = new Map<LampId, number>();
  private quietUntil = -Infinity;

  /** A new night, and all of them are wide awake again. */
  wakeUp(): void {
    this.saidTonight.clear();
  }

  /** What this lamp says `at` this moment, in milliseconds. Null: it has nothing but its note, or another one has the word. */
  next(lamp: LampId, at: number): LampWord | null {
    const take = TALKERS.indexOf(lamp);
    if (take < 0 || at < this.quietUntil) return null;
    this.quietUntil = at + HAS_THE_WORD;
    const said = this.saidTonight.get(lamp) ?? 0;
    this.saidTonight.set(lamp, said + 1);
    return { take, vol: LOUDNESS[Math.min(said, LOUDNESS.length - 1)] };
  }
}
