/** One climb: the lamps of a card, or those of the switch and after them the light in her head. Every step is a note higher than the one before. */
import { clamp } from '../engine/ease.ts';
import { lampNote } from './ladder.ts';
import type { Piece } from './pieces.ts';

/** Lamps that follow each other more quickly than this (in milliseconds) ring into each other, and then every single one has to be quieter. */
const RINGS = 130;

export interface Flare {
  take: number;
  rate: number;
  vol: number;
  /** 0 to 1: how far this climb has come. */
  strength: number;
}

export class Climb {
  private steps = 0;
  private lowest = 0;
  private last = -Infinity;

  /** A new climb. Its first lamp stands on this step of the ladder. */
  begin(lowest: number): void {
    this.steps = 0;
    this.lowest = lowest;
  }

  /** The next lamp. It is heard `at` this moment. */
  next(piece: Piece, at: number): Flare {
    const { take, rate, strength } = lampNote(piece, this.steps, this.lowest);
    const alone = Math.sqrt(clamp((at - this.last) / RINGS));
    this.steps++;
    this.last = at;
    return { take, rate, strength, vol: alone * (0.5 + 0.5 * strength) };
  }
}
