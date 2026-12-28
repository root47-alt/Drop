/** The music of the table: which piece belongs to this night, how it comes apart while she gets dizzier, and how it falls over with her. */
import type { Sound } from '../engine/audio.ts';
import type { Run } from '../rules/model.ts';
import { doorFor, pieceFor, type Piece } from './pieces.ts';
import { heldBreath, LAYERS, LEAVING, levelsOf, mixFor, onTiptoe, withHerHum, type Mix } from './tipsy.ts';
import { weatherOf } from './weather.ts';

/** So much faster or slower the turntable runs when she leans to one side. */
const LEAN = 0.09;
/** Once her head has arrived there is one breath of silence. The night comes in through the window in so many seconds. */
const NIGHT_COMES_IN = 0.9;

/** When you draw the Blackout, the band falls silent for so many seconds. Nothing else in the game is as quiet as this. */
const SILENCE = 1.2;

/** So loud is the rain at the window, under the music. */
const RAIN = 0.45;

/** What the music has to know about a run. */
export type RunInMusic = Pick<Run, 'night' | 'again' | 'tonight'>;

export class NightMusic {
  /** The night that is over, once you are in the shop and until the next one begins. */
  private nightOver: number | null = null;
  private dizzy = 0;
  private isDark = false;
  private isNervous = false;

  constructor(
    private readonly snd: Sound,
    private readonly run: RunInMusic,
  ) {}

  private get night(): number {
    return this.isNightOver ? this.run.night + 1 : this.run.night;
  }

  private get isNightOver(): boolean {
    return this.run.night === this.nightOver;
  }

  /** The lamps play in the key of this piece. */
  get piece(): Piece {
    return pieceFor(this.night);
  }

  /** `dizzy` is 0 as long as she is cool, and 4 when she can hardly hold her cards. */
  play(dizzy: number): void {
    this.dizzy = dizzy;
    const isRaining = weatherOf(this.run) === 'rain' && !this.isNightOver;
    this.snd.ambience(isRaining ? 'rain' : null, { all: RAIN }, 0.8);
    this.follow(1.2);
    this.backToSpeed();
  }

  /** The light goes out while the band is playing, or it is back. */
  light(isOn: boolean): void {
    this.isDark = !isOn;
    this.follow(0.3);
  }

  /** She has nothing but lies left, and nearly everybody stops playing. */
  nerves(isNervous: boolean): void {
    if (isNervous === this.isNervous) return;
    this.isNervous = isNervous;
    this.follow(isNervous ? 0.4 : 1.2);
  }

  /** The band plays what fits her head and the light, in so many seconds. */
  private follow(seconds: number): void {
    const { mix } = this;
    this.snd.music(this.piece.track, levelsOf(mix), seconds, doorFor(this.night));
    for (const layer of LAYERS) this.snd.loosen(layer, mix[layer]);
  }

  private get mix(): Mix {
    const mix = mixFor(this.dizzy);
    if (this.isDark) return onTiptoe(mix);
    if (this.isNervous) return heldBreath(mix);
    // On the night on which she cannot hear you, one hears why.
    return this.run.tonight.includes('earsShut') ? withHerHum(mix) : mix;
  }

  /** Somebody has pulled the plug of the turntable, and it stands still until the next card. */
  runDown(): void {
    this.snd.spin(0, 0.7);
  }

  backToSpeed(): void {
    this.snd.spin(1, 0.5);
  }

  /** The light fails, and the band with it. When it is heard again, it plays far away. */
  lightFails(): void {
    this.snd.duck(0, SILENCE);
    this.holdBreath(true);
  }

  /** She holds the Blackout out to you, and you hold your breath: the band plays far away, until it is decided. */
  holdBreath(isHeld: boolean): void {
    if (isHeld) this.snd.muffle(0.65, 0.15);
    else this.snd.muffle(0, 0.5);
  }

  /** She sways, and the music sways with her like a record under a heavy finger. `to`: -1 left, 1 right. */
  lean(to: number): void {
    this.snd.spin(1 - LEAN * to, 0.28);
  }

  /** The music falls with her for `seconds` and stops when her head arrives. It begins after `wait` seconds. */
  fallAsleep(seconds: number, wait: number): void {
    this.snd.spin(0, seconds, wait);
    this.snd.ambience('asleep', undefined, NIGHT_COMES_IN); // as long as the music still runs, or the mixer would forget it
    this.snd.music(null, undefined, 0.6 + 3 * wait);
  }

  /** The `nth` lamp (from 0 on) of a lost run goes out and takes an instrument with it. She hums on by herself. */
  loseInstrument(nth: number): void {
    this.snd.layer('hum', 1, 0.6);
    if (nth < LEAVING.length) this.snd.layer(LEAVING[nth], 0, 0.2);
  }

  /** The last light is out, and whatever is still playing runs down. */
  lightsOut(): void {
    this.snd.spin(0, 0.9);
    this.snd.music(null, undefined, 1.5);
  }

  /** While you look at lamps, the music of the next night is made ready. If she stayed sober, it is the same night once more. */
  prepareNextNight(): void {
    this.nightOver = this.run.again ? null : this.run.night;
    this.snd.prepare(this.piece.track);
  }
}
