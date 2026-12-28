/** Everything that is heard before and after a run. Every sound has a name here, so that it can be exchanged in one place. */
import type { Sound } from '../../engine/audio.ts';
import type { LampId } from '../../rules/lamps.ts';
import type { TrickId } from '../../rules/tricks.ts';
import { lampNote } from '../ladder.ts';
import { LampWords } from '../lampwords.ts';
import { pieceFor } from '../pieces.ts';
import { TRICKS } from '../soundnames.ts';

/** So many recordings there are of a new lamp, each of them a step higher. */
const NEW_LAMPS = 10;
/** The upper ones are built of octaves only: if there are even more new lamps, these go round and still seem to climb. */
const GO_ROUND = 5;
/** The waltz and the music of the title are both in A minor. */
const IN_TUNE_WITH_THE_TITLE = pieceFor(2);

/** You flick against something: the glass or the paper answers first, and then the thing itself. */
const AFTER_THE_FLICK = 90;

export class FrameSounds {
  private readonly words = new LampWords();

  constructor(private readonly snd: Sound) {}

  // ------------------------------------------------------------------ the end of a run
  /** Darkness sits down, and only her eyes are left. */
  sheHasWon(): void {
    this.snd.sfx('run_lost');
    this.snd.hum('proud', { vol: 0.8, delay: 1300 });
    this.sheGrins();
    this.prepareFirstNight();
  }

  /** Heard for as long as she looks at you out of the dark. */
  sheGrins(): void {
    this.snd.music('gone', undefined, 1.6);
  }

  /** The week is over, and she sleeps on your table. The string has said good night already (TableSounds.won). */
  sheSleeps(): void {
    this.snd.ambience('asleep', undefined, 1.6); // goes on if it can be heard already
    this.snd.hum('sleepy', { vol: 0.8, delay: 900 });
    this.snd.music('moonrise', undefined, 1.6);
    this.prepareFirstNight();
  }

  /** While you choose a string or read the bill, the music of the first night is loaded, so that a run begins at once. */
  prepareFirstNight(): void {
    this.snd.prepare(pieceFor(0).track);
  }

  /** She has not slept, no. And nobody has snored. */
  sheWakesUp(): void {
    this.snd.ambience(null, undefined, 0.2);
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
    this.snd.note(step, 0.6);
  }

  stamp(): void {
    this.snd.sfx('stamp');
    this.snd.sfx('thud', { vol: 0.5 });
  }

  // ------------------------------------------------------------------ something new
  comesDown(): void {
    this.snd.sfx('comes_down', { vol: 0.8 });
  }

  /** Every further new lamp is a step higher. */
  lightsUp(nth: number): void {
    const take = nth < NEW_LAMPS ? nth : NEW_LAMPS - GO_ROUND + (nth % GO_ROUND);
    this.snd.sfx('new_lamp', { take, vary: 0, vol: 0.8 });
  }

  /** One lamp after the other lights up on the wall of the collection, or gets its moon: a little scale that begins again after two octaves. */
  shinesOnTheWall(nth: number): void {
    this.lamp(nth % 11, 0.45);
  }

  /** You flick against something in the collection. Lamps squeak in their sockets, all the rest hangs there on paper. */
  flicks(isLamp: boolean): void {
    if (isLamp) this.snd.sfx('bulb_squeak', { vol: 0.6 });
    else this.snd.sfx('page', { vol: 0.4, rate: 1.25 });
  }

  /** She puts on the mouth that you have chosen for her, and likes it. */
  lipstick(): void {
    this.snd.sfx('lipstick');
    this.snd.hum('happy', { vol: 0.6, delay: 0.35 });
  }

  /** You flick against a lamp on your own string. */
  flicksOwn(lamp: LampId): void {
    this.flicks(true);
    this.speaks(lamp);
  }

  /** What a lamp answers when you flick against it. Some of them have a word of their own. */
  speaks(lamp: LampId): void {
    const word = this.words.next(lamp, performance.now());
    if (!word) return;
    this.snd.hush('bulb_squeak', 0.1, AFTER_THE_FLICK / 1000);
    this.snd.sfx('lamp_says', { ...word, vary: 0.01, delay: AFTER_THE_FLICK });
  }

  /** And a trick does what it does on the table. */
  tries(trick: TrickId): void {
    this.snd.hush('page', 0.1, AFTER_THE_FLICK / 1000);
    this.snd.sfx(TRICKS[trick], { vol: 0.7, delay: AFTER_THE_FLICK });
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
    this.lamp(nth, 0.7);
  }

  /** The needle clicks, higher for every step. */
  turnsDial(tariff: number): void {
    this.snd.sfx('tap', { vol: 0.8, rate: 0.85 + tariff * 0.06 });
  }

  isLocked(): void {
    this.snd.sfx('ui_deny');
  }

  private lamp(nth: number, vol: number): void {
    const { take, rate } = lampNote(IN_TUNE_WITH_THE_TITLE, nth);
    this.snd.sfx('lamp', { take, rate, vary: 0, vol });
  }

  // ------------------------------------------------------------------ into the next run
  /** The switch, and five lamps that cannot wait. */
  lightsOn(): void {
    this.snd.sfx('again');
    this.prepareFirstNight();
  }
}
