/** Every sound of the card table, named after what happens. What that sounds like is decided here and nowhere else. Watt's counter has its own page: countersounds.ts. */
import type { SfxOpt, Sound } from '../engine/audio.ts';
import type { LampChange, Part } from '../rules/model.ts';
import type { TrickId } from '../rules/tricks.ts';
import { Chain } from './chain.ts';
import { CounterSounds } from './countersounds.ts';
import { LightSounds, NEXT_LAMP } from './lightsounds.ts';
import { FALL, NightMusic, type RunInMusic } from './nightmusic.ts';
import { AT_ONCE, HER_PARTS, TRICKS } from './soundnames.ts';

/** So long after `turnCard` the card lies on the table, in milliseconds. */
const CARD_LANDS = 175;
/** "Ha!" is recorded on so many steps of a scale. */
const STEPS_OF_HA = 6;

/** She turns her cards round so many milliseconds one after the other. */
const NEXT_CARD_OF_FAN = 40;
/** In a hurry a sound can come too late to be worth it. After so many milliseconds it is left out. */
const PATIENCE = { noise: 150, tag: 700 };

export class TableSounds extends CounterSounds {
  private readonly music: NightMusic;
  private readonly chain = new Chain();
  private readonly light: LightSounds;
  /** Pairs of this round. Every further one sounds a little higher, and so do its lamps. */
  private pairs = 0;
  private isLightOn = true;

  constructor(snd: Sound, run: RunInMusic) {
    super(snd);
    this.music = new NightMusic(snd, run);
    this.light = new LightSounds(snd, this.chain, this.music);
    void snd.preload([...AT_ONCE]);
  }

  /** The music of the table, and how dizzy she is: 0 cool, 4 hardly holding the cards. */
  play(dizzy: number): void {
    this.music.play(dizzy);
  }

  override enterShop(): void {
    super.enterShop();
    this.music.prepareNextNight();
  }

  /** What you do yourself is answered at once, and a new chain begins. The next sound stays `room` milliseconds away. */
  private answer(name: string, room: number, opt?: SfxOpt): void {
    this.chain.restart();
    this.next(name, room, opt);
  }

  /** The next sound of the chain. If it comes later than `patience`, it is left out. */
  private next(name: string, room: number, opt: SfxOpt = {}, patience = Infinity): void {
    if (this.chain.backlog > patience) return;
    this.snd.sfx(name, { ...opt, delay: this.chain.take(room) });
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

  /** The mouse runs along your string, and every lamp whispers its note. */
  lookAtLamp(socket: number): void {
    this.ring(this.music.piece, socket, 0.12);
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

  // ---------------------------------------------------------------- she points, and she is caught
  speak(part: Part): void {
    if (part === 'mouth') this.snd.hum('talk', { vol: 0.32 });
    else this.next(HER_PARTS[part], 50, { vol: 0.7 }, PATIENCE.noise);
  }

  tag(): void {
    this.next('tag', 60, { vol: 0.8 }, PATIENCE.tag);
  }

  /** This part can only lie. Whoever listens knows it before looking. */
  sureLie(): void {
    this.next('tag_lie', 60, { vol: 0.9 }, PATIENCE.tag);
  }

  /** A lie is caught. Every further one in a row is a step higher. */
  caught(inARow: number): void {
    const step = Math.min(inARow, STEPS_OF_HA) - 1;
    const wait = this.chain.take(90);
    this.snd.sfx('whip', { vol: 0.75, rate: 1 + 0.07 * step, delay: wait });
    this.snd.sfx('ha', { vol: 0.8, take: step, vary: 0, delay: wait + 75 });
  }

  freshSlips(): void {
    this.next('page', 40, { vol: 0.35 }, PATIENCE.noise);
  }

  bow(): void {
    this.next('bell', 60, { vol: 0.5 });
  }

  // ---------------------------------------------------------------- lamps
  /** A lamp answers. What it gives can be heard: a lamp that multiplies hits harder and climbs further than one that adds. */
  lamp(socket: number, change: Partial<LampChange> = {}): void {
    this.light.lamp(socket, change);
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

  /** She unscrews one of your lamps, and is pleased with herself. */
  sheTakesLamps(): void {
    this.next('bulb_squeak', 120, { vol: 0.7 });
    this.snd.hum('proud', { vol: 0.6, delay: 350 });
  }

  gift(): void {
    this.next('bulb_on', 100, { vol: 0.6 });
    this.snd.hum('happy', { vol: 0.5, delay: 120 });
  }

  // ---------------------------------------------------------------- the Blackout
  blackout(): void {
    this.light.begin(0);
    this.next('blackout_take', 250, { vol: 0.9 });
    this.snd.hum('proud', { vol: 0.6, delay: 300 });
  }

  /** Her lips get a picture of their own. */
  laugh(): void {
    this.snd.hum('giggle', { vol: 0.8 });
  }

  freeBlackout(): void {
    this.next('puff', 150, { vol: 0.9 });
  }

  umbrella(): void {
    this.next('drip', 120, { vol: 0.9 });
  }

  word(works: boolean): void {
    this.answer(works ? 'word_works' : 'word_fails', 200, { vol: 0.8 });
  }

  /** The music stands still until the next card. If something has saved a part of the charge, it only stumbles. */
  chargeLost(isSaved: boolean): void {
    if (isSaved) this.snd.duck(0.3, 0.5);
    else this.music.runDown();
    this.next(isSaved ? 'saved' : 'run_down', 250, { vol: 0.85 });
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

  /** The light runs into her head for `ms` milliseconds, 0 if somebody hurries. `before` and `after` are parts of what she can take: 1 is enough. */
  intoHerHead(before: number, after: number, ms: number): void {
    if (after === before) this.next('no_better', 300, { vol: 0.8 });
    else this.light.intoHerHead(ms, after >= 1);
  }

  /** The light in her head has just reached so many times what she can take. */
  passMark(times: number): void {
    this.light.passMark(times);
  }

  /** All that light runs out again, she shakes her head, and the band plays as if nothing had happened. */
  stillSober(): void {
    this.next('sober', 300, { vol: 0.9 });
    this.music.play(0);
  }

  /** What still shimmers is swallowed by the fall. */
  flop(): void {
    const wait = this.chain.take(400);
    this.snd.sfx('face_down', { vary: 0, delay: wait });
    this.light.swallow(FALL, wait / 1000);
    this.music.fallAsleep(wait / 1000);
  }

  dust(): void {
    this.next('dust', 100, { vol: 0.8 });
  }

  // ---------------------------------------------------------------- what is in your pockets
  trick(trick: TrickId): void {
    this.answer(TRICKS[trick], 150, { vol: 0.8 });
    if (trick === 'plugs') this.pardon();
  }

  /** Ear plugs: for a moment you hear nothing but wool. */
  private pardon(): void {
    this.snd.muffle(0.8, 0.12);
    setTimeout(() => this.snd.muffle(0, 0.8), 900);
  }

  // ---------------------------------------------------------------- the end
  lightsOut(): void {
    this.music.lightsOut();
    this.next('power_down', 300);
  }

  won(): void {
    this.next('run_won', 300);
  }
}
