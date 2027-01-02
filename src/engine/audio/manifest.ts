/** What lies in public/audio. tools/audio/manifest.py writes it down in manifest.json. */

/** A piece of music or an ambience: several layers that run side by side, like the tracks of a tape. */
export interface Track {
  /** Seconds before the first beat, and how long one round is. */
  pre: number;
  len: number;
  /** Seconds into the track: after the first time only the part from here on repeats. */
  from?: number;
  /** Layer → its file. */
  stems: Record<string, string>;
  /** Where a layer stands, from -1 (left) to 1 (right). */
  pan?: Record<string, number>;
  /** Seconds into the track at which it can also begin. */
  doors?: number[];
  /** The light set for phones mixes several layers into one file: file name → the layers in it. */
  groups?: Record<string, string[]>;
}

export interface Manifest {
  /** Effect → its variations. */
  sfx: Record<string, string[]>;
  music: Record<string, Track>;
  amb: Record<string, Track>;
  /** Mood → syllables she hums. */
  hum: Record<string, string[]>;
  /** Small files glued together: name → [file, start, bytes]. */
  pack?: Record<string, [file: string, start: number, bytes: number]>;
}

/** Music and ambience are both tracks, and one of each can play. */
export type Slot = 'music' | 'amb';

export const filesOf = (track: Track | undefined): string[] => Object.values(track?.stems ?? {});
