/** What her eyes can look like: the moods, and what changes from one moment to the next. */
import type { Eyes } from '../../content/types.ts';
import type { P3 } from '../places.ts';

/** `away` is not a drawing of its own: she turns her eyes. */
export type EyeName = Exclude<Eyes, 'away'> | 'laugh' | 'half' | 'fluster' | 'soft';

export interface FaceLook {
  eyes: EyeName;
  /** 0 open, 1 shut. */
  blink: number;
  /** Where she looks, -1 to 1: across and down. */
  gx: number;
  gy: number;
  /** So many times as large as usual her iris is: 1.25 when something has caught her eye. */
  pupil: number;
  /** 0 to 1: ink hatching on the cheeks. */
  blush: number;
  /** 0 to 1: in the dark only the eyes shine. */
  glow: number;
  /** Changes a few times a second so that the lines breathe. */
  seed: number;
  /** 0 to 1: with both eyes closed, one of them looks anyway. */
  peek?: number;
  /** 0 to 1: she is dizzy with light, the rings in her eyes have become a spiral. */
  swirl?: number;
  /** How far that spiral has turned, in radians. */
  spin?: number;
}

/** What the paintings of her eyes do not say. */
interface Mood {
  /** Its name in faceink.ts. */
  painting: string;
  /** The brow of her right eye, measured from the middle of the eye. x grows toward the nose. */
  brow: readonly P3[];
  /** So many times as large as in the painting the iris is. */
  iris?: number;
  /** Two white sparkles lie on the iris. */
  sparkles?: true;
}

// prettier-ignore
export const MOODS: Record<EyeName, Mood> = {
  calm: { painting: 'calm', brow: [[-28, -50, 0.5], [-8, -53, 3.2], [14, -49, 2.6], [36, -40, 0.4]] },
  happy: { painting: 'wide', brow: [[-38, -62, 0.6], [-16, -75, 3], [9, -75, 2.4], [32, -64, 0.4]], iris: 1.1, sparkles: true },
  wide: { painting: 'wide', brow: [[-34, -66, 0.6], [-14, -74, 3], [10, -73, 2.4], [32, -63, 0.4]], iris: 0.86 },
  sly: { painting: 'sly', brow: [[-38, -50, 0.6], [-14, -52, 3.6], [12, -43, 3], [36, -29, 0.4]] },
  half: { painting: 'half', brow: [[-36, -45, 0.6], [-14, -52, 3], [10, -51, 2.4], [32, -44, 0.4]] },
  /** Calm, when no painted mouth smiles below it: with the lids of `calm` she would look angry in the most tender scenes. */
  soft: { painting: 'half', brow: [[-37, -43, 0.6], [-15, -52, 3], [9, -54, 2.4], [31, -49, 0.4]] },
  sad: { painting: 'sad', brow: [[-40, -40, 0.6], [-18, -51, 3], [8, -62, 3], [28, -70, 0.4]], sparkles: true },
  closed: { painting: 'closed', brow: [[-34, -44, 0.6], [-14, -51, 3], [10, -49, 2.4], [32, -39, 0.4]] },
  laugh: { painting: 'laugh', brow: [[-36, -56, 0.6], [-14, -65, 3], [10, -63, 2.4], [32, -51, 0.4]] },
  cross: { painting: 'cross', brow: [[-42, -50, 0.8], [-18, -46, 4.2], [12, -34, 4], [36, -18, 0.6]] },
  fluster: { painting: 'cross', brow: [[-42, -50, 0.6], [-20, -61, 3], [8, -70, 3], [30, -76, 0.4]], iris: 0.86 },
};
