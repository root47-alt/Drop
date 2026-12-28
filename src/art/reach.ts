/**
 * One jointed arm for everything she does over the table: writing, wiping, patting your head, holding the switch.
 * A painted hand with its lace cuff and the two halves of a sleeve are bent to fit between her shoulder, her elbow
 * and the place she touches. So an arm always runs through, from the finger to the dress.
 *
 * All pictures show the arm on the left side of the stage, its fingers down. The other arm is the mirror image.
 */
import { clamp, lerp } from '../engine/ease.ts';
import { Mesh, apply, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import type { P2 } from './brush.ts';

/** Which of her arms, as the player sees it: 1 right, -1 left. */
export type Side = 1 | -1;

/** `write` points with one finger, `flat` is the back of an open hand, `open` its palm. */
export type HandShape = 'write' | 'flat' | 'open';

/** What an arm is put together from. */
export type ArmPart = 'upper' | 'fore' | 'hand';

/** Sizes and places are in units of the master drawing, counted from the upper left corner of the picture. */
interface Picture {
  file: string;
  w: number;
  h: number;
}
interface HandPicture extends Picture {
  wrist: P2;
  /** The way from the wrist into the forearm, one unit long. */
  back: P2;
  /** What she touches things with: the tip of the finger, or the middle of the hand. */
  touch: P2;
}
/** Half a sleeve, from the joint nearer to the hand to the one nearer to the shoulder. */
interface SleevePicture extends Picture {
  from: P2;
  to: P2;
}

export type ReachFile = Record<HandShape, HandPicture> & Record<'fore' | 'upper', SleevePicture>;
export type ReachTex = Record<keyof ReachFile, Tex>;

/** How the light falls on an arm: its colour, and how deep it sinks into the dark. */
export interface ArmLight {
  tint: RGB;
  flat?: { color: RGB; k: number };
}

export interface Reach {
  hand: HandShape;
  side: Side;
  /** Places on the stage: what she touches, where her elbow would like to be, and her shoulder. */
  at: P2;
  elbow: P2;
  shoulder: P2;
  /** Pixels for one unit of the drawing: at the hand, at the elbow and at the shoulder. What comes closer is larger. */
  size: { hand: number; elbow: number; shoulder: number };
  light: ArmLight;
  /** How far the shadow of the hand lies below it, in pixels. None if it touches nothing. */
  shadow?: P2;
  /** Only these parts, if something lies between them, or if the page shows the hand itself. */
  parts?: readonly ArmPart[];
}

/** The forearm never gets shorter than this, or the elbow would sit in the cuff. */
const SHORTEST_FOREARM = 72;
const WHOLE_ARM: readonly ArmPart[] = ['upper', 'fore', 'hand'];
const COLUMNS = 2;
const ROWS = 24;

export class ReachingArm {
  private readonly meshes: Record<'fore' | 'upper', Mesh>;

  constructor(
    private readonly gfx: Gfx,
    private readonly file: ReachFile,
    private readonly tex: ReachTex,
  ) {
    const mesh = ({ w, h }: Picture): Mesh => new Mesh(w, h, COLUMNS, ROWS);
    this.meshes = { fore: mesh(file.fore), upper: mesh(file.upper) };
  }

  /** Returns the matrix of the picture of the hand. */
  draw(reach: Reach): Mat {
    const { hand, side, shoulder, size, light, shadow, parts = WHOLE_ARM } = reach;
    const { wrist, elbow, turn } = this.bend(reach);
    if (parts.includes('upper'))
      this.sleeve('upper', elbow, shoulder, size.elbow, size.shoulder, side, light);
    if (parts.includes('fore')) this.sleeve('fore', wrist, elbow, size.hand, size.elbow, side, light);

    const tex = this.tex[hand];
    const { w, touch } = this.file[hand];
    const inFile = tex.w / w;
    const scale = size.hand / inFile;
    const at = (dx: number, dy: number): Mat =>
      place(
        reach.at[0] + dx,
        reach.at[1] + dy,
        turn,
        -side * scale,
        scale,
        touch[0] * inFile,
        touch[1] * inFile,
      );
    if (parts.includes('hand')) {
      if (shadow) this.gfx.sprite(tex, at(...shadow), { alpha: 0.32, tint: [0, 0, 0] });
      this.gfx.sprite(tex, at(0, 0), light);
    }
    return at(0, 0);
  }

  /** Turns the hand so that its forearm, which grows straight out of the wrist, points to the elbow. */
  private bend({ hand, side, at, elbow, size }: Reach): { wrist: P2; elbow: P2; turn: number } {
    const { wrist, back, touch } = this.file[hand];
    const toWrist: P2 = [-side * (wrist[0] - touch[0]), wrist[1] - touch[1]];
    const intoArm: P2 = [-side * back[0], back[1]];
    const distance = Math.hypot(elbow[0] - at[0], elbow[1] - at[1]) / size.hand;

    // How long is the forearm if the elbow is so far away from the fingertip?
    const along = toWrist[0] * intoArm[0] + toWrist[1] * intoArm[1];
    const aside = toWrist[0] ** 2 + toWrist[1] ** 2 - along ** 2;
    const forearm = Math.max(SHORTEST_FOREARM, Math.sqrt(Math.max(0, distance ** 2 - aside)) - along);
    const toElbow: P2 = [toWrist[0] + intoArm[0] * forearm, toWrist[1] + intoArm[1] * forearm];

    const turn = Math.atan2(elbow[1] - at[1], elbow[0] - at[0]) - Math.atan2(toElbow[1], toElbow[0]);
    const onStage = place(at[0], at[1], turn, size.hand);
    return { wrist: apply(onStage, ...toWrist), elbow: apply(onStage, ...toElbow), turn };
  }

  /** Stretches half a sleeve between two joints. Its round ends keep their shape. */
  private sleeve(
    half: 'fore' | 'upper',
    start: P2,
    end: P2,
    startSize: number,
    endSize: number,
    side: Side,
    light: ArmLight,
  ): void {
    const { from, to } = this.file[half];
    const long = Math.hypot(end[0] - start[0], end[1] - start[1]) || 1;
    const [wayX, wayY] = [(end[0] - start[0]) / long, (end[1] - start[1]) / long];
    this.meshes[half].deform((x, y, out) => {
      const part = (from[1] - y) / (from[1] - to[1]);
      const size = lerp(startSize, endSize, clamp(part));
      const beyond = part < 0 ? (from[1] - y) * size : part > 1 ? (to[1] - y) * size : 0;
      const along = clamp(part) * long + beyond;
      const across = -side * (x - from[0]) * size;
      out.x = start[0] + wayX * along - wayY * across;
      out.y = start[1] + wayY * along + wayX * across;
    });
    this.gfx.mesh(this.tex[half], this.meshes[half], [1, 0, 0, 1, 0, 0], light);
  }
}
