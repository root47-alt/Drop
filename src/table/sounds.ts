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

  caught(): void {
    this.snd.sfx('called', { vol: 0.8 });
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

  flop(): void {
    this.snd.sfx('flop', { vol: 0.9 });
  }

  dust(): void {
    this.snd.sfx('dust', { vol: 0.8 });
  }

  trick(): void {
    this.snd.sfx('trick', { vol: 0.7 });
  }

  // ---------------------------------------------------------------- music
  /** The music of the table, and how dizzy she is: 0 cool, 4 hardly holding the cards. */
  play(dizzy: number): void {
    this.snd.music('duel', { keys: 1, drums: dizzy < 3 ? 1 : 0.4, bells: dizzy > 1 ? 1 : 0 }, 1.2);
  }

  // ---------------------------------------------------------------- the counter
  /** The bell over Watt's door, and the small music of an evening that is nearly over. */
  enterShop(): void {
    this.snd.sfx('shop', { vol: 0.7 });
    this.snd.music('phone', { bed: 0.9, keys: 0.6 }, 1);
  }

  leaveShop(): void {
    this.snd.sfx('door', { vol: 0.6 });
  }

  /** The till rings, and dust runs out of your purse. */
  buy(): void {
    this.snd.sfx('pay', { vol: 0.75 });
    this.snd.sfx('dust', { vol: 0.35 });
  }

  /** Half the price, in a lower voice. */
  sell(): void {
    this.snd.sfx('pay', { vol: 0.6, rate: 0.8 });
    this.snd.sfx('dust', { vol: 0.5 });
  }

  noDust(): void {
    this.snd.sfx('ui_deny', { vol: 0.5 });
  }

  /** A few letters of a small old printer. */
  receipt(): void {
    this.snd.sfx('pencil', { vol: 0.35, rate: 1.5 });
  }

  drawer(isOpen: boolean): void {
    this.snd.sfx(isOpen ? 'ui_open' : 'card_place', { vol: 0.5, rate: 0.75 });
  }

  /** The bell on the counter, and lamps that change places on the cable. */
  others(): void {
    this.snd.sfx('bell', { vol: 0.8, rate: 1.2 });
    this.snd.sfx('cord', { vol: 0.45 });
  }

  screwIn(): void {
    this.snd.sfx('bulb_squeak', { vol: 0.5, rate: 1.25 });
  }

  lightUp(): void {
    this.snd.sfx('bulb_on', { vol: 0.8 });
  }

  /** You unscrew a lamp of your own. */
  takeLamp(): void {
    this.snd.sfx('bulb_squeak', { vol: 0.35, rate: 1.5 });
  }

  /** A neighbour makes room. It is a scale: further to the right is higher. */
  makeRoom(socket: number): void {
    this.snd.sfx('card_hover', { vol: 0.5, rate: 0.85 + socket * 0.05 });
  }

  sticker(): void {
    this.snd.sfx('stamp', { vol: 0.8 });
  }

  intoPocket(): void {
    this.snd.sfx('card_place', { vol: 0.6 });
  }
}
