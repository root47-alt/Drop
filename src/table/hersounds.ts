/** What she does at the table, and what you do to her: she points, she is caught, she has the Blackout, she sways, she falls asleep. */
import type { SfxOpt, Sound } from '../engine/audio.ts';
import { clamp } from '../engine/ease.ts';
import type { Part, Run, Word } from '../rules/model.ts';
import { Chain } from './chain.ts';
import { CounterSounds } from './countersounds.ts';
import { LightSounds } from './lightsounds.ts';
import { NightMusic, type RunInMusic } from './nightmusic.ts';
import { HER_PARTS } from './soundnames.ts';

/** "Ha!" is recorded on so many steps of a scale. On the last two of them you laugh. */
const STEPS_OF_HA = 10;
/** The whip stops climbing here, or it would only whistle. */
const HIGHEST_WHIP = 5;
/** So many steps the row of caught lies tumbles down at most. */
const LONGEST_TUMBLE = 6;
/** You draw the Blackout, and even she says nothing for so many milliseconds. Then she cannot keep it to herself any longer. */
const SPEECHLESS = 850;
/** In a hurry a sound can come too late to be worth it. After so many milliseconds it is left out. */
export const PATIENCE = { noise: 150, tag: 700 };

/** What the sounds have to know about a run. */
export type RunInSound = RunInMusic & Pick<Run, 'inARow'>;

export class HerSounds extends CounterSounds {
  protected readonly music: NightMusic;
  protected readonly chain = new Chain();
  protected readonly light: LightSounds;
  /** So many lies in a row you have caught. */
  private row: number;

  constructor(snd: Sound, run: RunInSound) {
    super(snd);
    this.music = new NightMusic(snd, run);
    this.light = new LightSounds(snd, this.chain, this.music);
    this.row = run.inARow;
  }

  /** What you do yourself is answered at once, and a new chain begins. The next sound stays `room` milliseconds away. */
  protected answer(name: string, room: number, opt?: SfxOpt): void {
    this.chain.restart();
    this.next(name, room, opt);
  }

  /** The next sound of the chain. If it comes later than `patience`, it is left out. */
  protected next(name: string, room: number, opt: SfxOpt = {}, patience = Infinity): void {
    if (this.chain.backlog > patience) return;
    this.snd.sfx(name, { ...opt, delay: this.chain.take(room) });
  }

  /** Her voice, after `wait` milliseconds. She has only one mouth: whatever she was humming ends here. */
  hum(mood: string, vol: number, wait = 0): void {
    this.snd.hush('hum', 0.1, wait / 1000);
    this.snd.hum(mood, { vol, delay: wait });
  }

  // ---------------------------------------------------------------- she points
  speak(part: Part): void {
    if (part === 'mouth') this.hum('talk', 0.32);
    else this.next(HER_PARTS[part], 50, { vol: 0.7 }, PATIENCE.noise);
  }

  tag(): void {
    this.next('tag', 60, { vol: 0.8 }, PATIENCE.tag);
  }

  /** This part can only lie. Whoever listens knows it before looking. */
  sureLie(): void {
    this.next('tag_lie', 60, { vol: 0.9 }, PATIENCE.tag);
  }

  freshSlips(): void {
    this.next('page', 40, { vol: 0.35 }, PATIENCE.noise);
  }

  // ---------------------------------------------------------------- a lie
  /** A lie is caught. Every further one in a row is a step higher. */
  caught(inARow: number): void {
    this.row = inARow;
    const step = Math.min(inARow, STEPS_OF_HA) - 1;
    const wait = this.chain.take(90);
    this.snd.sfx('whip', { vol: 0.75, rate: 1 + 0.07 * Math.min(step, HIGHEST_WHIP), delay: wait });
    this.snd.sfx('ha', { vol: 0.8, take: step, vary: 0, delay: wait + 75 });
  }

  /** She got away with one, and the row tumbles down again: the longer it was, the longer and the louder. Nothing waits for it. */
  gotAway(): void {
    const steps = clamp(this.row, 1, LONGEST_TUMBLE);
    this.row = 0;
    this.next('got_away', 0, { take: steps - 1, vary: 0, vol: 0.5 + 0.08 * steps }, PATIENCE.tag);
  }

  // ---------------------------------------------------------------- the Blackout
  /** The light is gone, and for a moment there is nothing else to hear. If a lot is at stake she says nothing yet: she laughs in a moment. */
  blackout(isBig: boolean): void {
    this.light.begin(0);
    this.snd.hush('got_away', 0.05); // now there is something worse
    this.music.lightFails();
    this.next('blackout_take', 250, { vol: 0.9 });
    if (!isBig) this.hum('proud', 0.6, SPEECHLESS);
  }

  /** The light tries to come back for `ms` milliseconds. It is so quiet that one hears the wires. */
  lightStutters(ms: number): void {
    this.next('bulb_flicker', 0, { vol: 0.4 }, PATIENCE.noise);
    this.snd.hush('bulb_flicker', 0.1, ms / 1000);
  }

  /** You come back to a question that has waited for you in the dark: the band is as far away as when you left. */
  stillInTheDark(): void {
    this.music.holdBreath(true);
  }

  /** Her lips get a picture of their own. */
  laugh(): void {
    this.hum('laugh', 0.7);
  }

  freeBlackout(): void {
    this.next('puff', 150, { vol: 0.9 });
  }

  umbrella(): void {
    this.next('drip', 120, { vol: 0.9 });
  }

  /** The UFO on your string takes the Blackout and flies away with it. */
  fliesBack(): void {
    this.light.speak('ufo', this.chain.take(120));
  }

  /** Two speech bubbles. One of them is the right one. */
  bubbles(): void {
    this.next('bubbles', 90, { vol: 0.8 }, PATIENCE.tag);
  }

  /** "Mine!" is a flat hand on the card, "Yours!" sends it across the table. */
  say(word: Word): void {
    this.answer('say', 150, { take: word === 'mine' ? 0 : 1 });
  }

  word(works: boolean): void {
    this.music.holdBreath(false);
    this.answer(works ? 'word_works' : 'word_fails', 200, { vol: 0.8 });
  }

  /** The music stands still until the next card. If something has saved a part of the charge, it only stumbles. */
  chargeLost(isSaved: boolean): void {
    this.music.holdBreath(false);
    if (isSaved) this.snd.duck(0.3, 0.5);
    else this.music.runDown();
    this.next(isSaved ? 'saved' : 'run_down', 250, { vol: 0.85 });
  }

  // ---------------------------------------------------------------- she has had enough, or not
  /** Her head is heavy. The chair complains, and the music leans over with her. `to` is the side: -1 left, 1 right. */
  sway(to: number): void {
    this.next('sway', 40, { vol: 0.8, pan: 0.3 * to }, PATIENCE.noise);
    this.music.lean(to);
  }

  /** She falls for `ms` milliseconds. What still shimmers is swallowed, and the music goes down with her. */
  flop(ms: number): void {
    const wait = this.chain.take(400);
    this.snd.sfx('face_down', { vary: 0, delay: wait });
    this.light.swallow(ms / 1000, wait / 1000);
    this.music.fallAsleep(ms / 1000, wait / 1000);
  }

  /** All that light runs out again, she shakes her head, and the band plays as if nothing had happened. */
  stillSober(): void {
    this.next('sober', 300, { vol: 0.9 });
    this.music.play(0);
  }

  /** Your spare fuse takes it for you: it flickers, and `ms` milliseconds later it is gone. */
  fuseBurnsOut(ms: number): void {
    this.snd.sfx('bulb_flicker', { vol: 0.7 });
    this.snd.sfx('bulb_off', { vol: 0.8, delay: ms });
  }

  /** She unscrews one of your lamps, and is pleased with herself. */
  sheTakesLamps(): void {
    this.next('bulb_squeak', 120, { vol: 0.7 });
    this.hum('proud', 0.6, 350);
  }
}
