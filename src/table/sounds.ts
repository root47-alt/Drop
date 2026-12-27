/** Every sound of the card table, named after what happens. What that sounds like is decided here and nowhere else. Watt's counter has its own page: countersounds.ts. */
import type { Sound } from '../engine/audio.ts';
import type { Part, Run } from '../rules/model.ts';
import type { TrickId } from '../rules/tricks.ts';
import { CounterSounds, sideOf } from './countersounds.ts';
import { lampNote } from './ladder.ts';
import { doorFor, pieceFor } from './pieces.ts';
import { LAYERS, levelsOf, mixFor } from './tipsy.ts';

/** She falls for so many seconds, then her forehead meets the table. The sound `face_down` was made for this moment. */
const FALL = 0.27;
/** So long after `turnCard` the card lies on the table, in milliseconds. */
const CARD_LANDS = 175;
/** The four recordings of the light on its way to her head: up to these parts of what she can take. */
const GULPS = [0.22, 0.51, 0.81, Infinity];
/** From so many times more than she can take on, the light shimmers, throws sparks, sings. */
const OVERLOADS = [2, 5, 10];
/** "Ha!" is recorded on so many steps of a scale. */
const STEPS_OF_HA = 6;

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
  /** Pairs of this round. Every further one sounds a little higher, and so do its lamps. */
  private pairs = 0;
  /** Lies caught with this card. */
  private lies = 0;
  /** Lamps that have flared in one go, and the step of the ladder on which the first one stood. */
  private lamps = 0;
  private firstStep = 0;
  /** The night that is over, once you are in the shop and until the next one begins. */
  private nightOver: number | null = null;

  constructor(
    snd: Sound,
    private readonly run: Pick<Run, 'night' | 'again'>,
  ) {
    super(snd);
  }

  private get night(): number {
    return this.run.night === this.nightOver ? this.run.night + 1 : this.run.night;
  }

  /** The music of this night. The lamps play in its key. */
  private get piece() {
    return pieceFor(this.night);
  }

  // ---------------------------------------------------------------- cards
  deal(): void {
    this.pairs = 0;
    this.snd.spin(1, 0.5);
    this.snd.sfx('deal', { vol: 0.8 });
  }

  shuffle(): void {
    this.snd.spin(1, 0.5);
    this.snd.sfx('shuffle', { vol: 0.5 });
  }

  lookAtCard(): void {
    this.snd.sfx('card_hover', { vol: 0.3 });
  }

  takeCard(): void {
    this.lies = 0;
    this.climbFrom(this.pairs);
    this.snd.sfx('pull', { vol: 0.8 });
  }

  turnCard(): void {
    this.snd.sfx('turn', { vol: 0.8 });
    this.snd.sfx('land', { vol: 0.9, delay: CARD_LANDS });
  }

  pair(): void {
    this.snd.sfx('pair', { vol: 0.95, rate: 1 + 0.025 * this.pairs, vary: 0.01 });
    this.pairs++;
  }

  // ---------------------------------------------------------------- she points, and she is caught
  speak(part: Part): void {
    if (part === 'mouth') this.snd.hum('talk', { vol: 0.32 });
    else this.snd.sfx(HER_PARTS[part], { vol: 0.7 });
  }

  tag(): void {
    this.snd.sfx('tag', { vol: 0.8 });
  }

  /** Every further lie of the same card is a step higher. */
  caught(): void {
    this.snd.sfx('whip', { vol: 0.75, rate: 1 + 0.07 * this.lies });
    this.snd.sfx('ha', { vol: 0.8, take: Math.min(this.lies, STEPS_OF_HA - 1), vary: 0, delay: 75 });
    this.lies++;
  }

  freshSlips(): void {
    this.snd.sfx('page', { vol: 0.35 });
  }

  bow(): void {
    this.snd.sfx('bell', { vol: 0.5 });
  }

  // ---------------------------------------------------------------- lamps
  /** One lamp flares: a note higher than the one before, a little louder, and with more and more sparks. */
  lamp(socket: number): void {
    const { take, rate, strength } = lampNote(this.piece, this.lamps, this.firstStep);
    const pan = sideOf(socket);
    this.snd.sfx('lamp', { take, rate, vary: 0, pan, vol: 0.5 + 0.5 * strength });
    if (this.lamps > 1) this.snd.sfx('lamp_spark', { pan, vol: strength ** 2 });
    this.lamps++;
  }

  private climbFrom(step: number): void {
    this.lamps = 0;
    this.firstStep = step;
  }

  /** A sticker on a picture has done something. */
  stickerWorks(): void {
    this.snd.sfx('lamp_spark', { vol: 0.7 });
  }

  inTheDark(): void {
    this.snd.sfx('in_dark', { vol: 0.8 });
  }

  kissedLamp(): void {
    this.snd.sfx('bulb_kiss', { vol: 0.5 });
  }

  lampOut(): void {
    this.snd.sfx('bulb_off', { vol: 0.7 });
  }

  burnedDown(): void {
    this.snd.sfx('blow', { vol: 0.5 });
  }

  /** She unscrews one of your lamps, and is pleased with herself. */
  sheTakesLamps(): void {
    this.snd.sfx('bulb_squeak', { vol: 0.7 });
    this.snd.hum('proud', { vol: 0.6, delay: 350 });
  }

  gift(): void {
    this.snd.sfx('bulb_on', { vol: 0.6 });
    this.snd.hum('happy', { vol: 0.5, delay: 120 });
  }

  // ---------------------------------------------------------------- the Blackout
  blackout(): void {
    this.climbFrom(0);
    this.snd.sfx('blackout_take', { vol: 0.9 });
    this.snd.hum('proud', { vol: 0.6, delay: 300 });
  }

  freeBlackout(): void {
    this.snd.sfx('puff', { vol: 0.9 });
  }

  umbrella(): void {
    this.snd.sfx('drip', { vol: 0.9 });
  }

  word(works: boolean): void {
    this.snd.sfx(works ? 'word_works' : 'word_fails', { vol: 0.8 });
  }

  /** The music stands still until the next card. If something has saved a part of the charge, it only stumbles. */
  chargeLost(isSaved: boolean): void {
    if (isSaved) this.snd.duck(0.3, 0.5);
    else this.snd.spin(0, 0.7);
    this.snd.sfx(isSaved ? 'saved' : 'run_down', { vol: 0.85 });
  }

  // ---------------------------------------------------------------- to her head
  switchDown(): void {
    this.climbFrom(0);
    this.snd.duck(0.5, 1);
    this.snd.sfx('clack');
  }

  jackpot(): void {
    this.snd.sfx('jackpot', { vol: 0.9 });
  }

  /** The light runs into her head. Both numbers are parts of what she can take: 1 is enough, 2 is twice as much as that. */
  intoHerHead(before: number, after: number): void {
    const gulp = GULPS.findIndex((most) => after - before < most);
    this.snd.sfx('into_head', { take: gulp, vary: 0.01, vol: 0.85 });
    const overload = OVERLOADS.filter((times) => after >= times).length;
    if (overload) this.snd.sfx('over', { take: overload - 1, vary: 0.01, vol: 0.8, delay: 450 });
    else if (after < 1) this.snd.hum('giggle', { vol: 0.45, delay: 900 });
  }

  /** The music falls with her and stops when her head arrives. One breath of nothing, then crickets. */
  flop(): void {
    this.snd.sfx('face_down', { vary: 0 });
    this.snd.spin(0, FALL);
    this.snd.ambience('asleep', undefined, 0.3); // as long as the music still runs, or the mixer would forget it
    this.snd.music(null, undefined, 0.6);
  }

  dust(): void {
    this.snd.sfx('dust', { vol: 0.8 });
  }

  // ---------------------------------------------------------------- what is in your pockets
  trick(trick: TrickId): void {
    this.snd.sfx(TRICKS[trick], { vol: 0.8 });
    if (trick === 'plugs') this.pardon();
  }

  /** Ear plugs: for a moment you hear nothing but wool. */
  private pardon(): void {
    this.snd.muffle(0.8, 0.12);
    setTimeout(() => this.snd.muffle(0, 0.8), 900);
  }

  // ---------------------------------------------------------------- the end
  lightsOut(): void {
    this.snd.spin(0, 0.9);
    this.snd.music(null, undefined, 1.5);
    this.snd.sfx('power_down');
  }

  won(): void {
    this.snd.sfx('run_won');
  }

  // ---------------------------------------------------------------- music
  /** The music of the table, and how dizzy she is: 0 cool, 4 hardly holding the cards. */
  play(dizzy: number): void {
    const mix = mixFor(dizzy);
    this.snd.ambience(null, undefined, 0.8);
    this.snd.music(this.piece.track, levelsOf(mix), 1.2, doorFor(this.night));
    this.snd.spin(1, 0.5);
    for (const layer of LAYERS) this.snd.loosen(layer, mix[layer]);
  }

  /** While you look at lamps, the music of the next night is made ready. If she stayed sober, it is the same night once more. */
  override enterShop(): void {
    super.enterShop();
    this.nightOver = this.run.again ? null : this.run.night;
    this.snd.prepare(this.piece.track);
  }
}
