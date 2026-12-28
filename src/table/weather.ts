/** What it is like outside. The window shows it, and one hears it under the music. */
import type { Run } from '../rules/model.ts';

export type Weather = 'clear' | 'rain' | 'snow';

/** The night on which she comes out of your wardrobe, dripping. (Nights count from 0.) */
const RAINY_NIGHT = 3;

export function weatherOf({ night, tonight }: Pick<Run, 'night' | 'tonight'>): Weather {
  if (tonight.includes('coldStart')) return 'snow';
  const isMoonOut = tonight.includes('fullMoon');
  return night === RAINY_NIGHT && !isMoonOut ? 'rain' : 'clear';
}
