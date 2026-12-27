/** The lamps over the table, with a hand on the light of the room. */
import type { Mat } from '../../engine/gfx.ts';
import type { Lights } from '../../scenes/world.ts';

export class Dimmer implements Lights {
  /** 1 is what the lamps give, 0 is pitch dark. */
  level = 1;

  constructor(readonly lamps: Lights) {}

  get light(): number {
    return this.lamps.light * this.level;
  }

  update(dt: number): void {
    this.lamps.update(dt);
  }

  draw(view: Mat): void {
    this.lamps.draw(view);
  }
}
