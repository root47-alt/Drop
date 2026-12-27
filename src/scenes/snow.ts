/** A cold night, seen from inside: snow falls behind the glass. It never comes into the room. */
import { mul, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import type { Scenery } from './world.ts';

const FLAKES = 60;
/** Half the width of the round picture that every flake is made of. */
const FLAKE_MIDDLE = 32;
const FLAKE_COLOUR: RGB = [0.86, 0.92, 1];
/** So far they fall in a second (pixels of the glass), and so big they are: the far ones and the near ones. */
const SPEED = { far: 38, near: 104 };
const SIZE = { far: 0.12, near: 0.32 };

export class Snow implements Scenery {
  private time = 0;

  constructor(
    private readonly gfx: Gfx,
    private readonly flake: Tex,
    private readonly pane: { w: number; h: number },
  ) {}

  update(dt: number): void {
    this.time += dt;
  }

  /** `glass` is the upper left corner of the pane. */
  draw(glass: Mat): void {
    for (let nth = 0; nth < FLAKES; nth++) this.drawFlake(glass, nth);
  }

  private drawFlake(glass: Mat, nth: number): void {
    const { w, h } = this.pane;
    const nearness = ((nth * 7) % 10) / 9;
    const between = ({ far, near }: { far: number; near: number }): number => far + (near - far) * nearness;
    const fallen = nth * 131.7 + this.time * between(SPEED);
    const column = nth * 97.3 + Math.floor(fallen / h) * 61.9;
    const drift = 18 * Math.sin(this.time * 0.9 + nth * 1.7);
    const size = between(SIZE);
    this.gfx.sprite(
      this.flake,
      mul(glass, place((column % w) + drift, fallen % h, 0, size, size, FLAKE_MIDDLE, FLAKE_MIDDLE)),
      { tint: FLAKE_COLOUR, alpha: 0.5 + 0.45 * nearness },
    );
  }
}
