/**
 * The mouths that somebody goes through with the lipstick in their hand: first those of their own, then the ready-made
 * ones. What they have drawn is one of them as well, so nothing is lost by looking at the others.
 */
import type { Drawn } from '../../art/drawnmouth.ts';
import { READY_MADE } from '../../art/readymouths.ts';

/** So long a line comes out of a new lipstick, in units of her drawing. */
export const FULL_LIPSTICK = 420;

/** How thick a line is where it begins and ends, and while the hand is slow or quick. A dab is a line without a way. */
const WIDTH = { begins: 3, ends: 1.6, slow: 4.6, quick: 2.6, dab: 4 };
/** A quick hand comes so far from one point to the next. */
const QUICK = 14;
/** Points closer together than this would only make a line restless. */
const CLOSEST = 2.2;

interface Try {
  readonly mouth: Drawn;
  lipstick: number;
}

const bareFace = (): Try => ({ mouth: [], lipstick: FULL_LIPSTICK });
/** Half of the lipstick is gone already. */
const readyMade = (mouth: Drawn): Try => ({ mouth: copyOf(mouth), lipstick: FULL_LIPSTICK / 2 });
const copyOf = (mouth: Drawn): Drawn => mouth.map((line) => line.map(([x, y, width]) => [x, y, width]));

export class Tries {
  private readonly all: Try[] = [bareFace(), ...READY_MADE.map(readyMade)];
  /** So many of them, from the first one on, are the player's own. */
  private own = 1;
  private at = 0;
  /** The line that is just being drawn. */
  private line: Drawn[number] | null = null;

  get mouth(): Drawn {
    return this.now.mouth;
  }

  get hasMouth(): boolean {
    return this.mouth.length > 0;
  }

  /** 1 is a new lipstick, 0 an empty one. */
  get lipstick(): number {
    return Math.max(0, this.now.lipstick / FULL_LIPSTICK);
  }

  get isDrawing(): boolean {
    return this.line !== null;
  }

  private get now(): Try {
    return this.all[this.at];
  }

  // ------------------------------------------------------------------ choosing
  /** On to the next mouth or back to the last one, round and round. A bare face is none. */
  turn(by: 1 | -1): void {
    this.line = null;
    do this.at = (this.at + by + this.all.length) % this.all.length;
    while (!this.hasMouth);
  }

  /** Her face is bare again, and the lipstick is a new one. A ready-made mouth stays among the others. */
  wipe(): void {
    this.line = null;
    if (this.isOwn) this.all[this.at] = bareFace();
    else this.takeUp(bareFace());
  }

  // ------------------------------------------------------------------ drawing
  /** The lipstick touches her. Whoever paints on a ready-made mouth paints on a copy of it. */
  touch(x: number, y: number): void {
    if (!this.isOwn) this.takeUp({ mouth: copyOf(this.mouth), lipstick: this.now.lipstick });
    this.line = [[x, y, WIDTH.begins]];
    this.mouth.push(this.line);
  }

  /** Is there a new point? If not, the hand has hardly moved, or the lipstick is empty. */
  drag(x: number, y: number): boolean {
    if (!this.line || !this.lipstick) return false;
    const [lastX, lastY] = this.line.at(-1)!;
    const way = Math.hypot(x - lastX, y - lastY);
    if (way < CLOSEST) return false;
    const speed = Math.min(1, way / QUICK);
    this.line.push([x, y, WIDTH.slow + (WIDTH.quick - WIDTH.slow) * speed]);
    this.now.lipstick -= way;
    return true;
  }

  lift(): void {
    if (!this.line) return;
    const last = this.line.at(-1)!;
    if (this.line.length > 1) last[2] = WIDTH.ends;
    else this.line.push([last[0] + 1.5, last[1] + 0.5, WIDTH.dab]);
    this.line = null;
  }

  private get isOwn(): boolean {
    return this.at < this.own;
  }

  /** One more mouth of their own. As long as nothing has been drawn, the bare face at the beginning is the place for it. */
  private takeUp(mouth: Try): void {
    const isBareAtFirst = !this.all[0].mouth.length;
    this.at = isBareAtFirst ? 0 : this.own;
    this.all.splice(this.at, isBareAtFirst ? 1 : 0, mouth);
    if (!isBareAtFirst) this.own += 1;
  }
}
