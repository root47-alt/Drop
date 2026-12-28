/** The candle on your table: it burns down while there is a flame, and smokes for a moment when somebody blows it out. */
import { CANDLE, paintCandle } from '../art/candle.ts';
import type { P2 } from '../art/brush.ts';
import type { CardArt } from '../art/cards.ts';
import { clamp, lerp } from '../engine/ease.ts';
import { apply, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';

/** Where it stands on the stage, to the left of her, and how large its picture is there. */
const SPOT: P2 = [490, 842];
const SIZE = 0.62;
/** It takes so many seconds to burn away, but never burns down any farther than `most`. */
const BURNING = { seconds: 190, most: 0.72 } as const;
/** The picture of the wax is only painted again after such a part of it is gone. */
const STEPS = 40;
/** So long there is smoke, in seconds. */
const SMOKE = 2.6;
const PUFFS = 14;
/** The sides of the small round pictures that the light is made of, halved. */
const HALF_GLOW = 128;
const HALF_DOT = 32;

/** The wax as it is now. */
interface Wax {
  step: number;
  tex: Tex;
  wick: P2;
}

export class Candle {
  private flame = 0;
  private burned = 0;
  private smoke = 0;
  private time = 0;
  private wax: Wax | null = null;

  constructor(
    private readonly gfx: Gfx,
    private readonly art: CardArt,
  ) {}

  /** `flame` is how much of a flame there is, from 0 to 1. */
  update(dt: number, flame: number): void {
    this.time += dt;
    if (flame > 0.5) this.burned = Math.min(BURNING.most, this.burned + dt / BURNING.seconds);
    this.smoke = flame <= 0.5 && this.flame > 0.5 ? SMOKE : Math.max(0, this.smoke - dt);
    this.flame = flame;
  }

  /** The next one is a new one. */
  takeAway(): void {
    this.burned = this.smoke = 0;
  }

  /** `presence` from 0 to 1: it is just being put down or taken away. `light` is the colour of the light on the table. */
  draw(camera: Mat, light: RGB, presence: number): void {
    const { gfx, flame } = this;
    const visible = Math.max(presence, flame);
    if (visible < 0.02) return;
    const { tex, wick } = this.picture();
    const [x, y] = apply(camera, ...SPOT);
    const foot = y + 40;
    const tip: P2 = [x + (wick[0] - CANDLE.x) * SIZE + 1, foot + (wick[1] - CANDLE.y) * SIZE - 16];
    const flicker = 1 + 0.06 * Math.sin(this.time * 11) + 0.05 * Math.sin(this.time * 17);
    if (flame > 0.02) this.drawGlow([x, y - 96], tip, flicker);
    gfx.sprite(tex, place(x, foot, 0.03, SIZE, SIZE, CANDLE.x, CANDLE.y), {
      alpha: visible,
      tint: mix(light, [1, 0.93, 0.86], flame),
    });
    if (flame > 0.02) this.drawFlame(tip, flicker);
    if (this.smoke > 0 && flame < 0.6) this.drawSmoke(tip);
  }

  private picture(): Wax {
    const step = Math.round(this.burned * STEPS);
    if (this.wax?.step === step) return this.wax;
    if (this.wax) this.gfx.free(this.wax.tex);
    const { canvas, wick } = paintCandle(step / STEPS);
    this.wax = { step, tex: this.gfx.tex(canvas), wick };
    return this.wax;
  }

  /** The light around it: a wide one on the wall behind it, and a small one. */
  private drawGlow([x, y]: P2, [tipX, tipY]: P2, flicker: number): void {
    const { gfx, art, flame } = this;
    const wide = (760 * flicker) / (2 * HALF_GLOW);
    const small = 1.1 * flicker;
    gfx.sprite(art.glow, place(x, y, 0, wide, wide, HALF_GLOW, HALF_GLOW), {
      tint: [1, 0.55, 0.2],
      alpha: 0.42 * flame,
      blend: 'add',
    });
    gfx.sprite(art.glow, place(tipX, tipY, 0, small, small, HALF_GLOW, HALF_GLOW), {
      tint: [1, 0.5, 0.16],
      alpha: 0.5 * flame,
      blend: 'add',
    });
  }

  private drawFlame([x, y]: P2, flicker: number): void {
    const { gfx, art, flame, time } = this;
    const lean = Math.sin(time * 5) * 0.05;
    const outer = place(x + Math.sin(time * 7) * 2, y - 8, lean, 0.52, 1.15 * flicker, HALF_DOT, HALF_DOT);
    const inner = place(x, y + 4, 0, 0.27, 0.6 * flicker, HALF_DOT, HALF_DOT);
    gfx.sprite(art.dot, outer, { tint: [1, 0.72, 0.26], alpha: flame, blend: 'add' });
    gfx.sprite(art.dot, inner, { tint: [1, 1, 0.9], alpha: flame, blend: 'add' });
  }

  private drawSmoke([x, y]: P2): void {
    const { gfx, art, smoke, time } = this;
    const height = 150 * clamp((SMOKE - smoke) * 1.4);
    const thickness = 0.34 * clamp(smoke / 1.6);
    for (let puff = 0; puff < PUFFS; puff++) {
      const up = puff / PUFFS;
      const aside = Math.sin(up * 5 + time * 2.4) * 16 * up;
      const spot = place(x + aside, y + 10 - height * up, 0, 0.16 + 0.3 * up, 0.3, HALF_DOT, HALF_DOT);
      gfx.sprite(art.dot, spot, { tint: [0.8, 0.78, 0.92], alpha: thickness * (1 - up) });
    }
  }
}

const mix = (from: RGB, to: RGB, part: number): RGB => [
  lerp(from[0], to[0], part),
  lerp(from[1], to[1], part),
  lerp(from[2], to[2], part),
];
