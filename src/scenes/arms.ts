import type { P2 } from '../art/brush.ts';
import type { Lumi } from '../art/lumi.ts';
import { ReachingArm, type HandShape, type Side } from '../art/reach.ts';
import { clamp, lerp, smooth } from '../engine/ease.ts';
import { apply, type Gfx, type Mat, type RGB } from '../engine/gfx.ts';
import { lie } from './slate.ts';

/** One hand that sweeps over the table. All places are on the table as it is seen from above. */
interface Sweep {
  side: Side;
  from: number;
  to: number;
  now: number;
}

/** `hand` is how far the hand is from the middle of her body, to the side of the arm. The other two are her elbow. */
interface Bend {
  hand: number;
  x: number;
  y: number;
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
/** How far away from her the hand is at both ends of the sweep, and how much farther in between. */
const SWEEP = { near: 226, farther: 128 };

/** Places of her body, in units of her drawing: x from the middle outwards. */
const MIDDLE = 566;
const SHOULDER = { x: 211, y: 622 };
/**
 * Where her elbow is while she wipes, for each place of the hand. It lies on the table at first. When the hand passes
 * below it, it goes up and out: one always sees a piece of the forearm.
 */
const WIPING_ELBOW: readonly Bend[] = [
  { hand: -80, x: 232, y: 734 },
  { hand: 140, x: 345, y: 610 },
  { hand: 370, x: 418, y: 572 },
  { hand: 600, x: 372, y: 664 },
];
/** The same while she writes, for each place of her fingertip. */
const WRITING_ELBOW: readonly Bend[] = [
  { hand: -350, x: 96, y: 762 },
  { hand: -50, x: 330, y: 752 },
  { hand: 110, x: 455, y: 748 },
  { hand: 225, x: 560, y: 744 },
];
const TABLE = 752;
const HOLDING_ELBOW = { x: 262, y: 752 };

/** What lies on the table is a little nearer than she is, so her hand is larger there. */
const NEARER = 1.06;
const SHADOW: P2 = [10, 14];

/** What her open hand reaches for. */
export type Goal = 'your head' | 'the lamp';
/** You sit below it: the hand gets larger and leaves the picture at the top. */
const OVER_YOUR_HEAD = { x: 706, y: -400, elbow: [612, 430], size: 2.6 } as const;

type Rub = (from: number, to: number, side: number) => void;

/** Everything her arms do over the table: she wipes it, writes on it, holds something there, or reaches out to you. */
export class Arms {
  private time = -1;
  private sweeps: Sweep[] = [];
  private alpha = 0;
  private readonly arm: ReachingArm | null;

  constructor(
    gfx: Gfx,
    private readonly lumi: Lumi,
  ) {
    const { reach: file } = lumi.rig;
    const { reach: tex } = lumi.tex;
    this.arm = file && tex ? new ReachingArm(gfx, file, tex) : null;
  }

  // ------------------------------------------------------------------ wiping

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

  private get progress(): number {
    return smooth(START, END, this.busy ? this.time : OVER);
  }

  /** `cam` is the camera for her, `table` the one for the table. */
  drawWiping(cam: Mat, table: Mat, tint: RGB): void {
    if (this.alpha < 0.02) return;
    const depth = SWEEP.near + SWEEP.farther * Math.sin(Math.PI * this.progress ** 1.5);
    for (const { now, side } of this.sweeps) {
      const { unit, spot } = this.body(cam, side);
      const hand = apply(table, ...lie(now, depth));
      const [middle] = spot(0, 0);
      const elbow = between(WIPING_ELBOW, (side * (hand[0] - middle)) / unit);
      this.reach(cam, side, 'flat', hand, spot(...elbow), unit * NEARER, tint, this.alpha);
    }
  }

  // ------------------------------------------------------------------ writing

  /** How far she moves over while she writes here, in units of her drawing. */
  static follow(tipX: number): number {
    return smooth(960, 1330, tipX) * 80;
  }

  /** The tip of her finger is at `tip`. Her elbow stays out at the side, so that one sees the words and the whole arm. */
  drawWriting(cam: Mat, tip: P2, tint: RGB, alpha: number): void {
    const { unit, spot } = this.body(cam, 1);
    const [middle] = spot(0, 0);
    const elbow = between(WRITING_ELBOW, (tip[0] - middle) / unit);
    this.reach(cam, 1, 'write', tip, spot(...elbow), unit, tint, alpha);
  }

  // ------------------------------------------------------------------ holding on to something

  /**
   * Her right hand goes from the cards to a thing on that side and stays there: `on` from 0 to 1. The thing belongs to
   * the page, so the page shows the hand too, or it would lie behind it. Returns where: the matrix of its picture.
   */
  drawHolding(cam: Mat, thing: P2, on: number, tint: RGB): Mat | null {
    const { unit, spot, shoulder } = this.body(cam, 1);
    const [startX, startY] = spot(120, 716);
    const at: P2 = [lerp(startX, thing[0], on), lerp(startY, thing[1], on)];
    const elbow = spot(lerp(300, HOLDING_ELBOW.x, on), HOLDING_ELBOW.y);
    const size = { hand: unit * NEARER, elbow: unit * NEARER, shoulder: unit };
    const look = { tint, alpha: clamp(on * 4), onlySleeve: true };
    return this.arm?.draw({ hand: 'flat', side: 1, at, elbow, shoulder, size, ...look }) ?? null;
  }

  // ------------------------------------------------------------------ reaching out

  /** `up` from 0 to 1: from her side to the goal. `lamp` is where the lamp hangs. */
  drawReaching(cam: Mat, up: number, goal: Goal, lamp: readonly [number, number], tint: RGB): void {
    const { unit, spot, shoulder } = this.body(cam, -1);
    const toTheLamp = { x: lamp[0] + 10, y: lamp[1] - 40, elbow: spot(300, 560), size: 1 };
    const { x, y, elbow, size } = goal === 'the lamp' ? toTheLamp : OVER_YOUR_HEAD;
    const [startX, startY] = spot(120, 700);
    const [elbowX, elbowY] = spot(160, TABLE);
    const lifted = smooth(0, 0.8, up);
    this.arm?.draw({
      hand: 'open',
      side: -1,
      at: [lerp(startX, x, up), lerp(startY, y, up)],
      elbow: [lerp(elbowX, elbow[0], lifted), lerp(elbowY, elbow[1], lifted)],
      shoulder,
      size: { hand: unit * lerp(1, size, up), elbow: unit * lerp(1, size, 0.32 * up), shoulder: unit },
      tint,
      alpha: clamp(up * 12),
    });
  }

  // ------------------------------------------------------------------ for all of them

  private reach(
    cam: Mat,
    side: Side,
    hand: HandShape,
    at: P2,
    elbow: P2,
    size: number,
    tint: RGB,
    alpha: number,
  ): void {
    const { unit, shoulder } = this.body(cam, side);
    const sizes = { hand: size, elbow: size, shoulder: unit };
    this.arm?.draw({ hand, side, at, elbow, shoulder, size: sizes, tint, alpha, shadow: SHADOW });
  }

  /** How large she is on the stage, and where something of her is. `x` counts from her middle to that side. */
  private body(cam: Mat, side: Side): { unit: number; shoulder: P2; spot: (x: number, y: number) => P2 } {
    const [a, b] = this.lumi.matrix(cam);
    const spot = (x: number, y: number): P2 => this.lumi.at(cam, MIDDLE + side * x, y);
    return { unit: Math.hypot(a, b), shoulder: spot(SHOULDER.x, SHOULDER.y), spot };
  }
}

/** Where the elbow is for this place of the hand. */
function between(bends: readonly Bend[], hand: number): P2 {
  const next = bends.findIndex((bend) => bend.hand > hand);
  const to = bends.at(next)!;
  const from = next > 0 ? bends[next - 1] : to;
  const part = from === to ? 1 : smooth(from.hand, to.hand, hand);
  return [lerp(from.x, to.x, part), lerp(from.y, to.y, part)];
}
