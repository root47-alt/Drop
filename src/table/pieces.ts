/** The three pieces of the table, the nights they belong to, and the notes the lamps play in them. */

export interface Piece {
  /** Name of the track in public/audio/manifest.json. */
  track: string;
  /** Five notes to the octave, from below, as midi numbers. Of all such scales it rubs least against the chords of the piece. */
  scale: readonly [number, number, number, number, number];
}

/** A late kitchen. D minor: A C D F G. */
const LATE: Piece = { track: 'late', scale: [57, 60, 62, 65, 67] };
/** A moth and a lamp. A minor: A C D E G. */
const WALTZ: Piece = { track: 'waltz', scale: [57, 60, 62, 64, 67] };
/** Too much light. E minor: A B D E G. */
const GLARE: Piece = { track: 'glare', scale: [57, 59, 62, 64, 67] };

const WEEK: readonly Piece[] = [LATE, LATE, WALTZ, WALTZ, WALTZ, GLARE, GLARE];
/** Whoever stays up after the seventh night hears another piece every night. */
const AFTER_THE_WEEK: readonly Piece[] = [WALTZ, LATE, GLARE];

/** `night` counts from 0, like the rules do. */
export function pieceFor(night: number): Piece {
  return WEEK[night] ?? AFTER_THE_WEEK[(night - WEEK.length) % AFTER_THE_WEEK.length];
}

/**
 * A piece can begin at several places (`doors` in the manifest). Every night it comes in through the next one,
 * so that nobody always hears the same first minute.
 */
export function doorFor(night: number): number {
  const earlierNights = Array.from({ length: night }, (_, earlier) => pieceFor(earlier));
  return earlierNights.filter((piece) => piece === pieceFor(night)).length;
}
