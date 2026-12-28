/** What is heard at the end of the demo. The music of the title begins with the first lamp, and the others are in tune with it. */
import { FrameSounds } from '../frame/sounds.ts';

/** Her voice alone, until the whole string is lit. */
const ONLY_HER_VOICE = { bed: 0, keys: 0 };

export class LastSounds extends FrameSounds {
  /** The band has gone home, and she snores. */
  sheSleepsOn(): void {
    this.snd.music(null, undefined, 1.2);
    this.snd.ambience('asleep', undefined, 1); // goes on if it can be heard already
    this.snd.prepare('title');
  }

  /** Every lamp clicks a little lower than the one before. */
  lampGoesOut(nth: number): void {
    this.snd.sfx('bulb_off', { vol: 0.45, rate: 1 - 0.035 * nth, vary: 0 });
  }

  sheStopsSnoring(): void {
    this.snd.ambience(null, undefined, 0.15);
  }

  oneLamp(): void {
    this.snd.sfx('bulb_on', { vol: 0.9 });
    this.snd.music('title', ONLY_HER_VOICE, 0.6);
  }

  theBandComesIn(): void {
    for (const layer of Object.keys(ONLY_HER_VOICE)) this.snd.layer(layer, 1);
  }

  /** Mommy speaks. */
  sheSpeaks(): void {
    this.snd.hum('coo', { vol: 0.6 });
  }

  /** One word in her own hand. */
  writes(): void {
    this.snd.sfx('pencil', { vol: 0.3, vary: 0.15 });
  }

  /** The page itself stays open behind the one of the store. */
  opensTheStore(): void {
    this.snd.sfx('ui_ok');
  }
}
