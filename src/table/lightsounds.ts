/** What the light sounds like: one lamp after the other climbs the scale of the running music, and then all of it runs into her head. */
import type { Sound } from '../engine/audio.ts';
import { clamp } from '../engine/ease.ts';
import type { LampId } from '../rules/lamps.ts';
import type { LampChange } from '../rules/model.ts';
import type { Chain } from './chain.ts';
import { Climb, type Flare } from './climb.ts';
import { sideOf } from './countersounds.ts';
import { gulpFor, QUICK_GULP } from './gulp.ts';
import { LampWords } from './lampwords.ts';
import type { NightMusic } from './nightmusic.ts';

/** Whoever hurries hears the lamps so many milliseconds apart. */
export const NEXT_LAMP = 36;
/** A lamp that comes later than this is left out. */
const PATIENCE = 1100;
/** From this strength on (see climb.ts) a lamp throws sparks: from the third one on. */
const SPARKS_FROM = 0.3;
/** `lamp_times` has a recording for x2, one for x3, and one for everything above. */
const TIMES = { least: 2, most: 4 };
/** From so many times more than she can take on, the light shimmers, throws sparks, sings. */
const OVERLOADS = [2, 5, 10];

export class LightSounds {
  private readonly climb = new Climb();
  private readonly words = new LampWords();
  /** How many of the overloads one has heard already while the light runs into her head. Null as long as it is not enough. */
  private overload: number | null = null;

  constructor(
    private readonly snd: Sound,
    private readonly chain: Chain,
    private readonly music: NightMusic,
  ) {}

  /** The next lamp stands on this step of the ladder, and the ones after it are higher. */
  begin(lowest: number): void {
    this.climb.begin(lowest);
  }

  newNight(): void {
    this.words.wakeUp();
  }

  /** One lamp flares: a note higher than the one before, a little louder, and with more and more sparks. Some have a word of their own on top. */
  lamp(socket: number, { times = 1, dust = 0, broke = false }: Partial<LampChange>, id?: LampId): void {
    if (this.chain.backlog > PATIENCE) return;
    const pan = sideOf(socket);
    if (broke) return this.snd.sfx('lamp_breaks', { pan, delay: this.chain.take(NEXT_LAMP) });
    const { delay, strength, vol } = this.flare(pan);
    if (strength > SPARKS_FROM) this.snd.sfx('lamp_spark', { pan, delay, vol: vol * strength });
    if (dust) this.snd.sfx('dust', { pan, delay, vol: 0.35 });
    if (times > 1) this.multiply(times, pan, delay);
    if (id) this.speak(id, delay, pan);
  }

  /** What this lamp has to say, `delay` milliseconds from now. Most of them only have their note. */
  speak(id: LampId, delay: number, pan = 0): void {
    const word = this.words.next(id, performance.now() + delay);
    if (word) this.snd.sfx('lamp_says', { ...word, vary: 0.01, pan, delay });
  }

  /** What a lamp multiplies is heard twice: in the weight of the blow, and in the steps that it climbs at once. */
  private multiply(times: number, pan: number, delay: number): void {
    const take = clamp(Math.round(times), TIMES.least, TIMES.most) - TIMES.least;
    this.snd.sfx('lamp_times', { take, pan: pan / 2, delay, vol: 0.8 });
    for (let step = 1; step < times; step++) this.flare(pan);
  }

  /** One step up the ladder. */
  private flare(pan = 0): Flare & { delay: number } {
    const delay = this.chain.take(NEXT_LAMP);
    const flare = this.climb.next(this.music.piece, performance.now() + delay);
    const { take, rate, vol } = flare;
    this.snd.sfx('lamp', { take, rate, vary: 0, pan, delay, vol });
    return { ...flare, delay };
  }

  /** All of it has come together: the blow that gas makes when it catches, the heavier the more light it is. */
  explosion(strength: number): void {
    const take = Math.round(strength * (TIMES.most - TIMES.least));
    this.snd.sfx('lamp_times', { take, vary: 0, delay: this.chain.backlog, vol: 0.5 + 0.5 * strength });
  }

  /**
   * The light runs into her head for `ms` milliseconds: the more it is, the longer and the higher it hums.
   * If somebody hurries (0), it is one quick gulp. Answers when it has arrived, in milliseconds from now.
   */
  intoHerHead(ms: number): number {
    this.overload = null;
    const { take, rate, arrives } = ms ? gulpFor(ms) : QUICK_GULP;
    const wait = this.chain.take(ms ? 50 : arrives);
    this.snd.duck(0.5, (wait + arrives) / 1000);
    this.snd.sfx('into_head', { take, rate, vary: 0, vol: 0.8 + 0.08 * take, delay: wait });
    return wait + arrives;
  }

  /** The light reaches what she can take (1), and then many times as much. Every one of these marks is a note higher than the last lamp. */
  passMark(times: number): void {
    const { delay } = this.flare();
    if (this.overload === null) this.snd.sfx('enough', { vol: 0.9, delay });
    const overload = OVERLOADS.filter((from) => times >= from).length;
    if (overload > (this.overload ?? 0)) this.shimmer(overload, delay);
    this.overload = overload;
  }

  /** The next shimmer takes the place of the one before, or a thousand times too much would only be noise. */
  private shimmer(overload: number, delay: number): void {
    this.snd.hush('over', 0.1, delay / 1000);
    this.snd.sfx('over', { take: overload - 1, vary: 0.01, vol: 0.45 + 0.2 * overload, delay });
  }

  /** Whatever still hums or shimmers is gone within so many seconds. */
  swallow(seconds: number, wait: number): void {
    for (const light of ['into_head', 'over']) this.snd.hush(light, seconds, wait);
  }
}
