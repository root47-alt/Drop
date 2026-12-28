/** Every sound of the card table, named after what happens. What that sounds like is decided here, in hersounds.ts and in countersounds.ts (Watt's counter), and nowhere else. */
import type { Sound } from '../engine/audio.ts';
import type { LampId } from '../rules/lamps.ts';
import type { LampChange } from '../rules/model.ts';
import type { TrickId } from '../rules/tricks.ts';
import { HerSounds, PATIENCE, type RunInSound } from './hersounds.ts';
import { flakeRate } from './ladder.ts';
import { NEXT_LAMP } from './lightsounds.ts';
import { AT_ONCE, TRICKS } from './soundnames.ts';

/** So long after `turnCard` the card lies on the table, in milliseconds. */
const CARD_LANDS = 175;
/** She turns her cards round so many milliseconds one after the other. */
const NEXT_CARD_OF_FAN = 40;
/** A new lamp lights up first, and speaks so many milliseconds later. */
const AFTER_ITS_LIGHT = 140;
/** So many recordings there are of a lamp that goes out for good, each of them a step lower. */
const LAMPS_DYING = 8;

export class TableSounds extends HerSounds {
  /** Pairs of this round. Every further one sounds a little higher, and so do its lamps. */
  private pairs = 0;
  private isLightOn = true;

  constructor(snd: Sound, run: RunInSound) {
    super(snd, run);
    void snd.preload([...AT_ONCE]);
  }

  /** The music of the table, and how dizzy she is: 0 cool, 4 hardly holding the cards. */
  play(dizzy: number): void {
    this.music.play(dizzy);
  }

  override enterShop(): void {
    super.enterShop();
    this.music.prepareNextNight();
    this.light.newNight();
  }

  /** A lamp is in its socket. A new one says its word at once, if it has one. */
  override lightUp(newOne?: LampId): void {
    super.lightUp();
    if (newOne) this.light.speak(newOne, AFTER_ITS_LIGHT);
  }

  // ---------------------------------------------------------------- cards
  deal(): void {
    this.pairs = 0;
    this.light.begin(0);
    this.music.backToSpeed();
    this.next('deal', 60, { vol: 0.8 });
  }

  shuffle(): void {
    this.music.backToSpeed();
    this.next('shuffle', 60, { vol: 0.5 }, PATIENCE.noise);
  }

  lookAtCard(): void {
    this.snd.sfx('card_hover', { vol: 0.3 });
  }

  takeCard(): void {
    this.light.begin(this.pairs);
    this.answer('pull', 60, { vol: 0.8 });
  }

  turnCard(): void {
    const wait = this.chain.take(CARD_LANDS + 25);
    this.snd.sfx('turn', { vol: 0.8, delay: wait });
    this.snd.sfx('land', { vol: 0.9, delay: wait + CARD_LANDS });
  }

  pair(): void {
    this.next('pair', 70, { vol: 0.95, rate: 1 + 0.025 * this.pairs, vary: 0.01 });
    this.pairs++;
  }

  /** The same two pictures count once more: the plug clicks again, higher every time, and the lamp behind it says so. */
  pairCountsAgain(nth: number, lamp?: LampId): void {
    if (lamp) this.light.speak(lamp, this.chain.backlog);
    this.next('pair', 70, { vol: 0.8, rate: 1 + 0.025 * this.pairs + 0.12 * (nth - 1), vary: 0.01 });
  }

  bow(): void {
    this.next('bell', 60, { vol: 0.5 });
  }

  // ---------------------------------------------------------------- lamps
  /** The mouse runs along your string, and every lamp whispers its note. */
  lookAtLamp(socket: number): void {
    this.ring(this.music.piece, socket, 0.12);
  }

  /** You flick it with your finger. */
  flickLamp(socket: number): void {
    this.ring(this.music.piece, socket, 0.35);
  }

  /** A lamp answers. What it gives can be heard: a lamp that multiplies hits harder and climbs further than one that adds. */
  lamp(socket: number, change: Partial<LampChange> = {}, id?: LampId): void {
    this.light.lamp(socket, change, id);
  }

  /** A sticker on a picture has done something. */
  stickerWorks(): void {
    this.next('lamp_spark', NEXT_LAMP, { vol: 0.7 }, PATIENCE.tag);
  }

  /** On a night with a loose contact the light fails before every third pair, and the band goes on tiptoe. */
  contact(holds: boolean): void {
    if (holds === this.isLightOn) return;
    this.isLightOn = holds;
    this.next(holds ? 'bulb_on' : 'bulb_flicker', 60, { vol: 0.6 }, PATIENCE.tag);
    this.music.light(holds);
  }

  /** She has nothing but lies left, and the band holds its breath. */
  nerves(isNervous: boolean): void {
    this.music.nerves(isNervous);
  }

  inTheDark(): void {
    this.next('in_dark', 120, { vol: 0.8 });
  }

  kissedLamp(): void {
    this.next('bulb_kiss', 60, { vol: 0.5 });
  }

  lampOut(): void {
    this.next('bulb_off', 90, { vol: 0.7 });
  }

  burnedDown(): void {
    this.next('blow', 60, { vol: 0.5 });
  }

  /** Do you really want to give her this lamp? A paper asks. */
  question(): void {
    this.snd.sfx('ui_open');
  }

  gift(): void {
    this.next('bulb_on', 100, { vol: 0.6 });
    this.hum('happy', 0.5, 120);
  }

  // ---------------------------------------------------------------- to her head
  switchDown(): void {
    this.light.begin(0);
    this.snd.duck(0.5, 1);
    this.answer('clack', 130);
  }

  /** The switch is down, and she turns round everything you did not dare to take. */
  turnFan(cards: number): void {
    for (let nth = 0; nth < cards; nth++) this.snd.sfx('turn', { vol: 0.35, delay: NEXT_CARD_OF_FAN * nth });
  }

  jackpot(): void {
    this.next('jackpot', 250, { vol: 0.9 });
  }

  /** The last lamp has answered, and the whole charge lies on the table. `strength`: 0 to 1. */
  explosion(strength: number): void {
    this.light.explosion(strength);
  }

  /** More light than ever before. The same stamp comes down on the bill in the end. */
  record(): void {
    this.next('stamp', 240, { vol: 0.8 });
  }

  /** The light runs into her head for `ms` milliseconds, 0 if somebody hurries. `before` and `after` are parts of what she can take: 1 is enough, and she does not giggle about it. */
  intoHerHead(before: number, after: number, ms: number): void {
    if (after === before) return this.next('no_better', 300, { vol: 0.8 });
    const arrives = this.light.intoHerHead(ms);
    if (after < 1) this.hum('giggle', 0.45, arrives + 60);
  }

  /** The light in her head has just reached so many times what she can take. */
  passMark(times: number): void {
    this.light.passMark(times);
  }

  // ---------------------------------------------------------------- what is in your pockets
  /** Dust rains down on the table … */
  dustFalls(): void {
    this.next('dust', 60, { vol: 0.6 });
  }

  /** … and every flake that lands in your purse is a step higher. */
  flakeLands(nth: number): void {
    this.next('flake', 45, { vol: 0.8, rate: flakeRate(this.music.piece, nth), vary: 0 });
  }

  /** A trick is in your hand and waits for something to be pointed at, or it goes back into the pocket. */
  trickInHand(isOut: boolean): void {
    this.snd.sfx('shop_pocket', { vol: 0.8, rate: isOut ? 1.3 : 1 });
  }

  trick(trick: TrickId): void {
    this.answer(TRICKS[trick], 150, { vol: 0.8 });
    if (trick === 'plugs') this.pardon();
  }

  /** Ear plugs: for a moment you hear nothing but wool. */
  private pardon(): void {
    this.snd.muffle(0.8, 0.12);
    this.snd.muffle(0, 0.8, 0.9);
  }

  // ---------------------------------------------------------------- the end
  /** This run is lost: your lamps go out, every one a step lower than the one before, and the band leaves with them. */
  lampDies(nth: number): void {
    this.music.loseInstrument(nth);
    this.next('lamp_dies', 90, { take: Math.min(nth, LAMPS_DYING - 1), vary: 0 });
  }

  lightsOut(): void {
    this.music.lightsOut();
    this.next('power_down', 300);
  }

  won(): void {
    this.next('run_won', 300);
  }
}
