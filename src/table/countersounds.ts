/** Every sound of Watt's counter, named after what happens there. The table has them too (sounds.ts), because the way is short. */
import type { Sound } from '../engine/audio.ts';
import { lampNote } from './ladder.ts';
import { pieceFor, type Piece } from './pieces.ts';

/** The old radio in Watt's back room plays this piece, and your lamps are in tune with it. */
const ON_THE_RADIO = pieceFor(0);

export class CounterSounds {
  constructor(protected readonly snd: Sound) {}

  // ---------------------------------------------------------------- coming and going
  /** The bell over the door. Inside: a neon sign, a clock, and the radio. */
  enterShop(): void {
    this.snd.sfx('shop', { vol: 0.6 });
    this.snd.music(null, undefined, 0.8);
    this.snd.ambience('counter', undefined, 1.2);
  }

  leaveShop(): void {
    this.snd.sfx('shop_leave', { vol: 0.8 });
  }

  // ---------------------------------------------------------------- buying and selling
  /** The till rings, and dust runs out of your purse. */
  buy(): void {
    this.snd.sfx('shop_buy', { vol: 0.8 });
    this.snd.sfx('dust', { vol: 0.3 });
  }

  /** A lamp of yours lies in the drawer. The till rings lower than when you buy. */
  sell(): void {
    this.snd.sfx('shop_sell', { vol: 0.8 });
    this.snd.sfx('dust', { vol: 0.5 });
  }

  /** No, not like that: too expensive, too early, or it does not work there. */
  notPossible(): void {
    this.snd.sfx('ui_deny', { vol: 0.8 });
  }

  /** Watt never says anything, he prints it. */
  receipt(): void {
    this.snd.sfx('shop_receipt', { vol: 0.8 });
  }

  drawer(isOpen: boolean): void {
    this.snd.sfx('shop_drawer', { take: isOpen ? 0 : 1, vol: 0.8 });
  }

  /** The bell on the counter, and four other lamps swing in. */
  others(): void {
    this.snd.sfx('shop_others', { vol: 0.8 });
  }

  /** Your twelve pictures are laid out on the counter, or you gather them again. */
  album(isOpen: boolean): void {
    this.snd.sfx(isOpen ? 'deal' : 'shuffle', { vol: 0.6 });
  }

  sticker(): void {
    this.snd.sfx('shop_sticker', { vol: 0.9 });
  }

  intoPocket(): void {
    this.snd.sfx('shop_pocket');
  }

  // ---------------------------------------------------------------- your own lamps
  takeLamp(): void {
    this.snd.sfx('bulb_squeak', { vol: 0.35, rate: 1.4 });
  }

  /** Two turns, and it has contact. */
  screwIn(): void {
    this.snd.sfx('shop_swap');
  }

  lightUp(): void {
    this.snd.sfx('bulb_on', { vol: 0.5 });
  }

  /** A neighbour makes room for the lamp in your hand. */
  makeRoom(socket: number): void {
    this.ring(ON_THE_RADIO, socket, 0.22);
  }

  /** A lamp greets a new one that it likes. */
  greet(socket: number): void {
    this.ring(ON_THE_RADIO, socket, 0.45);
  }

  /** The string is a xylophone, in tune with the piece that is playing: further to the right is higher. */
  protected ring(piece: Piece, socket: number, vol: number): void {
    const { take, rate } = lampNote(piece, socket);
    this.snd.sfx('lamp', { take, rate, vary: 0, vol, pan: sideOf(socket) });
  }
}

/** Where a socket of the string hangs, from left to right, in the ears. */
export const sideOf = (socket: number): number => (socket - 3.5) * 0.18;
