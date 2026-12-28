/** Her snore, as in a comic: one z after the other leaves her hair and floats up to the lamps. Never near her face. */
import { INK, stroke, type P3 } from '../art/brush.ts';
import { lerp, smooth } from '../engine/ease.ts';
import { mul, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import { CREAM } from '../ui/scrawl.ts';

/** Measured in pixels of the painting of her (sleeper.ts). */
const WAY = { from: [1156, 236], to: [1296, 6], sway: 13, sizes: [0.42, 1.05] } as const;
const SECONDS_IN_THE_AIR = 3.6;
const NEXT_LETTER = 1.3;
/** She is quiet for so many seconds after she has moved or said something. */
const QUIET_SECONDS = 1.5;

export class Snore {
  /** The z's that are in the air: how old they are, in seconds. */
  private ages: number[] = [];
  private nextLetter = QUIET_SECONDS;

  constructor(
    private readonly gfx: Gfx,
    private readonly letter: Tex,
  ) {}

  /** The next night begins with clean air. */
  clear(): void {
    this.ages = [];
  }

  pause(): void {
    this.nextLetter = QUIET_SECONDS;
  }

  update(dt: number): void {
    this.ages = this.ages.map((age) => age + dt).filter((age) => age < SECONDS_IN_THE_AIR);
    this.nextLetter -= dt;
    if (this.nextLetter > 0) return;
    this.ages.push(0);
    this.nextLetter = NEXT_LETTER;
  }

  draw(painting: Mat, tint: RGB): void {
    for (const age of this.ages) this.drawLetter(painting, tint, age / SECONDS_IN_THE_AIR);
  }

  /** `way`: 0 in her hair, 1 up at the lamps. */
  private drawLetter(painting: Mat, tint: RGB, way: number): void {
    const { from, to, sway, sizes } = WAY;
    const { w, h } = this.letter;
    const x = lerp(from[0], to[0], way) + sway * Math.sin(way * 9);
    const y = lerp(from[1], to[1], way);
    const size = lerp(sizes[0], sizes[1], way);
    const turn = 0.2 * Math.sin(way * 5 + 0.6);
    const alpha = smooth(0, 0.14, way) * (1 - smooth(0.7, 1, way));
    const at = mul(painting, place(x, y, turn, size, size, w / 2, h / 2));
    this.gfx.sprite(this.letter, at, { tint, alpha });
  }
}

/** A z in three strokes of the brush, light with an edge of ink. */
export function paintLetter(gfx: Gfx): Tex {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const corners = [
    [30, 36],
    [96, 28],
    [34, 98],
    [102, 92],
  ] as const;
  const paint = (width: number, colour: string): void => {
    corners.slice(1).forEach(([x, y], i) => {
      const [fromX, fromY] = corners[i];
      const line: P3[] = [0, 0.25, 0.5, 0.75, 1].map((k) => [lerp(fromX, x, k), lerp(fromY, y, k), width]);
      stroke(ctx, line, colour, 0.25, i + 3);
    });
  };
  paint(30, INK);
  paint(15, CREAM);
  return gfx.tex(canvas, true);
}
