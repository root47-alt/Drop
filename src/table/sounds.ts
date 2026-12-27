/** Every sound of the card table, named after what happens. What that sounds like is decided here and nowhere else. Watt's counter has its own page: countersounds.ts. */
import type { SfxOpt, Sound } from '../engine/audio.ts';
import type { Part, Run } from '../rules/model.ts';
import type { TrickId } from '../rules/tricks.ts';
import { Chain } from './chain.ts';
import { CounterSounds, sideOf } from './countersounds.ts';
import { lampNote } from './ladder.ts';
import { FALL, NightMusic } from './nightmusic.ts';

/** So long after `turnCard` the card lies on the table, in milliseconds. */
const CARD_LANDS = 175;
/** The four recordings of the light on its way to her head: up to these parts of what she can take. */
const GULPS = [0.22, 0.51, 0.81, Infinity];
/** From so many times more than she can take on, the light shimmers, throws sparks, sings. */
const OVERLOADS = [2, 5, 10];
/** "Ha!" is recorded on so many steps of a scale. */
const STEPS_OF_HA = 6;

/** Whoever hurries hears the lamps so many milliseconds apart. They are quieter then, because they ring into each other. */
const NEXT_LAMP = 36;
const HURRIED_LAMP = 0.6;
/** In a hurry a sound can come too late to be worth it. After so many milliseconds it is left out. */
const PATIENCE = { noise: 150, tag: 700, lamp: 1100 };

const HER_PARTS: Record<Exclude<Part, 'mouth'>, string> = { eyes: 'eyes', antennae: 'ants', wings: 'wings' };
const TRICKS: Record<TrickId, string> = {
  flashlight: 't_flashlight',
  photo: 't_photo',
  magnifier: 't_magnifier',
  sugar: 't_sugar',
  plugs: 't_plugs',
  gloves: 't_gloves',
  letter: 't_letter',
  lipstick: 'lipstick',
  cord: 'plug',
  box: 't_box',
  coffee: 't_coffee',
  alarm: 't_alarm',
};

export class TableSounds extends CounterSounds {
  private readonly music: NightMusic;
  private readonly chain = new Chain();
  /** Pairs of this round. Every further one sounds a little higher, and so do its lamps. */
  private pairs = 0;
  /** Lamps that have flared in one go, and the step of the ladder on which the first one stood. */
  private lamps = 0;
  private firstStep = 0;

  constructor(snd: Sound, run: Pick<Run, 'night' | 'again'>) {
    super(snd);
    this.music = new NightMusic(snd, run);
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
    this.climbFrom(this.pairs);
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
    this.next('stamp', 60, { vol: 0.5, rate: 1.12 }, PATIENCE.tag);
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
  /** One lamp flares: a note higher than the one before, a little louder, and with more and more sparks. */
  lamp(socket: number): void {
    const { take, rate, strength } = lampNote(this.music.piece, this.lamps, this.firstStep);
    this.lamps++;
    if (this.chain.backlog > PATIENCE.lamp) return;
    const delay = this.chain.take(NEXT_LAMP);
    const vol = delay ? HURRIED_LAMP : 1;
    const pan = sideOf(socket);
    this.snd.sfx('lamp', { take, rate, vary: 0, pan, delay, vol: vol * (0.5 + 0.5 * strength) });
    if (this.lamps > 2) this.snd.sfx('lamp_spark', { pan, delay, vol: vol * strength ** 2 });
  }

  private climbFrom(step: number): void {
    this.lamps = 0;
    this.firstStep = step;
  }

  /** A sticker on a picture has done something. */
  stickerWorks(): void {
    this.next('lamp_spark', NEXT_LAMP, { vol: 0.7 }, PATIENCE.lamp);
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
    this.climbFrom(0);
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
    this.climbFrom(0);
    this.snd.duck(0.5, 1);
    this.answer('clack', 130);
  }

  jackpot(): void {
    this.next('jackpot', 250, { vol: 0.9 });
  }

  /** The light runs into her head, in a hurry twice as fast. Both numbers are parts of what she can take: 1 is enough, 2 is twice as much as that. */
  intoHerHead(before: number, after: number): void {
    const gulp = GULPS.findIndex((most) => after - before < most);
    const overload = OVERLOADS.filter((times) => after >= times).length;
    const wait = this.chain.take(480);
    const rate = wait ? 2 : 1;
    this.snd.sfx('into_head', { take: gulp, rate, vary: 0.01, vol: 0.85, delay: wait });
    if (overload)
      this.snd.sfx('over', { take: overload - 1, rate, vary: 0.01, vol: 0.8, delay: wait + 450 / rate });
    else if (after < 1) this.snd.hum('giggle', { vol: 0.45, delay: wait + 900 / rate });
  }

  /** The light in her head passes what she can take, and then many times as much. Every one of these marks is a note higher. */
  passMark(nth: number): void {
    const { take, rate, strength } = lampNote(this.music.piece, nth, 0);
    this.snd.sfx('lamp', { take, rate, vary: 0, vol: 0.5 + 0.4 * strength });
    if (nth === 0) this.snd.sfx('reward', { vol: 0.5 });
  }

  /** She shakes her head, and all that light was for nothing. */
  stillSober(): void {
    this.next('run_down', 300, { vol: 0.7 });
  }

  /** What still shimmers is swallowed by the fall. */
  flop(): void {
    const wait = this.chain.take(400);
    this.snd.sfx('face_down', { vary: 0, delay: wait });
    for (const light of ['into_head', 'over']) this.snd.hush(light, FALL, wait / 1000);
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
