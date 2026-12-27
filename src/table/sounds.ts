/** Every sound of the card table, named after what happens. What that sounds like is decided here and nowhere else. */
import type { Sound } from '../engine/audio.ts';
import type { Part } from '../rules/model.ts';

export class TableSounds {
  constructor(private readonly snd: Sound) {}

  // ---------------------------------------------------------------- cards
  deal(): void {
    this.snd.sfx('card_shuffle', { vol: 0.7 });
  }

  shuffle(): void {
    this.snd.sfx('card_shuffle', { vol: 0.5, rate: 1.15 });
  }

  lookAtCard(): void {
    this.snd.sfx('card_hover', { vol: 0.3 });
  }

  takeCard(): void {
    this.snd.sfx('card_take', { vol: 0.8 });
  }

  turnCard(): void {
    this.snd.sfx('card_flip', { vol: 0.7 });
  }

  pair(): void {
    this.snd.sfx('card_pair', { vol: 0.8 });
  }

  // ---------------------------------------------------------------- she points, and she is caught
  speak(part: Part): void {
    if (part === 'mouth') this.snd.hum('sly', { vol: 0.35 });
    if (part === 'antennae') this.snd.sfx('ant_twitch', { vol: 0.5 });
    if (part === 'wings') this.snd.sfx('wing_open', { vol: 0.5 });
  }

  tag(): void {
    this.snd.sfx('stamp', { vol: 0.5 });
  }

  /** A tag of a part that can only lie: somebody who listens knows it before looking. */
  sureLie(): void {
    this.snd.sfx('stamp', { vol: 0.6, rate: 1.12 });
    this.snd.sfx('ant_twitch', { vol: 0.5, rate: 1.4, delay: 0.05 });
  }

  /** A lie is caught. The more of them in a row, the higher it sounds. */
  caught(inARow: number): void {
    this.snd.sfx('called', { vol: 0.8, rate: Math.min(1.5, 0.94 + inARow * 0.06) });
  }

  freshSlips(): void {
    this.snd.sfx('page', { vol: 0.35 });
  }

  // ---------------------------------------------------------------- lamps
  /** One lamp flares. `nth` counts the lamps of this moment, so that they climb a scale. */
  lamp(nth: number): void {
    this.snd.note(nth);
  }

  kissedLamp(): void {
    this.snd.sfx('bulb_kiss', { vol: 0.5 });
  }

  lampOut(): void {
    this.snd.sfx('bulb_off', { vol: 0.7 });
  }

  gift(): void {
    this.snd.hum('happy', { vol: 0.5 });
  }

  // ---------------------------------------------------------------- the Blackout
  blackout(): void {
    this.snd.sfx('blackout_take', { vol: 0.9 });
    this.snd.hum('proud', { vol: 0.6 });
  }

  /** She enjoys it. */
  laugh(): void {
    this.snd.hum('giggle', { vol: 0.8 });
  }

  word(works: boolean): void {
    this.snd.sfx(works ? 'reward' : 'lose', { vol: 0.7 });
  }

  chargeLost(): void {
    this.snd.sfx('power_down', { vol: 0.9 });
  }

  lightsOut(): void {
    this.snd.sfx('power_down');
  }

  // ---------------------------------------------------------------- to her head
  switchDown(): void {
    this.snd.sfx('power_up', { vol: 0.9 });
  }

  jackpot(): void {
    this.snd.sfx('reward', { vol: 0.8 });
  }

  /** The light runs into her head: up to `times` of what she can take. */
  intoHerHead(times: number): void {
    this.snd.sfx('rise', { vol: 0.7, rate: Math.min(1.3, 0.9 + times * 0.3) });
    this.snd.hum('giggle', { vol: 0.5 });
  }

  /** Enough light (1), or many times as much as she can take. */
  enough(times: number): void {
    this.snd.sfx(times === 1 ? 'reward' : 'award', { vol: 0.7, rate: 1 + Math.min(10, times) * 0.03 });
  }

  /** She shakes her head, and all that light was for nothing. */
  stillSober(): void {
    this.snd.sfx('power_down', { vol: 0.6 });
    this.snd.hum('proud', { vol: 0.7 });
  }

  flop(): void {
    this.snd.sfx('flop', { vol: 0.9 });
  }

  dust(): void {
    this.snd.sfx('dust', { vol: 0.8 });
  }

  trick(): void {
    this.snd.sfx('trick', { vol: 0.7 });
  }

  camera(): void {
    this.snd.sfx('t_photo', { vol: 0.8 });
  }

  sip(): void {
    this.snd.sfx('t_sugar', { vol: 0.8 });
  }

  alarm(): void {
    this.snd.sfx('bell', { vol: 0.8 });
  }

  // ---------------------------------------------------------------- music
  /** The music of the table, and how dizzy she is: 0 cool, 4 hardly holding the cards. */
  play(dizzy: number): void {
    this.snd.music('duel', { keys: 1, drums: dizzy < 3 ? 1 : 0.4, bells: dizzy > 1 ? 1 : 0 }, 1.2);
  }
}
