/** Everything that is heard before and after a run. Every sound has a name here, so that it can be exchanged in one place. */
import type { Sound } from '../../engine/audio.ts';

export class FrameSounds {
  constructor(private readonly snd: Sound) {}

  // ------------------------------------------------------------------ the end of a run
  /** Your lamps go out, one after the other. */
  lampDies(nth: number): void {
    this.snd.sfx('bulb_off', { vol: 0.7, rate: 1.1 - nth * 0.05 });
  }

  /** Only her eyes are left. */
  sheHasWon(): void {
    this.snd.hum('proud');
    this.snd.music('gone', undefined, 1.6);
  }

  /** The week is over, and she sleeps on your table. */
  sheSleeps(): void {
    this.snd.hum('sleepy', { vol: 0.8 });
    this.snd.music('moonrise', undefined, 1.6);
  }

  /** She has not slept, no. */
  sheWakesUp(): void {
    this.snd.hum('gasp');
  }

  // ------------------------------------------------------------------ paper
  paper(): void {
    this.snd.sfx('page', { vol: 0.8 });
  }

  printLine(nth: number): void {
    this.snd.sfx('tap', { vol: 0.35, rate: 1 + nth * 0.04 });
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
    this.snd.sfx('bulb_on', { vol: 0.8 });
    this.snd.note(nth + 2);
  }

  opens(): void {
    this.snd.sfx('award', { vol: 0.7 });
  }

  deedDone(): void {
    this.snd.sfx('award', { vol: 0.6 });
  }

  // ------------------------------------------------------------------ before a run
  /** Every string has its own note. */
  choosesString(nth: number): void {
    this.snd.sfx('bulb_on', { vol: 0.5 });
    this.snd.note(nth);
  }

  /** The needle clicks, higher for every step. */
  turnsDial(tariff: number): void {
    this.snd.sfx('tap', { vol: 0.8, rate: 0.85 + tariff * 0.06 });
  }

  isLocked(): void {
    this.snd.sfx('ui_deny');
  }

  lightsOn(): void {
    this.again();
  }

  // ------------------------------------------------------------------ into the next run
  again(): void {
    this.snd.sfx('plug');
    this.snd.sfx('power_up', { vol: 0.9 });
  }
}
