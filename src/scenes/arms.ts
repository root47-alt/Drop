import { OPEN_HAND, sleeveEnd } from '../art/bighands.ts';
import type { CardArt } from '../art/cards.ts';
import type { Lumi } from '../art/lumi.ts';
import { clamp, lerp, smooth } from '../engine/ease.ts';
import { apply, place, type Gfx, type Mat, type RGB } from '../engine/gfx.ts';
import { Sleeve, type Side } from './sleeve.ts';
import { lie } from './slate.ts';

/** One hand that sweeps over the table. All places are on the table as it is seen from above. */
interface Sweep {
  side: Side;
  from: number;
  to: number;
  now: number;
}

/** When the sweep begins, ends and is forgotten, in seconds. */
const START = 0.16;
const END = 1.25;
const OVER = 1.5;
/** An arm comes and goes so fast that nobody sees through it. */
const FADE = 0.06;

const ONE_ARM: readonly Sweep[] = [{ side: 1, from: 640, to: 1660, now: 640 }];
const BOTH_ARMS: readonly Sweep[] = [
  { side: 1, from: 1000, to: 1680, now: 1000 },
  { side: -1, from: 920, to: 240, now: 920 },
];

/** How large the hand is, and how far away from her the sweep goes in the middle. */
const SIZE = 0.36;
const REACH = { near: 226, far: 76 };

type Rub = (from: number, to: number, side: number) => void;

/** She wipes the table with one arm or with both. The paintings are only hands; their sleeves are drawn by `Sleeve`. */
export class Arms {
  readonly sleeve: Sleeve;
  private time = -1;
  private sweeps: Sweep[] = [];
  private alpha = 0;

  private readonly gfx: Gfx;
  private readonly art: CardArt;
  private readonly lumi: Lumi;

  constructor(gfx: Gfx, art: CardArt, lumi: Lumi) {
    this.gfx = gfx;
    this.art = art;
    this.lumi = lumi;
    this.sleeve = new Sleeve(gfx, lumi);
  }

  get busy(): boolean {
    return this.time >= 0;
  }

  /** With one arm from left to right, or with both from the middle to the sides. */
  wipe(both: boolean): void {
    this.time = 0;
    this.sweeps = (both ? BOTH_ARMS : ONE_ARM).map((sweep) => ({ ...sweep }));
  }

  stop(): void {
    this.time = -1;
    this.alpha = 0;
  }

  /** Where she looks while she wipes: -1 left to 1 right. With two hands she follows the right one. */
  get eye(): number | null {
    const isSweeping = this.busy && this.time < 1.3;
    return isSweeping ? clamp((this.sweeps[0].now - 960) / 620, -1, 1) : null;
  }

  /** `rub` hears where a hand has been since the last picture, `done` when it is over. */
  update(dt: number, rub: Rub, done: () => void): void {
    const isThere = this.busy && this.time < END;
    this.alpha = clamp(this.alpha + (isThere ? dt : -dt) / FADE);
    if (!this.busy) return;
    this.time += dt;
    for (const sweep of this.sweeps) {
      const x = lerp(sweep.from, sweep.to, this.progress);
      if (x !== sweep.now) rub(sweep.now, x, sweep.side);
      sweep.now = x;
    }
    if (this.time > OVER) {
      this.time = -1;
      done();
    }
  }

  /** `cam` is the camera for her, `table` the one for the table. */
  draw(cam: Mat, table: Mat, tint: RGB): void {
    if (this.alpha < 0.02) return;
    for (const sweep of this.sweeps) this.drawSweep(sweep, cam, table, tint);
  }

  private get progress(): number {
    return smooth(START, END, this.busy ? this.time : OVER);
  }

  private drawSweep({ now, side }: Sweep, cam: Mat, table: Mat, tint: RGB): void {
    const { palm } = this.art;
    if (!palm) return;
    const depth = REACH.near + REACH.far * Math.sin(Math.PI * this.progress);
    const [x, y] = apply(table, ...lie(now, depth));
    const [shoulderX] = this.sleeve.shoulder(cam, side);
    const inward = ((shoulderX - x) * side) / 700;
    const turn = side * clamp(0.12 + 0.95 * inward, -0.75, 1.15);

    // The thumb of a hand lies inside, so the picture is mirrored for the arm on the right.
    const at = (dx: number, dy: number): Mat =>
      place(x + dx, y + dy, turn, SIZE * -side, SIZE * 0.94, ...OPEN_HAND.middle);
    const rims = this.lumi.light.rims.map((rim) => ({ ...rim, k: rim.k * 0.7 }));
    const skin = tint.map((v) => v * 0.94) as RGB;
    this.gfx.sprite(palm, at(10, 14), { alpha: this.alpha * 0.32, tint: [0, 0, 0] });
    this.gfx.sprite(palm, at(0, 0), { alpha: this.alpha, tint: skin, rims });
    this.sleeve.draw(cam, side, sleeveEnd(at(0, 0), OPEN_HAND), this.alpha, tint);
  }
}
