/** Everything that is heard before and after a run. Every sound has a name here, so that it can be exchanged in one place. */
import type { Sound } from '../../engine/audio.ts';

/** So many recordings there are of a lamp that goes out, and of a new one: each of them a step lower, or higher. */
const LAMPS_DYING = 8;
const NEW_LAMPS = 5;

export class FrameSounds {
  constructor(private readonly snd: Sound) {}

  // ------------------------------------------------------------------ the end of a run
  /** Your lamps go out, one after the other. */
  lampDies(nth: number): void {
    this.snd.sfx('lamp_dies', { take: Math.min(nth, LAMPS_DYING - 1), vary: 0 });
  }

  /** Darkness sits down, and only her eyes are left. */
  sheHasWon(): void {
    this.snd.sfx('run_lost');
    this.snd.hum('proud', { delay: 1300 });
    this.snd.music('gone', undefined, 1.6);
  }

  /** The week is over, and she sleeps on your table. The string has said good night already (TableSounds.won). */
  sheSleeps(): void {
    this.snd.hum('sleepy', { vol: 0.8, delay: 900 });
    this.snd.music('moonrise', undefined, 1.6);
  }

  /** She has not slept, no. */
  sheWakesUp(): void {
    this.snd.hum('gasp');
  }

  /** Down on the table once more. */
  fallsAsleep(): void {
    this.snd.sfx('thud', { vol: 0.7 });
    this.snd.hum('sleepy', { vol: 0.6, delay: 700 });
  }

  // ------------------------------------------------------------------ paper
  paper(): void {
    this.snd.sfx('page', { vol: 0.8 });
  }

  printLine(): void {
    this.snd.sfx('print_line', { vol: 0.7 });
  }

  count(step: number): void {
    this.snd.note(step);
  }

  stamp(): void {
    this.snd.sfx('stamp');
    this.snd.sfx('thud', { vol: 0.5 });
  }

  // ------------------------------------------------------------------ something new
  comesDown(): void {
    this.snd.sfx('bulb_squeak', { vol: 0.5 });
  }

  lightsUp(nth: number): void {
    this.snd.sfx('new_lamp', { take: Math.min(nth, NEW_LAMPS - 1), vary: 0, vol: 0.8 });
  }

  /** The wall of the collection gets brighter: a little scale that begins again after eight lamps. */
  shinesOnTheWall(nth: number): void {
    this.snd.sfx('lamp', { take: nth % 8, vary: 0, vol: 0.45 });
  }

  opens(): void {
    this.snd.sfx('award', { vol: 0.7 });
  }

  deedDone(): void {
    this.snd.sfx('deed', { vol: 0.8 });
  }

  // ------------------------------------------------------------------ before a run
  /** Every string has its own height, like the lamps over the table. */
  choosesString(nth: number): void {
    this.snd.sfx('lamp', { take: nth, vary: 0, vol: 0.7 });
  }

  /** The needle clicks, higher for every step. */
  turnsDial(tariff: number): void {
    this.snd.sfx('tap', { vol: 0.8, rate: 0.85 + tariff * 0.06 });
  }

  isLocked(): void {
    this.snd.sfx('ui_deny');
  }

  // ------------------------------------------------------------------ into the next run
  /** The switch, and five lamps that cannot wait. */
  lightsOn(): void {
    this.snd.sfx('again');
  }
}
