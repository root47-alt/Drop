/**
 * Lumi as a puppet: a drawing in cut-out parts. Springs bend them, so that she breathes, sways and looks around.
 * Her face from near: face.ts. What her raised arms do: gestures.ts. Where she sits and what light falls on her: src/scenes/world.ts.
 */
import type { Ant, Body, Eyes, MouthShape, Pose, Wings } from '../content/types.ts';
import { Spring, clamp, damp, lerp, smooth } from '../engine/ease.ts';
import {
  Mesh,
  apply,
  mul,
  place,
  type Draw,
  type Gfx,
  type Mat,
  type RGB,
  type Rim,
  type Tex,
} from '../engine/gfx.ts';
import { CORD, CORD_PICTURE } from './dangling.ts';
import type { Strokes } from './drawnmouth.ts';
import { FACE_BOX, drawEyes, drawMouth, drawNose, type EyeName, type FaceLook } from './face.ts';
import {
  CUT_ROW,
  isGesture,
  live,
  RESTS,
  type Gesture,
  type GesturePieces,
  type GestureTex,
} from './gestures.ts';
import type { ReachFile, ReachTex } from './reach.ts';

/** Where a cut-out sits in the master drawing (1152 x 896). */
export interface Piece {
  file: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** The point that it turns around, from its upper left corner. */
  px?: number;
  py?: number;
}

interface Parts<Picture> {
  /** All of her with empty hands, for the real cards. */
  body: Picture;
  /** All of her with folded arms. `front` is the part of them that lies on the table, in front of its edge. */
  arms: Picture;
  front: Picture;
  /** All of her with a few cards of her own, for when she hangs from the ceiling. `falls` is her long hair behind that. */
  fan: Picture;
  falls: Picture;
  /** Her arms on the table around a fan of cards: all of them behind it, forearms and hands once more before it. */
  cardsL: Picture;
  cardsR: Picture;
  nearL: Picture;
  nearR: Picture;
  /** One arm alone at rest on the table, while the other one is raised. */
  liesL: Picture;
  liesR: Picture;
  /** Her sleeves hang down and her hands are in her lap, below the edge of the table: both, or only the left one while the right arm works. */
  lap: Picture;
  lapLeft: Picture;
  wing: Picture;
  ant: Picture;
}
/** public/art/lumi/rig.json */
export interface RigFile extends Parts<Piece> {
  /** The parts of the arm that writes, wipes, pats and reaches out. */
  reach: ReachFile;
  /** What her hands can do without cards. */
  gestures: Record<Gesture, GesturePieces>;
}
export interface RigTex extends Parts<Tex> {
  reach: ReachTex;
}

/** The middle of her face in units of the drawing: the anchor for scale and camera. */
export const MID = { x: 566, y: 430 };
const NECK = { x: 566, y: 520 };
/** The drawing ends here, below the edge of the table. */
const FEET = 896;
const ANT_ROOT = [
  { x: 474, y: 168 },
  { x: 664, y: 162 },
] as const;
const WING_ROOT = [
  { x: 420, y: 470 },
  { x: 722, y: 462 },
] as const;

/** For each side the angle from straight up (outward is positive), then how much it bends on the way to the tip. */
const ANTS: Record<Ant, readonly [left: number, bend: number, right: number, bend: number]> = {
  calm: [0.82, 0.62, 0.82, 0.62],
  up: [0.42, 0.5, 0.42, 0.5],
  flat: [1.25, 0.95, 1.25, 0.95],
  droop: [0.85, 1.75, 0.85, 1.75],
  left: [1.12, 0.5, 0.2, -0.75],
  right: [0.2, -0.75, 1.12, 0.5],
  twitch: [0.74, 0.6, 0.74, 0.6],
};
const WING: Record<Wings, readonly [open: number, tilt: number]> = {
  calm: [0.78, 0.02],
  open: [1.04, -0.12],
  fold: [0.36, 0.16],
  flap: [0.9, -0.1],
  droop: [0.62, 0.42],
};
/** Where her body is, how large and how far tipped. */
interface Seat {
  x: number;
  y: number;
  s: number;
  r: number;
}
/** Her seat in every pose, and how far her head nods forward. */
const BODY: Record<Body, Seat & { pitch: number }> = {
  sit: { x: 0, y: 0, s: 1, r: 0, pitch: 0 },
  lean: { x: 0, y: 34, s: 1.1, r: 0.02, pitch: 0.4 },
  back: { x: 0, y: -8, s: 0.93, r: -0.015, pitch: -0.4 },
  low: { x: 0, y: 290, s: 1, r: 0, pitch: -0.5 },
  flop: { x: -30, y: 330, s: 1.04, r: -0.2, pitch: 0.7 },
  gone: { x: 0, y: 40, s: 0.96, r: 0, pitch: 0 },
};
/** So far (units) she sinks before her arms leave the table. */
const DUCKED = 60;
/** When she sits up she comes from so far (units) behind the table. */
const SITS_UP_FROM = 46;
/** Her long hair swings around this point, the middle of her head, when she hangs upside down. */
const UNDER_HER_HAIR = { x: 570, y: 296 } as const;
/** Where the far edge of the table crosses her drawing. */
const TABLE_EDGE = 688;
/** How bright the line around her arms is in the dark. 1 is as bright as the one around her hair. */
const BRIGHT_EDGE = 0.75;

export interface LumiLight {
  /** 0 dark, 1 fully lit. */
  lit: number;
  /** The colour of the lit side. */
  tint: RGB;
  /** Light from behind. */
  rims: Rim[];
  /** The colour that she sinks into in the dark. */
  shade: RGB;
}

export type Hands = 'cards' | 'arms' | 'none' | Gesture;
/** Hands in front of her own face and dress: hardly any light from behind falls on their edge. */
const OVER_HERSELF: ReadonlySet<Gesture> = new Set([
  'kiss',
  'heart',
  'hush',
  'cheek',
  'chin',
  'hide',
  'ears',
]);
/** Her hands at the cards: how far one moves over when the other lets go, and how far both move apart to hold one big card. */
const TO_THE_MIDDLE = 30;
const FROM_THE_CORNERS = 40;
/** From here on a hand has left the cards: another drawing shows its arm. */
const AWAY = 0.05;
/** How long a raised arm sinks before the next pose is there (seconds), and how far (units). */
const SINKING = 0.07;
const LOWERED = 40;

/** A lamp that dangles from her hand (gesture `dangle`): its size in units of the drawing, and the point of it, 0 to 1, where the cord begins. */
export interface Held {
  tex: Tex;
  w: number;
  h: number;
  /** The point of the picture that lies between her fingers, or that hangs from the cord. */
  ax: number;
  ay: number;
  /** A lamp hangs from its cord. Without one she holds the thing itself. */
  cord?: Tex;
  /** It burns in her hand. */
  light?: { glow: Tex; colour: RGB };
}

/** How a cut-out is drawn. */
interface PieceLook {
  /** How much light from behind falls on its edge. */
  rim?: number;
  /** Cuts the picture off below this row of the mesh. */
  rows?: number;
  /** It belongs to this gesture and goes up and down with it. `isRaised`: it is the arm itself, and moves. */
  gesture?: Gesture;
  isRaised?: boolean;
  /** All of it is above the table: the arm comes up in one piece. */
  isAboveTheTable?: boolean;
  /** It is drawn after the table and lies on it. `edge`: how bright the line around it is. Then only what lies below the edge of the table is drawn. */
  isOnTheTable?: boolean;
  edge?: number;
  /** So far (units) her shoulders have sunk behind the table, and with them what her arms show above its edge. */
  sunk?: number;
}

/** The face is painted on a canvas with so many pixels for one unit of the drawing. */
const FACE_SCALE = 3;
/** Half of the time the old eyes close, then the new ones open. In milliseconds. */
const EYES_CHANGE_MS = 150;

export class Lumi {
  // ---------------------------------------------------------------- what a scene sets
  /** 1 = one can see her, 0 = not. */
  show = 1;
  hands: Hands = 'arms';
  held: Held | null = null;
  /** Her folded arms leave the table, because she needs the place. */
  armsUp = false;
  /** Her right arm writes or wipes, so it does not hang at her side. */
  rightArmWorks = false;
  /** How far each hand has let go of the cards, 0 to 1. */
  readonly away: [number, number] = [0, 0];
  /** 1: her hands do not close around a fan, but hold one big card at its lower corners. */
  apart = 0;
  /** Whoever writes a long line moves along with it: so many units to the side. */
  follows = 0;
  /** A step away from her chair, in units of the drawing. */
  readonly aside = new Spring(0, 0, 30, 0.95);
  /** 1: she hangs from your ceiling, upside down. */
  hang = 0;
  light: LumiLight = { lit: 1, tint: [1, 1, 1], rims: [], shade: [0.055, 0.02, 0.1] };
  /** The green in her hair and wings, the pink in her antennae: 0 pale, 0.5 as she is painted, 1 as fresh as on her first night. */
  colour = 0.5;
  /** Extra light on one part while it speaks, 0 to 1. */
  readonly hot = { eyes: 0, antennae: 0, wings: 0, mouth: 0 };
  /** She holds quite still, for a photo or for a brush. */
  still = false;
  breathe = 1;

  /** Where she looks, -1 to 1. Without it her eyes follow you. */
  gaze: { x: number; y: number } | null = null;
  /** What her own hands do just now draws her eyes for as long as it lasts, whatever the scene has told them. */
  glance: { x: number; y: number } | null = null;
  /** Where her eyes rest when no scene directs them. The game lets them follow the pointer. */
  follow: { x: number; y: number } | null = null;
  /** With closed eyes one of them opens a little, 0 to 1. */
  peek = 0;
  /** 0 sober, 1 so full of light that everything turns: spirals in her eyes, and she cannot sit straight. */
  dizzy = 0;
  /** This much at least, 0 to 1. The blush of a pose fades by itself. */
  blush = 0;
  /** Her mouth moves, 0 to 1. */
  talk = 0;
  /** A mouth that somebody drew for her, and how far it has run to the side. */
  drawn: Strokes | null = null;
  smear = 0;
  mouthAlpha = 1;

  /** Pictures of the gestures. They arrive after the start; until then her arms stay folded. */
  readonly gestures: Partial<Record<Gesture, GestureTex>> = {};
  body: Body = 'sit';

  // ---------------------------------------------------------------- how she moves
  private readonly bx = new Spring(0, 0, 120, 0.8);
  private readonly by = new Spring(0, 0, 120, 0.72);
  private readonly bs = new Spring(1, 1, 120, 0.8);
  private readonly br = new Spring(0, 0, 110, 0.7);
  private readonly hop = new Spring(0, 0, 210, 0.42);
  private readonly squash = new Spring(0, 0, 260, 0.38);
  /** The last place of her body before her head fell onto the table. Her arms lie there already and stay. */
  private seat: Seat = { x: 0, y: 0, s: 1, r: 0 };
  /** Her head: tipped to the side, turned, nodding. */
  private readonly hr = new Spring(0, 0, 90, 0.62);
  private readonly yaw = new Spring(0, 0, 70, 0.75);
  private readonly pitch = new Spring(0, 0, 80, 0.7);
  private pitchOfThePose = 0;
  /** Her hair and everything loose. */
  private readonly swing = new Spring(0, 0, 26, 0.32);
  private readonly ant = [0, 1, 2, 3].map(
    (i) => new Spring(ANTS.calm[i], ANTS.calm[i], i % 2 ? 120 : 160, i % 2 ? 0.28 : 0.38),
  );
  private readonly wing = [new Spring(0.72, 0.72, 90, 0.5), new Spring(0, 0, 80, 0.55)];
  /** Seconds that her wings still flap, her antennae still twitch and her chair still rocks. */
  private flap = 0;
  private twitch = 0;
  private rocking = 0;
  /** What her arms do on the picture just now, and in how many seconds they do what `hands` says. */
  private handsNow: Hands = 'arms';
  private changesIn = 0;
  /** How far a raised arm is still below its place, and how long it has been up. */
  private readonly rise = new Spring(0, 0, 300, 0.46);
  private since = 0;
  private heldFor = 0;
  private heldBefore: Held | null = null;

  // ---------------------------------------------------------------- her face
  private eyeName: EyeName = 'calm';
  private eyeWas: EyeName = 'calm';
  /** How far the eyes have changed, 0 to 1. */
  private eyeK = 1;
  /** The pose looks past you. */
  private gazeOfThePose: [number, number] | null = null;
  private gx = 0;
  private gy = 0;
  private readonly pupil = new Spring(1, 1, 240, 0.5);
  /** How far the lids are down, seconds since the last blink began, and until the next one. */
  private blink = 0;
  private blinkT = 9;
  private blinkAt = 2;
  private mouthNow: MouthShape = 'smile';
  private mouthNext: MouthShape = 'smile';
  private mouthK = 1;
  /** The blush of a pose: it stays while it is over 1, and fades by itself. */
  private flush = 0;
  /** How far the spirals in her eyes have turned. */
  private spin = 0;

  // ---------------------------------------------------------------- what of that can be seen just now
  private showNow = 1;
  private colourNow = 0.5;
  private dizzyNow = 0;
  private blushNow = 0;
  private talkNow = 0;
  private apartNow = 0;
  private followsNow = 0;

  private readonly bodyMesh: Mesh;
  private readonly faceMesh = new Mesh(FACE_BOX.w, FACE_BOX.h, 8, 6);
  private readonly antMesh = [new Mesh(1, 1, 3, 14), new Mesh(1, 1, 3, 14)];
  private readonly wingMesh = [new Mesh(1, 1, 8, 8), new Mesh(1, 1, 8, 8)];
  private readonly canvas = document.createElement('canvas');
  private readonly pen: CanvasRenderingContext2D;
  private readonly faceTex: Tex;
  /** What is painted on the face just now. It is only painted again when this changes. */
  private painted = '';
  private t = 0;
  private last: Pose = {};

  constructor(
    private readonly g: Gfx,
    readonly rig: RigFile,
    readonly tex: RigTex,
  ) {
    this.canvas.width = FACE_BOX.w * FACE_SCALE;
    this.canvas.height = FACE_BOX.h * FACE_SCALE;
    this.pen = this.canvas.getContext('2d')!;
    this.faceTex = g.tex(this.canvas);
    this.bodyMesh = new Mesh(rig.body.w, rig.body.h, 26, 22);
  }

  /** A new scene begins: only how she sits and looks is left of the last one. */
  reset(): void {
    this.hands = 'arms';
    this.colour = 0.5;
    this.talk = 0;
    this.gaze = null;
    this.drawn = null;
    this.smear = 0;
    this.blush = this.flush = 0;
    this.mouthAlpha = 1;
    Object.assign(this.hot, { eyes: 0, antennae: 0, wings: 0, mouth: 0 });
    this.still = false;
    this.hang = 0;
    this.aside.snap(0);
  }

  // ---------------------------------------------------------------- posing
  get lastPose(): Pose {
    return this.last;
  }

  pose(pose: Pose): void {
    this.last = { ...this.last, ...pose };
    const { eyes, mouth, ant, wings, body, blush, look, hands } = pose;
    if (blush !== undefined) this.flush = blush && blush + 0.6;
    else if (eyes === 'sad') this.flush = Math.min(this.flush, 0.45); // nobody is sad and proud of herself
    if (eyes) this.eyes(eyes === 'happy' && mouth === 'laugh' ? 'laugh' : eyes);
    if (look) this.gazeOfThePose = null; // told where to look
    if (mouth) this.mouth(mouth);
    if (ant) this.antennae(ant);
    if (wings) this.wings(wings);
    if (body) this.sit(body);
    if (hands) this.hands = hands;
    else if (isGesture(this.hands) && (eyes || mouth || body)) this.hands = 'arms';
  }

  eyes(eyes: Eyes | EyeName): void {
    if (eyes === 'away') {
      this.setEye('half');
      this.gazeOfThePose = [-0.95, -0.15];
      return;
    }
    this.gazeOfThePose = null;
    this.setEye(eyes === 'calm' || eyes === 'soft' ? this.rest : eyes);
  }

  /** Her resting eyes: softer when there is no mouth to soften them. */
  private get rest(): EyeName {
    return this.mouthNext === 'none' ? 'soft' : 'calm';
  }

  private setEye(name: EyeName): void {
    if (name === this.eyeName) return;
    this.eyeWas = this.eyeK < 0.4 ? this.eyeWas : this.eyeName;
    this.eyeName = name;
    this.eyeK = 0;
    if (name !== 'wide' && name !== 'fluster') return;
    this.squash.kick(-2.6);
    this.pupil.kick(-3);
  }

  mouth(mouth: MouthShape): void {
    if (mouth === this.mouthNext) return;
    this.mouthNext = mouth;
    this.mouthK = 0;
    if (this.eyeName === 'calm' || this.eyeName === 'soft') this.setEye(this.rest);
  }

  antennae(ant: Ant): void {
    ANTS[ant].forEach((angle, i) => {
      this.ant[i].to = angle;
    });
    if (ant === 'twitch') this.twitch = 0.9;
    if (ant === 'up') for (const i of [1, 3]) this.ant[i].kick(-7);
  }

  wings(wings: Wings): void {
    [this.wing[0].to, this.wing[1].to] = WING[wings];
    if (wings === 'flap') this.flap = 0.9;
    if (wings === 'open') this.wing[0].kick(2);
  }

  sit(body: Body): void {
    this.body = body;
    const { x, y, s, r, pitch } = BODY[body];
    this.bx.to = x;
    this.by.to = y;
    this.bs.to = s;
    this.br.to = r;
    this.pitchOfThePose = pitch;
    this.show = body === 'gone' ? 0 : 1;
  }

  // ---------------------------------------------------------------- small moves
  flutter(seconds = 0.6): void {
    this.flap = Math.max(this.flap, seconds);
  }
  shiver(seconds = 0.5): void {
    this.twitch = Math.max(this.twitch, seconds);
  }
  tilt(angle: number): void {
    this.hr.to = angle;
  }
  jump(v = 1): void {
    this.hop.kick(-420 * v);
    this.squash.kick(3 * v);
    this.swing.kick(2 * v);
  }
  /** The chair under her has one leg that is too short. */
  rock(): void {
    this.rocking = 1.5;
  }
  nod(v = 1): void {
    this.pitch.kick(9 * v);
  }
  shake(v = 1): void {
    this.yaw.kick(12 * v);
    this.hr.kick(1.2 * v);
  }
  /** Joy she cannot hide: big pupils and a small hop. */
  pop(): void {
    this.pupil.kick(7);
    this.hop.kick(-120);
  }
  /** Wind in her hair. */
  sway(v: number): void {
    this.swing.kick(v);
  }
  /** She blinks. */
  shut(): void {
    this.blinkT = 0;
  }

  /** She comes in: from the side and a little above, wings first. */
  snapIn(): void {
    this.by.snap(-140);
    this.by.to = BODY[this.body].y;
    this.bs.snap(0.9);
    this.bs.to = BODY[this.body].s;
    this.flap = 0.8;
    this.swing.kick(3);
  }

  /**
   * Her head lay on the table, and she sits up with a jolt. She comes up from behind the table: if she came from above, or
   * still as tipped as in her sleep, one could look under her.
   */
  sitUp(): void {
    if (this.body === 'flop') this.sit('sit');
    const { bx, by, bs, br } = this;
    for (const spring of [bx, bs, br]) spring.snap(spring.to);
    const seat = by.to;
    by.snap(seat + SITS_UP_FROM);
    by.to = seat;
    this.flap = 0.8;
    this.swing.kick(3);
  }

  /** Whatever she was about to do, she has done it. */
  snap(): void {
    const { bx, by, bs, br, hr, yaw, pitch, hop, squash, ant, wing, swing, pupil } = this;
    for (const spring of [bx, by, bs, br, hr, yaw, pitch, hop, squash, ...ant, ...wing, swing, pupil]) {
      spring.snap(spring.to);
    }
    this.colourNow = this.colour;
    this.showNow = this.show;
    this.eyeK = 1;
    this.mouthNow = this.mouthNext;
    this.mouthK = 1;
    this.handsNow = this.wanted;
    this.changesIn = 0;
  }

  /** The drawn mouth has changed: paint the face again. */
  redraw(): void {
    this.painted = '';
  }

  /** 0 to 1: how far her mouth is open right now. */
  get talkLevel(): number {
    return this.talkNow;
  }

  /** How much of her green one can see just now. Lamplight takes it, the dark gives it back, slowly enough to watch it. */
  get green(): number {
    return this.colourNow;
  }

  // ---------------------------------------------------------------- time
  update(dt: number): void {
    this.t += dt;
    this.apartNow = damp(this.apartNow, this.apart, 0.06, dt);
    this.followsNow = damp(this.followsNow, this.follows, 0.16, dt);
    this.rockTheChair(dt);
    const { bx, by, bs, br, hop, squash, pupil, aside } = this;
    for (const spring of [bx, by, bs, br, hop, squash, pupil, aside]) spring.step(dt);
    if (this.body !== 'flop') this.seat = this.sits;
    this.moveEyes(dt);
    this.moveHead(dt);
    this.changeHands(dt);
    this.swing.to = -this.yaw.x * 0.5 - this.bx.v * 0.002;
    this.swing.step(dt);
    this.moveAntennae(dt);
    for (const spring of this.wing) spring.step(dt);
    if (this.flap > 0) this.flap -= dt;
    this.moveFace(dt);
    this.showNow = damp(this.showNow, this.show, 0.12, dt);
    this.colourNow = this.showNow < 0.03 ? this.colour : damp(this.colourNow, this.colour, 1.5, dt);
  }

  private rockTheChair(dt: number): void {
    if (this.rocking <= 0) return;
    this.rocking -= dt;
    const tipped = 0.075 * Math.min(1, this.rocking) * (Math.sin(this.t * 11) > 0 ? 1 : -1);
    this.br.to = BODY[this.body].r + (this.rocking > 0 ? tipped : 0);
  }

  private moveEyes(dt: number): void {
    const target = this.glance ?? this.gaze ?? this.follow;
    const past = this.glance ? null : this.gazeOfThePose;
    const x = target ? clamp(target.x, -1.5, 1.5) : Math.sin(this.t * 0.37) * 0.12;
    const y = target ? clamp(target.y, -2, 1.6) : 0.05;
    this.gx = damp(this.gx, past ? past[0] : x, 0.045, dt);
    this.gy = damp(this.gy, past ? past[1] : y, 0.045, dt);
  }

  private moveHead(dt: number): void {
    const { t, yaw, pitch, hr } = this;
    const idle = this.still ? 0 : 1;
    yaw.to = this.gx * 0.75 + idle * Math.sin(t * 0.43) * 0.16;
    pitch.to = this.gy * 0.7 + this.pitchOfThePose + idle * Math.sin(t * 0.61) * 0.1;
    this.dizzyNow = damp(this.dizzyNow, this.dizzy, 0.3, dt);
    this.spin += dt * 2.6 * this.dizzyNow;
    if (this.dizzyNow > 0.01) {
      yaw.to += Math.sin(t * 1.5) * 0.9 * this.dizzyNow;
      pitch.to += Math.sin(t * 1.5 + 1.6) * 0.5 * this.dizzyNow;
    }
    for (const spring of [yaw, pitch, hr]) spring.step(dt);
  }

  private get wanted(): Hands {
    return this.armsUp && this.hands === 'arms' ? 'none' : this.hands;
  }

  /** Her arms change in one cut, as in a drawn film: raised arms sink for a moment, then the new ones are there and bounce up. Nobody ever sees four. */
  private changeHands(dt: number): void {
    const hands = this.wanted;
    if (hands === this.handsNow) this.changesIn = SINKING;
    else {
      const isCalm = this.still || this.showNow < 0.05;
      this.changesIn = isCalm || !isGesture(this.handsNow) ? 0 : this.changesIn - dt;
      this.rise.to = LOWERED;
      if (this.changesIn <= 0) {
        this.handsNow = hands;
        this.since = 0;
        this.rise.snap(isCalm ? 0 : LOWERED);
      }
    }
    if (hands === this.handsNow) this.rise.to = 0;
    this.since += dt;
    this.rise.step(dt);
    this.heldFor = this.held === this.heldBefore ? this.heldFor + dt : 0;
    this.heldBefore = this.held;
  }

  /** Now and then one of them moves by itself, and when she is nervous both do, many times a second. */
  private moveAntennae(dt: number): void {
    const { t, ant } = this;
    if (this.twitch > 0) {
      this.twitch -= dt;
      if (Math.floor(t * 22) !== Math.floor((t - dt) * 22)) {
        ant[aTip()].kick((Math.random() - 0.5) * 26 * clamp(this.twitch * 2 + 0.3));
      }
    } else if (!this.still && Math.random() < dt * 0.35) ant[aTip()].kick((Math.random() - 0.5) * 9);
    for (const spring of ant) spring.step(dt);
  }

  private moveFace(dt: number): void {
    const { t } = this;
    this.eyeK += (dt * 1000) / EYES_CHANGE_MS;
    this.mouthK += dt * 9;
    if (this.mouthK > 0.5) this.mouthNow = this.mouthNext;
    this.moveLids(dt);
    this.flush = Math.max(0, this.flush - dt * 0.22);
    this.blushNow = damp(this.blushNow, Math.max(this.blush, clamp(this.flush)), 0.12, dt);
    const wide = 0.35 + 0.65 * Math.abs(Math.sin(t * 13.5) * Math.sin(t * 5.1 + 1));
    this.talkNow = damp(this.talkNow, this.talk > 0 ? this.talk * wide : 0, 0.02, dt);
  }

  private moveLids(dt: number): void {
    this.blinkAt -= dt;
    if (this.blinkAt < 0) {
      this.blinkAt = 1.6 + Math.random() * 3.6;
      if (Math.random() < 0.16) this.blinkAt = 0.22;
      this.blinkT = 0;
    }
    this.blinkT += dt;
    const s = this.blinkT;
    this.blink = s < 0.06 ? s / 0.06 : s < 0.1 ? 1 : s < 0.21 ? 1 - (s - 0.1) / 0.11 : 0;
    if (isShut(this.eyeName) || this.still) this.blink = 0;
  }

  // ---------------------------------------------------------------- where she is
  /** Bends any point of the drawing the way her body is bent now. */
  readonly warp = (x: number, y: number, to: { x: number; y: number }): void => {
    const head = smooth(700, 455, y);
    const side = (x - NECK.x) / 440;
    const turn = this.hr.x * head;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    let bentX = NECK.x + (x - NECK.x) * c - (y - NECK.y) * s;
    let bentY = NECK.y + (x - NECK.x) * s + (y - NECK.y) * c;
    const near = Math.exp(-(((x - NECK.x) / 190) ** 2)) * Math.exp(-(((y - 390) / 210) ** 2));
    bentX += this.yaw.x * (4 * head + 12 * near);
    bentY += this.pitch.x * (4 * head + 9 * near);
    const breath = (this.still ? 0 : Math.sin(this.t * 1.75)) * this.breathe;
    bentY -= breath * 2.6 * smooth(930, 600, y);
    bentX += breath * 1.6 * side * smooth(420, 700, y) * smooth(900, 760, y);
    const loose = smooth(430, 860, y) * Math.min(1, Math.abs(side)) ** 1.3;
    bentX += loose * (this.swing.x * 26 + Math.sin(this.t * 1.35 + y * 0.011 + side * 2.2) * 3.4);
    bentY += loose * Math.cos(this.t * 1.1 + x * 0.012) * 2.2;
    to.x = bentX;
    to.y = bentY;
  };

  private bent(x: number, y: number): { x: number; y: number } {
    const point = { x, y };
    this.warp(x, y, point);
    return point;
  }

  private get sits(): Seat {
    return { x: this.bx.x, y: this.by.x, s: this.bs.x, r: this.br.x };
  }

  /** Her own place in the room: the lower edge of the picture stays behind the table. */
  matrix(cam: Mat, seat = this.sits): Mat {
    const x = MID.x + seat.x + this.aside.x + this.followsNow;
    const y = FEET + seat.y + this.hop.x * 0.1;
    const wider = this.squash.x * 0.02;
    return mul(cam, place(x, y, seat.r, seat.s * (1 + wider), seat.s * (1 - wider), MID.x, FEET));
  }

  /** The same for her arms on the table: they do not move when her head falls onto them. */
  private armsLieAt(cam: Mat): Mat {
    return this.matrix(cam, this.body === 'flop' ? this.seat : undefined);
  }

  /** She ducks behind the table: her arms are gone from it in one cut. Nothing of her ever fades. */
  private get hasDucked(): boolean {
    return this.body !== 'flop' && Math.abs(this.by.x) > DUCKED;
  }

  /** Where a point of the drawing is on the stage right now. */
  at(cam: Mat, x: number, y: number): [number, number] {
    const point = this.bent(x, y);
    return apply(this.matrix(cam), point.x, point.y);
  }

  /** How the light of the room falls on her, for everything that belongs to her. `extra`: this part is speaking. */
  look(
    extra = 0,
    rim = 1,
  ): Required<Pick<Draw, 'tint' | 'flat' | 'alpha' | 'glow' | 'vivid'>> & { rims: Rim[] } {
    const { tint, shade, lit, rims } = this.light;
    return {
      tint: tint.map((v) => v * 0.92) as RGB,
      flat: { color: shade, k: 0.96 * (1 - smooth(0, 0.46, lit)) },
      rims: rims.map((light) => ({ ...light, k: light.k * rim })),
      alpha: this.showNow,
      glow: [extra * 0.15, extra * 0.04, extra * 0.09],
      vivid: this.colourNow * 2 - 1,
    };
  }

  /** 1 when there is no light at all. At the card table there is always a little, also after the Blackout: that is 0. */
  private get darkness(): number {
    return 1 - smooth(0.02, 0.09, this.light.lit);
  }

  /** In the dark the whole arm is as black as the sleeve. Otherwise her hands would have the colour of the table, and her sleeves would end in nothing. */
  private lookOnTheTable(edge: number): ReturnType<Lumi['look']> {
    const look = this.look(0, edge);
    look.flat.k = lerp(look.flat.k, 1, this.darkness);
    for (const light of look.rims) light.hard = true;
    return look;
  }

  // ---------------------------------------------------------------- drawing
  /** Wings, antennae, body and face. The scene draws the table and the cards after this, and her arms on it: see below. */
  draw(cam: Mat): void {
    if (this.showNow < 0.01) return;
    const m = this.matrix(cam);
    this.paintFace();
    this.drawWings(m);
    if (this.hang) this.drawFallingHair(m);
    this.drawAntennae(m);
    this.drawTrunk(m);
    this.drawFace(m);
    this.drawRaisedArm(m);
  }

  private drawWings(m: Mat): void {
    const { t } = this;
    const { x, y, w, h, px = 0, py = 0 } = this.rig.wing;
    const flap = this.flap > 0 ? Math.sin(t * 34) * 0.3 * clamp(this.flap * 3) : 0;
    const idle = this.still ? 0 : Math.sin(t * 0.9) * 0.025;
    const open = clamp(this.wing[0].x + flap + idle, 0.12, 1.15);
    const tilt = this.wing[1].x + flap * 0.25;
    const [c, s] = [Math.cos(tilt), Math.sin(tilt)];
    // The curled tail stays behind her hair until she opens them.
    const tucked = 1 - smooth(0.82, 0.98, open);
    WING_ROOT.forEach((place, side) => {
      const root = this.bent(place.x, place.y);
      const outwards = side ? 1 : -1;
      this.wingMesh[side].deform((u, v, to) => {
        const alongX = x + u * w - px;
        const alongY = y + v * h - py;
        const far = clamp(alongX / w);
        const X = alongX * open * (1 - 0.55 * tucked * smooth(0.74, 0.86, v));
        const hanging = (1 - open) * far * -30 + Math.sin(t * 1.2 + far * 2) * far * 3;
        const Y = alongY * (1 + (1 - open) * 0.05) + hanging;
        to.x = root.x + outwards * (X * c - Y * s);
        to.y = root.y + X * s + Y * c;
      });
      this.g.mesh(this.tex.wing, this.wingMesh[side], m, this.look(this.hot.wings, 0.8));
    });
  }

  private drawAntennae(m: Mat): void {
    const { w: wide, h, px = wide / 2 } = this.rig.ant;
    const length = h * 0.78;
    const [c, s] = [Math.cos(this.hr.x), Math.sin(this.hr.x)];
    ANT_ROOT.forEach((place, side) => {
      const root = this.bent(place.x, place.y);
      const outwards = side ? 1 : -1;
      const angle = this.ant[side * 2].x + (this.still ? 0 : Math.sin(this.t * 1.1 + side * 1.7) * 0.03);
      const bend = this.ant[side * 2 + 1].x;
      const turnAt = (part: number): number => angle + bend * part ** 1.15;
      this.antMesh[side].deform((u, v, to) => {
        const part = 1 - v;
        const [alongX, alongY] = walk(turnAt, part, length);
        const beside = (u - px / wide) * wide;
        const X = outwards * (alongX + Math.cos(turnAt(part)) * beside);
        const Y = alongY + Math.sin(turnAt(part)) * beside;
        to.x = root.x + X * c - Y * s;
        to.y = root.y + X * s + Y * c;
      });
      this.g.mesh(this.tex.ant, this.antMesh[side], m, this.look(this.hot.antennae, 0.7));
    });
  }

  /** The gesture as it can be shown now: not upside down, and not before its pictures are there. */
  private get act(): { gesture: Gesture; pieces: GesturePieces; tex: GestureTex } | null {
    const gesture = this.handsNow;
    if (!isGesture(gesture) || this.hang) return null;
    const tex = this.gestures[gesture];
    return tex ? { gesture, pieces: this.rig.gestures[gesture], tex } : null;
  }

  private drawTrunk(m: Mat): void {
    const { act, tex, rig, handsNow } = this;
    const lap = this.rightArmWorks ? 'lapLeft' : 'lap';
    if (this.hang) return this.piece(tex.fan, rig.fan, m);
    if (handsNow === 'cards') return this.piece(tex.body, rig.body, m);
    if (act) this.piece(act.tex.low, act.pieces.low, m, { gesture: act.gesture });
    else if (handsNow === 'none') this.piece(tex[lap], rig[lap], m);
    else return this.piece(tex.arms, rig.arms, m);
    this.piece(tex.arms, rig.arms, m, { rows: CUT_ROW }); // the upper picture hides the seam and the light on it
  }

  /** Upside down her long hair falls off her shoulders, and it swings a little after her. */
  private drawFallingHair(m: Mat): void {
    const { tex, rig, t, bx } = this;
    const turn = 0.014 * Math.sin(t * 1.25) + 0.008 * Math.sin(t * 2.1 + 1) - bx.v * 0.0004;
    const { x, y } = UNDER_HER_HAIR;
    this.piece(tex.falls, rig.falls, mul(m, place(x, y, turn, 1, 1, x, y)));
  }

  private drawFace(m: Mat): void {
    const { light, hot, faceMesh } = this;
    faceMesh.deform((x, y, to) => this.warp(FACE_BOX.x + x, FACE_BOX.y + y, to));
    const isDark = 1 - light.lit > 0.75;
    this.g.mesh(this.faceTex, faceMesh, m, {
      alpha: this.showNow,
      tint: isDark ? [1.25, 1.1, 1.25] : (light.tint.map((v) => lerp(v, 1, 0.4) * 0.92) as RGB),
      glow: [hot.eyes * 0.12, 0, hot.eyes * 0.06],
    });
  }

  private drawRaisedArm(m: Mat): void {
    const { act } = this;
    if (!act) return;
    const { gesture, pieces, tex } = act;
    if (tex.over && pieces.over) {
      const rim = OVER_HERSELF.has(gesture) ? 0.25 : 0.8;
      this.piece(tex.over, pieces.over, m, { rim, gesture, isRaised: true, isAboveTheTable: true });
    }
  }

  /** The cord between her fingers, the lamp below it, and her thumb on top. */
  private drawHeld(held: Held, m: Mat): void {
    const { act } = this;
    if (!act?.pieces.item) return;
    const { gesture, pieces, tex } = act;
    const [itemX, itemY] = act.pieces.item;
    const moved = { x: itemX, y: itemY };
    live(gesture, this.since, this.talkNow, itemX, itemY, moved);
    const bent = this.bent(itemX, itemY);
    const x = bent.x + moved.x - itemX;
    const y = bent.y + moved.y - itemY + this.rise.x;
    const look = this.look(0, 0.6);
    look.vivid = 0;
    for (const rim of look.rims) rim.hard = true;
    this.drawDangling(held, m, x, y, look);
    // Her thumb lies on it, without a second light on its edge.
    const thumb = { rim: 0, gesture, isRaised: true, isAboveTheTable: true };
    if (tex.grip && pieces.grip) this.piece(tex.grip, pieces.grip, m, thumb);
  }

  /** It has just been taken, so it still swings, and never quite stops. */
  private drawDangling(held: Held, m: Mat, x: number, y: number, look: Draw): void {
    const { tex, w, h, ax, ay, cord, light } = held;
    const s = this.heldFor;
    const turn = Math.exp(-s * 1.1) * 0.34 * Math.sin(s * 6) + 0.045 * Math.sin(s * 2.3);
    const top = (cord ? CORD : 0) - ay * h;
    if (cord) {
      const c = CORD_PICTURE;
      const rope = place(x, y, turn, c.w / cord.w, c.h / cord.h, (c.x * cord.w) / c.w, (c.y * cord.h) / c.h);
      this.g.sprite(cord, mul(m, rope), { ...look, rims: [] });
    }
    const hanging = (dx: number, dy: number): Mat =>
      mul(m, place(x + dx, y + dy, turn, w / tex.w, h / tex.h, ax * tex.w, (-top * tex.h) / h));
    if (!light) {
      this.g.sprite(tex, hanging(6, 9), {
        flat: { color: [0, 0, 0], k: 1 },
        alpha: 0.32 * (look.alpha ?? 1),
      });
      this.g.sprite(tex, hanging(0, 0), look);
      return;
    }
    const shine = (size: number, alpha: number): void => {
      const { glow, colour } = light;
      const around = place(0, h * (0.5 - ay) - top, 0, size / glow.w, size / glow.h, glow.w / 2, glow.h / 2);
      const where = mul(mul(m, place(x, y, turn)), around);
      this.g.sprite(glow, where, { tint: colour, alpha: alpha * (look.alpha ?? 1), blend: 'add' });
    };
    shine(h * 3.4, 0.5);
    this.g.sprite(tex, hanging(0, 0), { alpha: look.alpha });
    shine(h * 1.5, 0.22);
  }

  /** Lays a cut-out over the body, bent as the body is bent. */
  private piece(tex: Tex, piece: Piece, m: Mat, how: PieceLook = {}): void {
    const {
      rim = 1,
      rows = Infinity,
      gesture,
      isRaised,
      isAboveTheTable,
      isOnTheTable,
      edge = 0,
      sunk = 0,
    } = how;
    const mesh = this.bodyMesh;
    const lowest = Math.min(1, rows / mesh.rows) * mesh.h;
    const row = piece.h / mesh.rows;
    const highest = edge ? Math.ceil((TABLE_EDGE - piece.y) / row) * (mesh.h / mesh.rows) : 0;
    mesh.deform((x, y, to) => {
      const X = piece.x + x * (piece.w / mesh.w);
      const Y = piece.y + Math.max(highest, Math.min(y, lowest)) * (piece.h / mesh.h);
      this.warp(X, Y, to);
      if (gesture) {
        if (isRaised) live(gesture, this.since, this.talkNow, X, Y, to);
        to.y += this.rise.x * (isAboveTheTable ? 1 : smooth(575, 690, Y));
      }
      if (sunk && to.y < TABLE_EDGE) to.y = Math.min(to.y + sunk, TABLE_EDGE);
    });
    const look = isOnTheTable ? this.lookOnTheTable(edge) : this.look(0, rim);
    if ((rim !== 1 || isOnTheTable) && !gesture) look.vivid = 0;
    if (isAboveTheTable) for (const light of look.rims) light.hard = true;
    this.g.mesh(tex, mesh, m, look);
  }

  // ---------------------------------------------------------------- her arms on the table, drawn after the table
  /** Her folded arms. Or one arm at rest, and the lower part of the other, raised one. */
  onTable(cam: Mat): void {
    if (this.showNow < 0.01 || this.hang || this.hasDucked) return;
    const { act, tex, rig, resting } = this;
    const sunk = this.body === 'flop' ? Math.max(0, this.by.x - this.seat.y) : 0;
    const how = { gesture: act?.gesture, isRaised: true, sunk };
    const m = this.armsLieAt(cam);
    if (resting) this.lay(tex[resting], rig[resting], m, { ...how, isRaised: false });
    if (act?.tex.front && act.pieces.front) this.lay(act.tex.front, act.pieces.front, m, how);
  }

  /** What rests on the table: both arms, or the one that nobody needs. She has only two: whatever reaches for something else does not lie here as well. */
  private get resting(): 'front' | 'liesL' | 'liesR' | null {
    const { act, handsNow, away } = this;
    const isHere = { liesL: away[0] <= AWAY, liesR: away[1] <= AWAY && !this.rightArmWorks };
    if (act) {
      const arm = RESTS[act.gesture];
      return arm && isHere[arm] ? arm : null;
    }
    if (handsNow !== 'arms' && !isGesture(handsNow)) return null;
    if (isHere.liesL && isHere.liesR) return 'front';
    return isHere.liesL ? 'liesL' : isHere.liesR ? 'liesR' : null;
  }

  /** Lays a cut-out on the table. In the dark it gets the line of light that her hair has. */
  private lay(tex: Tex, piece: Piece, m: Mat, how: PieceLook = {}): void {
    const onTheTable = { ...how, isOnTheTable: true };
    this.piece(tex, piece, m, onTheTable);
    if (this.darkness > 0) this.piece(tex, piece, m, { ...onTheTable, edge: BRIGHT_EDGE * this.darkness });
  }

  /** A lamp that dangles from her hand hangs in front of the table. */
  dangling(cam: Mat): void {
    if (this.held && this.showNow > 0.01) this.drawHeld(this.held, this.matrix(cam));
  }

  /**
   * Both arms lie on the table, her hands close around the lower end of a fan. The scene draws them twice:
   * `behind` her cards the whole arms, and before them once more what is nearer to you, forearms and hands.
   * If one hand has something else to do, the other one moves to the middle of the fan. One big card is held at its corners.
   */
  armsAtCards(cam: Mat, behind: boolean): void {
    if (this.handsNow !== 'cards' || this.showNow < 0.01 || this.hang || this.hasDucked) return;
    const { away, apartNow } = this;
    (behind ? (['cardsL', 'cardsR'] as const) : (['nearL', 'nearR'] as const)).forEach((name, side) => {
      if (away[side] > AWAY) return;
      const outwards = side ? 1 : -1;
      const aside = outwards * (FROM_THE_CORNERS * apartNow - TO_THE_MIDDLE * away[1 - side]);
      const m = mul(this.armsLieAt(cam), place(aside, 0));
      this.lay(this.tex[name], this.rig[name], m);
    });
  }

  // ---------------------------------------------------------------- her face
  /** One drawn expression becomes the next behind a half-closed lid, the way it is done by hand: which one shows now, and how far the lid is down. */
  private eyeStep(): [EyeName, number] {
    const k = clamp(this.eyeK);
    const middle = 0.4;
    const lid = isShut(this.eyeName) || isShut(this.eyeWas) ? 0.96 : 0.72;
    if (k >= 1) return [this.eyeName, 0];
    if (k < middle) return [this.eyeWas, (k / middle) * lid];
    return [this.eyeName, lid * (1 - (k - middle) / (1 - middle)) ** 2];
  }

  private paintFace(): void {
    // What lies on her face: nothing of the eyes sticks out beside two hands, and no corner of the mouth beside one.
    const isCovered = this.handsNow === 'hide';
    const isSilent = this.handsNow === 'hush';
    const eyes = this.eyesNow();
    const mouth = clamp(this.mouthK);
    const now = [
      isCovered,
      isSilent,
      this.eyeName,
      ...[clamp(this.eyeK), this.blink, eyes.gx, eyes.gy, eyes.pupil, eyes.blush, eyes.glow].map(rough),
      eyes.seed,
      this.mouthNow,
      ...[mouth, this.talkNow, this.smear, this.mouthAlpha].map(rough),
      this.drawn?.length ?? 0,
      rough(this.peek),
      eyes.swirl ? `${rough(eyes.swirl)}/${this.spin.toFixed(1)}` : '',
    ].join();
    if (now === this.painted) return;
    this.painted = now;
    const { pen, canvas } = this;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.setTransform(FACE_SCALE, 0, 0, FACE_SCALE, -FACE_BOX.x * FACE_SCALE, -FACE_BOX.y * FACE_SCALE);
    if (isCovered) drawNose(pen);
    else drawEyes(pen, eyes);
    if (!isSilent) this.paintMouth(mouth, eyes);
    this.g.update(this.faceTex, canvas);
  }

  private eyesNow(): FaceLook {
    const [eyes, lid] = this.eyeStep();
    return {
      eyes,
      blink: Math.max(this.blink, lid),
      gx: this.gx,
      gy: this.gy,
      pupil: clamp(this.pupil.x, 0.4, 1.7),
      blush: this.blushNow,
      glow: 1 - smooth(0.04, 0.3, this.light.lit),
      seed: this.still ? 1 : 1 + (Math.floor(this.t * 5) % 3),
      peek: this.peek,
      swirl: clamp(this.dizzyNow * 1.6 - 0.6),
      spin: this.spin,
    };
  }

  /** `changed`: how far the old mouth has become the new one, 0 to 1. In between it is narrow. */
  private paintMouth(changed: number, { glow, seed }: FaceLook): void {
    const narrowest = this.drawn?.length ? 0.8 : 0.25; // the one that you have drawn stays the same, it only bends
    const height = 1 - (1 - narrowest) * (1 - Math.abs(2 * changed - 1));
    const look = {
      shape: this.mouthNow,
      talk: this.talkNow,
      drawn: this.drawn,
      smear: this.smear,
      alpha: this.mouthAlpha * (1 - glow),
      seed,
    };
    drawMouth(this.pen, look, 1 + (1 - height) * 0.15, height);
  }
}

const isShut = (eyes: EyeName): boolean => eyes === 'closed' || eyes === 'laugh';
/** Which of the springs of her antennae bends a tip. */
const aTip = (): 1 | 3 => (Math.random() < 0.5 ? 1 : 3);
const rough = (value: number): string => value.toFixed(2);

/** Walks along a bent line in a few steps, up to this part of its length. */
function walk(turnAt: (part: number) => number, part: number, length: number): [number, number] {
  const steps = 6;
  let x = 0;
  let y = 0;
  for (let i = 0; i < steps; i++) {
    const turn = turnAt(((i + 0.5) / steps) * part);
    x += (Math.sin(turn) * part * length) / steps;
    y -= (Math.cos(turn) * part * length) / steps;
  }
  return [x, y];
}
