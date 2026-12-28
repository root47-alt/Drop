/** She is so dizzy that small lamps circle over her head, also after she has fallen asleep. Half of the way they are behind her. */
import { clamp, damp } from '../engine/ease.ts';
import { place, type Gfx, type RGB } from '../engine/gfx.ts';
import type { CardArt } from '../art/cards.ts';
import type { LampPicture } from './lampart.ts';
import type { Place } from './ways.ts';

const COUNT = 5;
/** One round takes this many seconds. */
const SECONDS_PER_ROUND = 2.6;
const PATH = { width: 262, height: 40, tilt: -0.05 } as const;
const SIZE = 0.3;
/** When her head goes down, they come after it: half of the way in so many seconds. */
const LATE = 0.12;

export class CirclingLights {
  /** 0 none, 1 all of them. */
  amount = 0;
  private amountNow = 0;
  private time = 0;
  /** The middle of their circle. */
  private x = 0;
  private y = 0;

  constructor(
    private readonly gfx: Gfx,
    private readonly art: CardArt,
    private readonly lamps: readonly LampPicture[],
    /** The top of her head on the stage. */
    private readonly crown: () => Place,
  ) {}

  update(dt: number): void {
    this.time += dt;
    const [x, y] = this.crown();
    const late = this.amountNow < 0.02 ? 0 : LATE; // Before the first one appears nobody sees them jump.
    this.x = damp(this.x, x, late, dt);
    this.y = damp(this.y, y, late, dt);
    this.amountNow = damp(this.amountNow, this.amount, 0.25, dt);
  }

  draw(side: 'behind' | 'in front'): void {
    const { x, y } = this;
    for (let i = 0; i < COUNT; i++) {
      const shown = clamp(this.amountNow * COUNT - i);
      if (shown < 0.02) continue;
      const angle = (this.time / SECONDS_PER_ROUND + i / COUNT) * Math.PI * 2;
      const isInFront = Math.sin(angle) > 0;
      if (isInFront !== (side === 'in front')) continue;
      const across = Math.cos(angle) * PATH.width;
      this.lamp(
        this.lamps[i % this.lamps.length],
        x + across,
        y + Math.sin(angle) * PATH.height + across * PATH.tilt,
        shown * (0.86 + 0.14 * Math.sin(angle)),
        angle,
      );
    }
  }

  private lamp(lamp: LampPicture, x: number, y: number, size: number, angle: number): void {
    const { gfx } = this;
    const { glow } = this.art;
    const scale = (SIZE * size * lamp.w) / lamp.tex.w;
    const colour: RGB = lamp.light;
    const halo = (150 * size) / glow.w;
    gfx.sprite(glow, place(x, y, 0, halo, halo, glow.w / 2, glow.h / 2), {
      tint: colour,
      alpha: 0.75 * size,
      blend: 'add',
    });
    const turn = 0.5 * Math.cos(angle * 1.5);
    gfx.sprite(lamp.tex, place(x, y, turn, scale, scale, lamp.tex.w / 2, lamp.tex.h * 0.55), { alpha: size });
  }
}
