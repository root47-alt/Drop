import type { P2 } from '../art/brush.ts';
import type { Lumi } from '../art/lumi.ts';
import { ReachingArm, type ArmLight, type Side } from '../art/reach.ts';
import { clamp, lerp, smooth } from '../engine/ease.ts';
import { apply, type Gfx, type Mat } from '../engine/gfx.ts';
import { tableToStage } from './tabletop.ts';

/** When she begins to wipe, when she is done and when it is forgotten, in seconds. */
const START = 0.16;
const END = 1.25;
const OVER = 1.5;

/**
 * Her right hand sweeps over the table from left to right, seen from above. `near` is how far away from her it is at both
 * ends of the way, and in between it is `farther`.
 */
const SWEEP = { from: 640, to: 1340, near: 206, farther: 34 } as const;

/** Places of her body, in units of her drawing: x from the middle outwards. */
const MIDDLE = 566;
const SHOULDER = { x: 211, y: 622 };
/**
 * Her bones: from the place she touches to the elbow, when that is the tip of her finger or the middle of her flat hand,
 * and the longest way from the elbow to the shoulder.
 */
const TO_THE_ELBOW = { write: 456, flat: 360 };
const UPPER_ARM = 316;
/** Where an elbow lies on the table. */
const TABLE = 752;
/** If her arm is too short for the end of a line, she moves over: from here to there, so far. */
const LEAN = { from: 40, to: 320, far: 130 };
const HOLDING_ELBOW = { x: 262, y: TABLE };
/** Next to the hand at her cards this one must not look like a giant's, and a smaller hand leaves more of her forearm to see. */
const HOLDING_HAND = 0.93;

/** What lies on the table is a little nearer than she is, so her hand is larger there. */
const NEARER = 1.06;
const SHADOW: P2 = [10, 14];

/** You sit below it when she reaches for your head: her open hand gets larger and leaves the picture at the top. */
const OVER_YOUR_HEAD = { x: 706, y: -400, elbow: [612, 430], size: 2.6 } as const;

type Rub = (from: number, to: number) => void;

/** Everything her arms do over the table: she wipes it, writes on it, holds something there, or reaches out to you. */
export class Arms {
  private time = -1;
  /** Where the hand that wipes is on its way. */
  private hand: number = SWEEP.from;
  private readonly arm: ReachingArm;

  constructor(
    gfx: Gfx,
    private readonly lumi: Lumi,
  ) {
    this.arm = new ReachingArm(gfx, lumi.rig.reach, lumi.tex.reach);
  }

  // ------------------------------------------------------------------ wiping

  get busy(): boolean {
    return this.time >= 0;
  }

  wipe(): void {
    this.time = 0;
    this.hand = SWEEP.from;
  }

  stop(): void {
    this.time = -1;
  }

  /** Where she looks while she wipes: -1 left to 1 right. */
  get eye(): number | null {
    const isSweeping = this.busy && this.time < 1.3;
    return isSweeping ? clamp((this.hand - 960) / 620, -1, 1) : null;
  }

  /** `rub` hears where her hand has been since the last picture, `done` when it is over. */
  update(dt: number, rub: Rub, done: () => void): void {
    if (!this.busy) return;
    this.time += dt;
    const x = lerp(SWEEP.from, SWEEP.to, this.progress);
    if (x !== this.hand) rub(this.hand, x);
    this.hand = x;
    if (this.time > OVER) {
      this.time = -1;
      done();
    }
  }

  private get isThere(): boolean {
    return this.busy && this.time < END;
  }

  private get progress(): number {
    return smooth(START, END, this.busy ? this.time : OVER);
  }

  /** `cam` is the camera for her, `table` the one for the table. */
  drawWiping(cam: Mat, table: Mat, light: ArmLight): void {
    if (!this.isThere) return;
    const depth = SWEEP.near + SWEEP.farther * Math.sin(Math.PI * this.progress ** 1.5);
    this.lay(cam, 'flat', apply(table, ...tableToStage(this.hand, depth)), NEARER, light);
  }

  // ------------------------------------------------------------------ writing

  /** The tip of her finger is at `tip`. */
  drawWriting(cam: Mat, tip: P2, light: ArmLight): void {
    this.lay(cam, 'write', tip, 1, light);
  }

  // ------------------------------------------------------------------ holding on to something

  /**
   * Her right hand goes from the cards to a thing on that side and stays there: `on` from 0 to 1. Her upper arm comes out
   * from behind the cards, so it is drawn before them and the forearm after them. The thing belongs to the page, so the
   * page shows the hand, or it would lie behind it. Returns where: the matrix of its picture.
   */
  drawHolding(cam: Mat, thing: P2, on: number, light: ArmLight, part: 'upper' | 'fore'): Mat | null {
    const { unit, spot, shoulder } = this.body(cam, 1);
    const [startX, startY] = spot(120, 716);
    const at: P2 = [lerp(startX, thing[0], on), lerp(startY, thing[1], on)];
    const elbow = spot(lerp(300, HOLDING_ELBOW.x, on), HOLDING_ELBOW.y);
    const size = { hand: unit * HOLDING_HAND, elbow: unit * NEARER, shoulder: unit };
    const look = { light, parts: [part] };
    return this.arm.draw({ hand: 'flat', side: 1, at, elbow, shoulder, size, ...look });
  }

  // ------------------------------------------------------------------ reaching out

  /** `up` from 0 to 1: from her side to your head. */
  drawReaching(cam: Mat, up: number, light: ArmLight): void {
    const { unit, spot, shoulder } = this.body(cam, -1);
    const { x, y, elbow, size } = OVER_YOUR_HEAD;
    const [startX, startY] = spot(120, 700);
    const [elbowX, elbowY] = spot(160, TABLE);
    const lifted = smooth(0, 0.8, up);
    this.arm.draw({
      hand: 'open',
      side: -1,
      at: [lerp(startX, x, up), lerp(startY, y, up)],
      elbow: [lerp(elbowX, elbow[0], lifted), lerp(elbowY, elbow[1], lifted)],
      shoulder,
      size: { hand: unit * lerp(1, size, up), elbow: unit * lerp(1, size, 0.32 * up), shoulder: unit },
      light,
    });
  }

  // ------------------------------------------------------------------ for all of them

  /**
   * How far she moves over to the right, in units of her drawing, while her finger writes at `pen` or her hand wipes.
   * Both of them are places on the stage.
   */
  lean(pen: number | null): number {
    const hand = this.isThere ? this.hand : pen;
    return hand === null ? 0 : LEAN.far * smooth(960 + LEAN.from, 960 + LEAN.to, hand);
  }

  /** Her right forearm lies on the table, beside the hand. If her upper arm does not reach that far, the elbow comes closer. */
  private lay(cam: Mat, hand: 'write' | 'flat', at: P2, nearness: number, light: ArmLight): void {
    const { unit, spot, shoulder } = this.body(cam, 1);
    const [, y] = spot(0, TABLE);
    const beside = at[0] - shoulder[0] + TO_THE_ELBOW[hand] * unit;
    const farthest = Math.sqrt((UPPER_ARM * unit) ** 2 - (y - shoulder[1]) ** 2);
    const elbow: P2 = [shoulder[0] + Math.min(beside, farthest), y];
    const size = { hand: unit * nearness, elbow: unit * nearness, shoulder: unit };
    this.arm.draw({ hand, side: 1, at, elbow, shoulder, size, light, shadow: SHADOW });
  }

  /** How large she is on the stage, and where something of her is. `x` counts from her middle to that side. */
  private body(cam: Mat, side: Side): { unit: number; shoulder: P2; spot: (x: number, y: number) => P2 } {
    const [a, b] = this.lumi.matrix(cam);
    const spot = (x: number, y: number): P2 => this.lumi.at(cam, MIDDLE + side * x, y);
    return { unit: Math.hypot(a, b), shoulder: spot(SHOULDER.x, SHOULDER.y), spot };
  }
}
