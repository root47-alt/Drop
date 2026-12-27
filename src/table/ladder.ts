/** Lamps climb: every lamp that flares in one go plays the next higher note of the piece. Pure numbers, tested in tests/table/ladder.test.ts. */
import type { Piece } from './pieces.ts';

/** The lamp is recorded at nine heights: from A3 on, every fourth semitone (tools/audio/sfx_lamps.py). */
const LOWEST = 57;
const APART = 4;
export const TAKES = 9;
const OCTAVE = 12;
/**
 * The upper recordings are built of octaves only, so one octave higher they sound the same again.
 * That is why the ladder has no end: from here on it goes round, and the ear still hears it climb.
 */
const ENDLESS_FROM = LOWEST + APART * TAKES - 2 - OCTAVE;

export interface LampNote {
  /** Which recording. */
  take: number;
  /** How much faster it is played to hit the note. */
  rate: number;
  /** 0 to 1: grows with every lamp, first quickly and then more slowly. */
  strength: number;
}

/**
 * Most chains have three or four lamps, and nine are a feast (tools/run/robots.ts). So the crescendo must be felt early:
 * the fourth lamp has half of its strength, the ninth nearly all of it.
 */
const LEFT_TO_GROW = 0.78;

/** How the `nth` lamp of a chain sounds (from 0 on), if the chain begins `from` steps above the lowest note. */
export function lampNote({ scale }: Piece, nth: number, from = 0): LampNote {
  const height = foldedInto(midiOf(scale, nth + from));
  const take = Math.min(TAKES - 1, Math.round((height - LOWEST) / APART));
  return { take, rate: 2 ** ((height - LOWEST - take * APART) / OCTAVE), strength: 1 - LEFT_TO_GROW ** nth };
}

/** A flake of dust is recorded on this note (tools/audio/sfx_lumi.py). */
const FLAKE = 86;
/** The third step is a D in all pieces. From there the flakes climb, an octave above the lamps. */
const FIRST_FLAKE = 2;

/** How much faster a flake is played that lands in your purse as the `nth` one (from 0 on). */
export const flakeRate = ({ scale }: Piece, nth: number): number =>
  2 ** ((midiOf(scale, nth + FIRST_FLAKE) + OCTAVE - FLAKE) / OCTAVE);

function midiOf(scale: Piece['scale'], step: number): number {
  return scale[step % scale.length] + OCTAVE * Math.floor(step / scale.length);
}

function foldedInto(height: number): number {
  if (height < ENDLESS_FROM + OCTAVE) return height;
  return ENDLESS_FROM + ((height - ENDLESS_FROM) % OCTAVE);
}
