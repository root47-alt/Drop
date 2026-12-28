import { Spring, clamp, damp, lerp, smooth } from '../engine/ease.ts';
import { Mesh, apply, mul, place, type Draw, type Gfx, type Mat, type RGB, type Rim, type Tex } from '../engine/gfx.ts';
import type { Ant, Body, Eyes, MouthShape, Pose, Wings } from '../content/types.ts';
import { shape } from './brush.ts';
import { CORD, CORD_PICTURE } from './dangling.ts';
import type { ReachFile, ReachTex } from './reach.ts';
import { FACE_BOX, drawEyes, drawMouth, drawNose, lips, type EyeName, type FaceLook } from './face.ts';
import type { Strokes } from './drawnmouth.ts';
import { WingEyes } from './wingeyes.ts';
import { CUT_ROW, isGesture, live, type Gesture, type GesturePieces, type GestureTex } from './gestures.ts';

/** Where every cut-out sits in the master drawing (1152 x 896). Written by art-src/cut.py. */
export interface Piece { file: string; x: number; y: number; w: number; h: number; /** pivot, in master units */ px?: number; py?: number }
/** `body` has empty hands for the real cards, `arms` lie folded on the table and `front` is the part of them in front of its edge, `fan` holds a few cards of her own. */
export interface RigFile { body: Piece; arms: Piece; front?: Piece; fan?: Piece; back: Piece; handL: Piece; handR: Piece; /** Her arms on the table around a fan of cards: all of them behind it, forearms and hands once more before it. */ cardsL?: Piece; cardsR?: Piece; /** Her hands in her lap, below the edge of the table: both, or only the left one while the right arm works on the table. */ lap?: Piece; lapLeft?: Piece; /** The parts of the arm that writes, wipes, pats and reaches out. */ reach?: ReachFile; nearL?: Piece; nearR?: Piece; wing: Piece[]; ant: Piece; /** House rules that she wears. */ mask?: Piece; hat?: Piece; /** What the brim keeps dark. */ shade?: Piece; blanket?: Piece; /** Half a curtain, worn like a cape (night 2). */ curtain?: Piece; /** Where a cape falls over her folded arms. */ blanket2?: Piece; curtain2?: Piece; /** What her hands can do without cards. */ gestures?: Partial<Record<Gesture, GesturePieces>> }
export interface RigTex { body: Tex; arms: Tex; front?: Tex; fan?: Tex; back: Tex; handL: Tex; handR: Tex; cardsL?: Tex; cardsR?: Tex; nearL?: Tex; nearR?: Tex; lap?: Tex; lapLeft?: Tex; reach?: ReachTex; wing: Tex[]; ant: Tex; mask?: Tex; hat?: Tex; shade?: Tex; blanket?: Tex; curtain?: Tex; blanket2?: Tex; curtain2?: Tex }

/** Middle of her face in master units: the anchor for scale and camera. */
export const MID = { x: 566, y: 430 };
const NECK = { x: 566, y: 520 };
const ANT_ROOT = [{ x: 474, y: 168 }, { x: 664, y: 162 }] as const;
const WING_ROOT = [{ x: 420, y: 470 }, { x: 722, y: 462 }] as const;
/** Seen from behind they grow out of the middle of her back, over her hair. */
const BACK_ROOT = [{ x: 528, y: 600 }, { x: 604, y: 598 }] as const;

const ANTS: Record<Ant, [aL: number, bL: number, aR: number, bR: number]> = {
  // base angle from straight up (outward is positive), then how much it bends on the way to the tip
  calm: [0.82, 0.62, 0.82, 0.62], up: [0.42, 0.5, 0.42, 0.5], flat: [1.25, 0.95, 1.25, 0.95], droop: [0.85, 1.75, 0.85, 1.75], left: [1.12, 0.5, 0.2, -0.75], right: [0.2, -0.75, 1.12, 0.5], twitch: [0.74, 0.6, 0.74, 0.6], ears: [-0.02, 0.1, -0.02, 0.1],
};
/** Folded in the middle, an antenna comes down again beside itself: a cat's ear. How far it turns at the fold. */
const FOLD = 2.62;
const WING: Record<Wings, [open: number, tilt: number]> = { calm: [0.78, 0.02], open: [1.04, -0.12], fold: [0.36, 0.16], flap: [0.9, -0.1], droop: [0.62, 0.42] };
/** So far (units) she sinks before her arms leave the table. */
const DUCKED = 60;
/** Where the far edge of the table crosses her drawing. */
const TABLE_EDGE = 688;
const BODY: Record<Body, { x: number; y: number; s: number; r: number; pitch: number }> = {
  sit: { x: 0, y: 0, s: 1, r: 0, pitch: 0 }, lean: { x: 0, y: 34, s: 1.1, r: 0.02, pitch: 0.4 }, back: { x: 0, y: -8, s: 0.93, r: -0.015, pitch: -0.4 }, low: { x: 0, y: 290, s: 1, r: 0, pitch: -0.5 },
  flop: { x: -30, y: 330, s: 1.04, r: -0.2, pitch: 0.7 }, turn: { x: 0, y: 0, s: 0.98, r: 0, pitch: 0 }, gone: { x: 0, y: 40, s: 0.96, r: 0, pitch: 0 },
};

export interface LumiLight { /** 0 dark, 1 fully lit */ lit: number; /** colour of the lit side */ tint: RGB; /** light from behind */ rims: Rim[]; /** colour she sinks into in the dark */ shade: RGB }
/** Hands in front of her own face and dress: hardly any light from behind falls on their edge. */
const OVER_HERSELF: ReadonlySet<Gesture> = new Set(['kiss', 'heart', 'hush', 'cheek', 'chin', 'hide']);
export type Hands = 'cards' | 'air' | 'arms' | 'fan' | 'none' | Gesture;
/** Where her hands are when they hold cards that are not there: higher than with real ones, nothing hides them. */
const AIR = { x: 160, y: 560, r: 0.2 };
/** Her hands at the cards: how far one moves over when the other lets go, and how far both move apart to hold one big card. */
const TO_THE_MIDDLE = 30, FROM_THE_CORNERS = 40;
/** From here on a hand has left the cards: another drawing shows its arm. */
const AWAY = 0.05;
/** How long a raised arm sinks before the next pose is there (seconds), and how far (units). */
const SINKING = 0.07, LOWERED = 40;
/** A thing between her fingers (gesture `hold`): size in units of the drawing, and the point of it that she holds, 0..1. With a `cord` it dangles from there (gesture `dangle`). */
export interface Held { tex: Tex; w: number; h: number; ax: number; ay: number; r?: number; cord?: Tex }

export class Lumi {
  // springs, all in master units or radians
  /** The last place of her body before her head fell onto the table. Her arms lie there already and stay. */
  private seat = { x: 0, y: 0, s: 1, r: 0 };
  private bx = new Spring(0, 0, 120, 0.8); private by = new Spring(0, 0, 120, 0.72); private bs = new Spring(1, 1, 120, 0.8); private br = new Spring(0, 0, 110, 0.7);
  private hr = new Spring(0, 0, 90, 0.62); private yaw = new Spring(0, 0, 70, 0.75); private pitch = new Spring(0, 0, 80, 0.7); private hop = new Spring(0, 0, 210, 0.42); private squash = new Spring(0, 0, 260, 0.38);
  private ant = [0, 1, 2, 3].map((i) => new Spring(ANTS.calm[i], ANTS.calm[i], i % 2 ? 120 : 160, i % 2 ? 0.28 : 0.38));
  private ears = new Spring(0, 0, 170, 0.5); private wing = [new Spring(0.72, 0.72, 90, 0.5), new Spring(0, 0, 80, 0.55)];
  /** A step away from her chair, in units of the drawing, and how big she is from there. The endings use it to show what is behind her. */ readonly aside = { x: new Spring(0, 0, 30, 0.95), y: new Spring(0, 0, 30, 0.95), s: new Spring(1, 1, 60, 0.8) };
  private swing = new Spring(0, 0, 26, 0.32); private flap = 0; private twitch = 0;
  private eyeWas: EyeName = 'calm'; private eyeK = 1; private eyeName: EyeName = 'calm';
  private blink = 0; private blinkAt = 2; private gx = 0; private gy = 0; private pupil = new Spring(1, 1, 240, 0.5); private blushNow = 0; private wetNow = 0;
  private mouthNow: MouthShape = 'smile'; private mouthNext: MouthShape = 'smile'; private mouthK = 1; private talkNow = 0; private gapeNow = 0;
  private bodyMesh: Mesh; private faceMesh = new Mesh(FACE_BOX.w, FACE_BOX.h, 8, 6); private antMesh = [new Mesh(1, 1, 3, 14), new Mesh(1, 1, 3, 14)]; private wingMesh = [new Mesh(1, 1, 8, 8), new Mesh(1, 1, 8, 8)]; private handMesh = [new Mesh(1, 1, 2, 2), new Mesh(1, 1, 2, 2)];
  private canvas = document.createElement('canvas'); private ctx: CanvasRenderingContext2D; private faceTex: Tex; private sig = '';
  private t = 0; private showNow = 1; private last: Pose = {};
  get lastPose(): Pose { return this.last; }
  /** What the scene sets directly. */
  show = 1; talk = 0; gaze: { x: number; y: number } | null = null; /** What her own hands do just now: it draws her eyes for as long as it lasts, whatever the scene has told them. */ glance: { x: number; y: number } | null = null; blush = 0; /** A blush that fades by itself: stays while it is over 1. */ flush = 0; wet = 0; drawn: Strokes | null = null; smear = 0; mouthAlpha = 1; wear = 0; /** One closed eye opens a little (0 to 1). */ peek = 0;
  /** 0 sober, 1 so full of light that everything turns: spirals in her eyes, and she cannot sit straight. */ dizzy = 0; private dizzyNow = 0; private spin = 0;
  hands: Hands = 'arms'; /** Her folded arms leave the table, because she needs the place. */ armsUp = false; /** Her right arm writes or wipes, so it does not hang at her side. */ rightArmWorks = false; still = false; breathe = 1; /** The mouth that somebody drew for her opens, 0..1. */ gape = 0;
  /** Extra light on one part while it speaks, 0..1. */
  hot = { eyes: 0, antennae: 0, wings: 0, mouth: 0 };
  /** The green in her hair and wings, the pink in her antennae: 0 pale, 0.5 as she is painted, 1 as fresh as on her first night. Lamplight takes it, the dark gives it back, slowly enough to watch it. */
  colour = 0.5; private colourNow = 0.5; /** How much of it one can see just now. */ get green(): number { return this.colourNow; }
  /** The four rings on her wings. */ readonly wingEyes = new WingEyes();
  /** House rules that cover a part of her. */
  costume: 'mask' | 'hat' | 'blanket' | null = null; /** The neighbour's curtain around her shoulders (night 2). It goes with a mask or a hat. */ curtain = false; private drape = new Spring(0, 0, 230, 0.6); private drapeNow = 0; /** The sleep mask covers her eyes only while there are cards on the table. In between she pushes it up into her hair. */ maskDown = false;
  private fall = new Spring(0, 0, 230, 0.5); private wornNow: Lumi['costume'] = null;
  /** Night 4: she hangs from your ceiling, upside down. */ hang = 0;
  /** Night 6: the smile came off on the back of her hand. */ handSmile = 0;
  /** Where her eyes rest when no scene directs them, -1..1. The game lets them follow the pointer. */ follow: { x: number; y: number } | null = null;
  body: Body = 'sit';
  /** What her arms do on the picture just now, and in how many seconds they do what `hands` says. */ private handsNow: Hands = 'arms'; private changesIn = 0;
  /** Pictures of the gestures. They arrive after the start; until then her arms stay folded. */ readonly gestures: Partial<Record<Gesture, GestureTex>> = {}; private rise = new Spring(0, 0, 300, 0.46); private since = 0; held: Held | null = null; /** How long she has been holding it, in seconds. */ private heldFor = 0; private heldBefore: Held | null = null;
  /** How far each hand has let go of the cards to point at one of yours, 0..1. */
  readonly away: [number, number] = [0, 0];
  /** Whoever writes a long line moves along with it: so many units to the side. */ follows = 0; private followsNow = 0;
  /** 1: her hands do not close around a fan, but hold one big card at its lower corners. */ apart = 0; private apartNow = 0;
  /** Where her fingers pinch the fan, in units of the drawing: how far from the middle, how high, and how far the hands turn with the outer cards. */
  hold = { x: 56, y: 655, r: 0 }; private holdNow = { x: 56, y: 655, r: 0 };
  light: LumiLight = { lit: 1, tint: [1, 1, 1], rims: [], shade: [0.055, 0.02, 0.1] };

  constructor(private g: Gfx, readonly rig: RigFile, readonly tex: RigTex) {
    this.canvas.width = FACE_BOX.w * 3; this.canvas.height = FACE_BOX.h * 3; this.ctx = this.canvas.getContext('2d')!; this.faceTex = g.tex(this.canvas); this.bodyMesh = new Mesh(rig.body.w, rig.body.h, 26, 22);
  }
  restore(): void { this.faceTex = this.g.tex(this.canvas); this.sig = ''; }

  // ---------------------------------------------------------------- posing
  pose(p: Pose): void { this.last = { ...this.last, ...p }; if (p.blush !== undefined) this.flush = p.blush && p.blush + 0.6; else if (p.eyes === 'sad') this.flush = Math.min(this.flush, 0.45); /* nobody is sad and proud of herself */ if (p.eyes) { this.stare = !!p.stare; this.eyes(p.eyes === 'happy' && p.mouth === 'laugh' ? 'laugh' : p.eyes); } if (p.look) this.gazeBias = null; /* told where to look */ if (p.mouth) this.mouth(p.mouth); if (p.ant) this.antennae(p.ant); if (p.wings) this.wings(p.wings); if (p.body) this.sit(p.body); if (p.hands) this.hands = p.hands; else if ((isGesture(this.hands) || this.hands === 'air') && (p.eyes || p.mouth || p.body)) this.hands = 'arms'; if (this.hands === 'air') this.hold = AIR; }
  eyes(e: Eyes | EyeName): void { if (e === 'away') { this.setEye('half'); this.gazeBias = [-0.95, -0.15]; } else { this.gazeBias = null; this.setEye(e === 'calm' || e === 'soft' ? this.rest : e); } }
  /** Her resting eyes: softer when there is no mouth to soften them. */
  private get rest(): EyeName { return this.mouthNext === 'none' ? 'soft' : 'calm'; }
  private gazeBias: [number, number] | null = null;
  private setEye(n: EyeName, ms = 150): void { if (n === this.eyeName) return; this.eyeWas = this.eyeK < 0.4 ? this.eyeWas : this.eyeName; this.eyeName = n; this.eyeK = 0; this.eyeMs = ms; if (n === 'wide' || n === 'fluster') { this.squash.kick(-2.6); this.pupil.kick(-3); } }
  private eyeMs = 150;
  /** One drawn expression becomes the next behind a half-closed lid, the way it is done by hand: which one shows now, and how far the lid is down. */
  private eyeStep(): [EyeName, number] { const k = clamp(this.eyeK), a = 0.4, shut = (n: EyeName) => n === 'closed' || n === 'laugh', top = shut(this.eyeName) || shut(this.eyeWas) ? 0.96 : 0.72; return k >= 1 ? [this.eyeName, 0] : k < a ? [this.eyeWas, (k / a) * top] : [this.eyeName, top * (1 - (k - a) / (1 - a)) ** 2]; }
  mouth(m: MouthShape): void { if (m === this.mouthNext) return; this.mouthNext = m; this.mouthK = 0; if (this.eyeName === 'calm' || this.eyeName === 'soft') this.setEye(this.rest); }
  antennae(a: Ant): void { const v = ANTS[a]; v.forEach((x, i) => { this.ant[i].to = x; }); this.ears.to = a === 'ears' ? 1 : 0; if (a === 'twitch') this.twitch = 0.9; if (a === 'up') { this.ant[1].kick(-7); this.ant[3].kick(-7); } }
  /** Both antennae lean toward a point on the stage side: -1 left .. 1 right. */
  antennaeTo(x: number): void { const k = clamp(x, -1, 1); this.ears.to = 0; this.ant[0].to = 0.3 - k * 0.55; this.ant[1].to = 0.35 - k * 0.7; this.ant[2].to = 0.3 + k * 0.55; this.ant[3].to = 0.35 + k * 0.7; this.ant[1].kick(-5); this.ant[3].kick(-5); }
  wings(w: Wings): void { this.wing[0].to = WING[w][0]; this.wing[1].to = WING[w][1]; if (w === 'flap') this.flap = 0.9; if (w === 'open') this.wing[0].kick(2); }
  flutter(s = 0.6): void { this.flap = Math.max(this.flap, s); }
  shiver(s = 0.5): void { this.twitch = Math.max(this.twitch, s); }
  sit(b: Body): void { if (b !== 'turn') this.wingEyes.open = false; this.body = b; const p = BODY[b]; this.bx.to = p.x; this.by.to = p.y; this.bs.to = p.s; this.br.to = p.r; this.pitchPose = p.pitch; this.show = b === 'gone' ? 0 : 1; }
  private pitchPose = 0;
  tilt(r: number): void { this.hr.to = r; }
  jump(v = 1): void { this.hop.kick(-420 * v); this.squash.kick(3 * v); this.swing.kick(2 * v); }
  /** The chair under her has one leg that is too short. */
  rock(): void { this.rocking = 1.5; } private rocking = 0;
  nod(v = 1): void { this.pitch.kick(9 * v); }
  shake(v = 1): void { this.yaw.kick(12 * v); this.hr.kick(1.2 * v); }
  snap(): void { this.colourNow = this.colour; this.drapeNow = this.curtain ? 1 : 0; this.drape.snap(0); for (const s of [this.bx, this.by, this.bs, this.br, this.hr, this.yaw, this.pitch, this.hop, this.squash, ...this.ant, this.ears, ...this.wing, this.swing, this.pupil]) s.snap(s.to); this.eyeK = 1; this.mouthNow = this.mouthNext; this.mouthK = 1; this.showNow = this.show; this.handsNow = this.wanted; this.changesIn = 0; }
  private get wanted(): Hands { return this.armsUp && this.hands === 'arms' ? 'none' : this.hands; }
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
  /** Something has caught her eye: the pupils tighten. */
  focus(): void { this.pupil.kick(-3.4); }
  /** Joy she cannot hide: big pupils and a small hop. */
  pop(): void { this.pupil.kick(7); this.hop.kick(-120); }
  /** Wind in her hair. */
  sway(v: number): void { this.swing.kick(v); }
  /** She comes in: from the side and a little above, wings first. */
  snapIn(): void { this.by.snap(-140); this.by.to = BODY[this.body].y; this.bs.snap(0.9); this.bs.to = BODY[this.body].s; this.flap = 0.8; this.swing.kick(3); }
  get eyeNow(): EyeName { return this.eyeName; }

  // ---------------------------------------------------------------- time
  update(dt: number): void {
    this.t += dt; const t = this.t; this.apartNow = damp(this.apartNow, this.apart, 0.06, dt); this.followsNow = damp(this.followsNow, this.follows, 0.16, dt); if (this.rocking > 0) { this.rocking -= dt; this.br.to = BODY[this.body].r + (this.rocking > 0 ? 0.075 * Math.min(1, this.rocking) * (Math.sin(t * 11) > 0 ? 1 : -1) : 0); } for (const s of [this.bx, this.by, this.bs, this.br, this.hop, this.squash, this.pupil, this.aside.x, this.aside.y, this.aside.s]) s.step(dt); if (this.body !== 'flop') this.seat = this.sits;
    for (const k of ['x', 'y', 'r'] as const) this.holdNow[k] = damp(this.holdNow[k], this.hold[k], 0.09, dt);
    const own = this.glance, g = own ?? this.gaze ?? this.follow, bias = own ? null : this.gazeBias; const gx = bias ? bias[0] : g ? clamp(g.x, -1.5, 1.5) : Math.sin(t * 0.37) * 0.12, gy = bias ? bias[1] : g ? clamp(g.y, -2, 1.6) : 0.05;
    this.gx = damp(this.gx, gx, 0.045, dt); this.gy = damp(this.gy, gy, 0.045, dt);
    const idle = this.still ? 0 : 1; this.yaw.to = this.gx * 0.75 + idle * Math.sin(t * 0.43) * 0.16; this.pitch.to = this.gy * 0.7 + this.pitchPose + idle * Math.sin(t * 0.61) * 0.1;
    this.dizzyNow = damp(this.dizzyNow, this.dizzy, 0.3, dt); this.spin += dt * 2.6 * this.dizzyNow;
    if (this.dizzyNow > 0.01) { this.yaw.to += Math.sin(t * 1.5) * 0.9 * this.dizzyNow; this.pitch.to += Math.sin(t * 1.5 + 1.6) * 0.5 * this.dizzyNow; }
    this.yaw.step(dt); this.pitch.step(dt); this.hr.step(dt);
    this.changeHands(dt);
    this.wingEyes.update(dt, this.follow); this.fall.to = this.costume === 'mask' ? (this.maskDown ? 22 : -132) : 0; /* low enough to cover both eyes when she looks down */ if (this.costume !== this.wornNow) { this.wornNow = this.costume; this.fall.snap(this.still || this.showNow < 0.3 ? this.fall.to : -330); if (this.fall.x < this.fall.to) this.squash.kick(3); } this.fall.step(dt);
    if (this.curtain && this.drapeNow < 0.01) this.drape.snap(this.still || this.showNow < 0.3 ? 0 : -120); this.drapeNow = this.showNow < 0.05 ? (this.curtain ? 1 : 0) : damp(this.drapeNow, this.curtain ? 1 : 0, 0.13, dt); this.drape.to = this.curtain ? 0 : 60; this.drape.step(dt);
    this.swing.to = -this.yaw.x * 0.5 - this.bx.v * 0.002; this.swing.step(dt);
    if (this.twitch > 0) { this.twitch -= dt; if (Math.floor(t * 22) !== Math.floor((t - dt) * 22)) { const i = Math.random() < 0.5 ? 1 : 3; this.ant[i].kick((Math.random() - 0.5) * 26 * clamp(this.twitch * 2 + 0.3)); } }
    else if (idle && Math.random() < dt * 0.35) this.ant[Math.random() < 0.5 ? 1 : 3].kick((Math.random() - 0.5) * 9);
    for (const s of this.ant) s.step(dt); this.ears.step(dt); this.wing[0].step(dt); this.wing[1].step(dt); if (this.flap > 0) this.flap -= dt;
    this.eyeK += (dt * 1000) / this.eyeMs; this.mouthK += dt * 9; if (this.mouthK > 0.5) this.mouthNow = this.mouthNext;
    this.blinkAt -= dt; if (this.blinkAt < 0) { this.blinkAt = 1.6 + Math.random() * 3.6; if (Math.random() < 0.16) this.blinkAt = 0.22; this.blinkT = 0; }
    this.blinkT += dt; const b = this.blinkT; this.blink = b < 0.06 ? b / 0.06 : b < 0.1 ? 1 : b < 0.21 ? 1 - (b - 0.1) / 0.11 : 0; if (['closed', 'laugh'].includes(this.eyeName) || this.still || this.stare) this.blink = 0;
    this.flush = Math.max(0, this.flush - dt * 0.22); this.blushNow = damp(this.blushNow, Math.max(this.blush, clamp(this.flush)), 0.12, dt); this.wetNow = damp(this.wetNow, this.wet, 0.2, dt); this.talkNow = damp(this.talkNow, this.talk > 0 ? this.talk * (0.35 + 0.65 * Math.abs(Math.sin(t * 13.5) * Math.sin(t * 5.1 + 1))) : 0, 0.02, dt); this.gapeNow = damp(this.gapeNow, this.gape, 0.05, dt); this.showNow = damp(this.showNow, this.show, 0.12, dt); this.colourNow = this.showNow < 0.03 ? this.colour : damp(this.colourNow, this.colour, 1.5, dt);
  }
  private smileTex: Tex | null = null; private smileArms: Tex | null = null;
  private blinkT = 9; private stare = false;
  shut(): void { this.blinkT = 0; }
  /** 0..1: how far her mouth is open right now. */
  get talkLevel(): number { return this.talkNow; }
  /** Which mouth she is wearing, or about to wear. */
  get mouthShape(): MouthShape { return this.mouthNext; }
  /** The drawn mouth has changed: paint the face again. */
  redraw(): void { this.sig = ''; }

  // ---------------------------------------------------------------- drawing
  private face(): void {
    const glow = 1 - smooth(0.04, 0.3, this.light.lit); const [e, dip] = this.eyeStep(); const seed = this.still ? 1 : 1 + (Math.floor(this.t * 5) % 3); const mk = clamp(this.mouthK), sy = mk < 0.5 ? 1 - mk * 1.5 : 0.25 + (mk - 0.5) * 1.5;
    const f: FaceLook = { eyes: e, blink: Math.max(this.blink, dip), gx: this.gx, gy: this.gy, pupil: clamp(this.pupil.x, 0.4, 1.7), blush: this.blushNow, wet: this.wetNow, glow, seed, peek: this.peek, swirl: clamp(this.dizzyNow * 1.6 - 0.6), spin: this.spin };
    const under = this.handsNow; // what lies on her face: nothing of the eyes sticks out beside two hands, and no corner of the mouth beside one
    const covered = under === 'hide', silent = under === 'hush';
    const sig = [covered, silent, this.eyeName, clamp(this.eyeK).toFixed(2), this.blink.toFixed(2), this.gx.toFixed(2), this.gy.toFixed(2), f.pupil.toFixed(2), f.blush.toFixed(2), f.wet.toFixed(2), glow.toFixed(2), seed, this.mouthNow, mk.toFixed(2), this.talkNow.toFixed(2), this.gapeNow.toFixed(2), this.smear.toFixed(2), this.mouthAlpha.toFixed(2), this.drawn?.length ?? 0, this.peek.toFixed(2), f.swirl ? `${f.swirl.toFixed(2)}/${this.spin.toFixed(1)}` : ''].join();
    if (sig === this.sig) return; this.sig = sig; const c = this.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.canvas.width, this.canvas.height); c.setTransform(3, 0, 0, 3, -FACE_BOX.x * 3, -FACE_BOX.y * 3);
    if (covered) drawNose(c); else drawEyes(c, f); if (!silent) drawMouth(c, { shape: this.mouthNow, talk: this.talkNow, drawn: this.drawn, gape: this.gapeNow, smear: this.smear, alpha: this.mouthAlpha * (1 - glow), seed }, 1 + (1 - sy) * 0.15, sy); this.g.update(this.faceTex, this.canvas);
  }
  /** Bends any point of the master drawing the way her body is bent now. */
  readonly warp = (x: number, y: number, o: { x: number; y: number }): void => {
    const head = smooth(700, 455, y), side = (x - NECK.x) / 440, r = this.hr.x * head, c = Math.cos(r), s = Math.sin(r); let px = NECK.x + (x - NECK.x) * c - (y - NECK.y) * s, py = NECK.y + (x - NECK.x) * s + (y - NECK.y) * c;
    const near = Math.exp(-(((x - NECK.x) / 190) ** 2)) * Math.exp(-(((y - 390) / 210) ** 2)); px += this.yaw.x * (4 * head + 12 * near); py += this.pitch.x * (4 * head + 9 * near);
    const br = (this.still ? 0 : Math.sin(this.t * 1.75)) * this.breathe; py -= br * 2.6 * smooth(930, 600, y); px += br * 1.6 * side * smooth(420, 700, y) * smooth(900, 760, y);
    const loose = smooth(430, 860, y) * Math.min(1, Math.abs(side)) ** 1.3; px += loose * (this.swing.x * 26 + Math.sin(this.t * 1.35 + y * 0.011 + side * 2.2) * 3.4); py += loose * Math.cos(this.t * 1.1 + x * 0.012) * 2.2;
    o.x = px; o.y = py;
  };
  private get sits(): { x: number; y: number; s: number; r: number } { return { x: this.bx.x, y: this.by.x, s: this.bs.x, r: this.br.x }; }
  /** Her own placement in the room: feet of the picture stay behind the table. */
  matrix(cam: Mat, at = this.sits): Mat { const s = at.s * this.aside.s.x, q = this.squash.x * 0.02; return mul(cam, place(MID.x + at.x + this.aside.x.x + this.followsNow, 896 + at.y + this.aside.y.x + this.hop.x * 0.1, at.r, s * (1 + q), s * (1 - q), MID.x, 896)); }
  /** The same for her arms on the table: they do not move when her head falls onto them. */
  private armsLieAt(cam: Mat): Mat { return this.matrix(cam, this.body === 'flop' ? this.seat : undefined); }
  /** She ducks behind the table: her arms are gone from it in one cut. Nothing of her ever fades. */
  private get hasDucked(): boolean { return this.body !== 'flop' && Math.abs(this.by.x) > DUCKED; }
  /** Where a point of the drawing is on the stage right now. */
  at(cam: Mat, x: number, y: number): [number, number] { const o = { x, y }; this.warp(x, y, o); return apply(this.matrix(cam), o.x, o.y); }

  /** How the light of the room falls on her, for everything that belongs to her. */
  look(extra = 0, rimK = 1, alpha = this.showNow): { tint: RGB; flat: { color: RGB; k: number }; rims: Rim[]; alpha: number; glow: RGB; vivid: number } {
    const L = this.light; return { tint: [L.tint[0] * 0.92, L.tint[1] * 0.92, L.tint[2] * 0.92], flat: { color: L.shade, k: 0.96 * (1 - smooth(0, 0.46, L.lit)) }, rims: L.rims.map((r) => ({ ...r, k: r.k * rimK })), alpha, glow: [extra * 0.15, extra * 0.04, extra * 0.09], vivid: this.colourNow * 2 - 1 };
  }
  /** Her two wings. From behind they grow out of the middle of her back. */
  private pair(m: Mat, turned = false, alpha = this.showNow): void {
    const g = this.g, wi = clamp(Math.round(this.wear), 0, this.tex.wing.length - 1), wp = this.rig.wing[wi], wt = this.tex.wing[wi], o = { x: 0, y: 0 }, flap = this.flap > 0 ? Math.sin(this.t * 34) * 0.3 * clamp(this.flap * 3) : 0, idle = this.still ? 0 : Math.sin(this.t * 0.9) * 0.025;
    for (const k of [0, 1] as const) {
      const root = turned ? BACK_ROOT[k] : WING_ROOT[k], dir = k ? 1 : -1, open = clamp(this.wing[0].x + flap + idle, 0.12, 1.15), tilt = this.wing[1].x + flap * 0.25, /* the curled tail stays behind her hair until she opens them */ tucked = 1 - smooth(0.82, 0.98, open), mesh = this.wingMesh[k], ct = Math.cos(tilt), st = Math.sin(tilt); this.warp(root.x, root.y, o); const ox = o.x, oy = o.y;
      const spot = (u: number, v: number, q: { x: number; y: number }): void => { const lx = wp.x + u * wp.w - (wp.px ?? 0), ly = wp.y + v * wp.h - (wp.py ?? 0); const far = clamp(lx / wp.w), tuck = 1 - 0.55 * tucked * smooth(0.74, 0.86, v); const X = lx * open * tuck, Y = ly * (1 + (1 - open) * 0.05) + (1 - open) * far * -30 + Math.sin(this.t * 1.2 + far * 2) * far * 3; q.x = ox + dir * (X * ct - Y * st); q.y = oy + X * st + Y * ct; };
      mesh.deform(spot); g.mesh(wt, mesh, m, this.look(this.hot.wings, 0.8, alpha)); if (this.wingEyes.seen) this.wingEyes.draw(g, k, m, spot, { ...this.look(0, 0, alpha), rims: [] });
    }
  }
  private feelers(m: Mat, alpha = this.showNow): void {
    const g = this.g, ap = this.rig.ant, len = ap.h * 0.78, wide = ap.w, e = this.ears.x, o = { x: 0, y: 0 };
    for (const k of [0, 1] as const) {
      const root = ANT_ROOT[k], dir = k ? 1 : -1, a = this.ant[k * 2].x + (this.still ? 0 : Math.sin(this.t * 1.1 + k * 1.7) * 0.03), b = this.ant[k * 2 + 1].x, mesh = this.antMesh[k]; this.warp(root.x, root.y, o); const ox = o.x, oy = o.y, tw = this.hr.x; const n = e > 0.01 ? 24 : 6, turn = (s: number): number => a + b * s ** 1.15 + (e > 0.01 ? e * FOLD * smooth(0.42, 0.54, s) : 0);
      mesh.deform((u, v, q) => { const t = 1 - v; let x = 0, y = 0; for (let i = 0; i < n; i++) { const p = turn(((i + 0.5) / n) * t); x += (Math.sin(p) * t * len) / n; y -= (Math.cos(p) * t * len) / n; } const p = turn(t), off = (u - (ap.px ?? wide / 2) / wide) * wide; const X = dir * (x + Math.cos(p) * off), Y = y + Math.sin(p) * off; q.x = ox + X * Math.cos(tw) - Y * Math.sin(tw); q.y = oy + X * Math.sin(tw) + Y * Math.cos(tw); });
      g.mesh(this.tex.ant, mesh, m, this.look(this.hot.antennae, 0.7, alpha));
    }
  }
  /** Only what is too wide for a curtain. */
  behind(cam: Mat, alpha: number): void { const m = this.matrix(cam); if (this.costume !== 'blanket') this.pair(m, false, alpha); if (this.costume !== 'hat') this.feelers(m, alpha); }
  /** Her front while she turns her back to you: what a mirror shows. */
  image(cam: Mat): void { const was = this.body; if (was === 'turn') this.body = 'sit'; this.draw(cam); this.body = was; }
  /** Wings, antennae, body and face. Cards are drawn by the scene after this, then `front`. */
  draw(cam: Mat): void {
    if (this.showNow < 0.01) return; const g = this.g, m = this.matrix(cam), R = this.rig, T = this.tex; this.face();
    const turned = this.body === 'turn', wings = (): void => this.pair(m, turned);
    const under = this.costume; if (!turned && under !== 'blanket') wings(); if (under !== 'hat' || !T.hat) this.feelers(m);
    const dressed = (): void => { const cape = T.curtain, cp = R.curtain; if (cape && cp && this.drapeNow > 0.01 && under !== 'blanket') this.piece(cape, cp, m, this.drapeNow, 0.8, this.drape.x - (turned ? 16 : 0)); const t = under && T[under], p = under && R[under]; const a = clamp((this.fall.x + 330) / 60); if (under === 'hat' && T.shade && R.shade && !turned) this.piece(T.shade, R.shade, m, a * clamp(1 + this.fall.x / 120), 0, this.fall.x); if (t && p) this.piece(t, p, m, a, under === 'mask' ? 0.35 : 0.8, this.fall.x - (turned ? 16 : 0)); };
    if (turned) { this.piece(T.back, R.back, m); if (under !== 'blanket') wings(); if (under === 'hat' || this.drapeNow > 0.01) dressed(); return; }
    this.trunk(this.handsNow, m);
    this.faceMesh.deform((x, y, q) => this.warp(FACE_BOX.x + x, FACE_BOX.y + y, q)); const d = 1 - this.light.lit;
    g.mesh(this.faceTex, this.faceMesh, m, { alpha: this.showNow, tint: d > 0.75 ? [1.25, 1.1, 1.25] : (this.light.tint.map((v) => lerp(v, 1, 0.4) * 0.92) as RGB), glow: [this.hot.eyes * 0.12, 0, this.hot.eyes * 0.06] }); dressed(); this.over(this.handsNow, m);
  }
  /** The gesture as it can be shown now: not upside down, not before its pictures are there, and raised arms do not fit under a cape. */
  private act(h: Hands): { h: Gesture; p: GesturePieces; t: GestureTex } | null { if (!isGesture(h) || this.hang) return null; const p = this.rig.gestures?.[h], t = this.gestures[h]; return p && t && !(p.over && (this.costume === 'blanket' || this.curtain)) ? { h, p, t } : null; }
  private trunk(h: Hands, m: Mat): void {
    const G = this.act(h), lap = h === 'none' && !this.hang ? this.lap : null; if (!G && !lap) { this.piece(...this.torso(h), m); return; } if (G) this.piece(G.t.low, G.p.low, m, 1, 1, 0, 99, G.h); else this.piece(...lap!, m); this.piece(this.tex.arms, this.rig.arms, m, 1, 1, 0, CUT_ROW); /* the upper picture hides the seam and the light on it */
  }
  /** Nothing of her arms lies on the table: her sleeves hang down, and her hands are in her lap. */
  private get lap(): [Tex, Piece] | null {
    const name = this.rightArmWorks ? 'lapLeft' : 'lap';
    const tex = this.tex[name];
    const piece = this.rig[name];
    return tex && piece ? [tex, piece] : null;
  }
  private over(h: Hands, m: Mat): void {
    const G = this.act(h); if (!G) return; const part = (t?: Tex, p?: Piece): void => { if (t && p) this.piece(t, p, m, 1, OVER_HERSELF.has(G.h) ? 0.25 : 0.8, 0, 99, G.h, true, true); }; part(G.t.over, G.p.over);
    if (!this.held?.cord) this.thing(G.h, G.p, G.t, m);
  }
  /** What she holds between her fingers, and her thumb on top of it. */
  private thing(h: Gesture, p: GesturePieces, t: GestureTex, m: Mat): void {
    const q = this.held, i = p.item; if (!i || !q) return; const o = { x: i[0], y: i[1] }; live(h, this.since, this.talkNow, i[0], i[1], o); const ex = o.x - i[0], ey = o.y - i[1]; this.warp(i[0], i[1], o); const l = this.look(0, 0.6); l.vivid = 0; for (const r of l.rims) r.hard = true;
    if (q.cord) this.dangle(q, q.cord, m, o.x + ex, o.y + ey + this.rise.x, l);
    else this.g.sprite(q.tex, mul(m, place(o.x + ex, o.y + ey + this.rise.x, i[2] + (q.r ?? 0), q.w / q.tex.w, q.h / q.tex.h, q.ax * q.tex.w, q.ay * q.tex.h)), l);
    if (t.grip && p.grip) this.piece(t.grip, p.grip, m, 1, 0, 0, 99, h, true, true); // her thumb lies on it, without a second light on its edge
  }
  /** A lamp that dangles from her hand hangs in front of the table, so it is drawn after the table. */
  dangling(cam: Mat): void {
    const G = this.held?.cord && this.showNow > 0.01 && this.body !== 'turn' ? this.act(this.handsNow) : null;
    if (G) this.thing(G.h, G.p, G.t, this.matrix(cam));
  }
  /** It has just been taken, so it still swings, and never quite stops. */
  private dangle(thing: Held, cord: Tex, m: Mat, x: number, y: number, look: Draw): void {
    const s = this.heldFor;
    const turn = Math.exp(-s * 1.1) * 0.34 * Math.sin(s * 6) + 0.045 * Math.sin(s * 2.3);
    const { tex, w, h, ax } = thing;
    const top = CORD - thing.ay * h;
    const c = CORD_PICTURE;
    const rope = mul(m, place(x, y, turn, c.w / cord.w, c.h / cord.h, (c.x * cord.w) / c.w, (c.y * cord.h) / c.h));
    this.g.sprite(cord, rope, { ...look, rims: [] });
    const hanging = (dx: number, dy: number): Mat =>
      mul(m, place(x + dx, y + dy, turn, w / tex.w, h / tex.h, ax * tex.w, (-top * tex.h) / h));
    this.g.sprite(tex, hanging(6, 9), { flat: { color: [0, 0, 0], k: 1 }, alpha: 0.32 * (look.alpha ?? 1) });
    this.g.sprite(tex, hanging(0, 0), look);
  }
  private torso(h: Hands): [Tex, Piece] { const T = this.tex, R = this.rig; return (h === 'fan' || this.hang) && T.fan && R.fan ? [T.fan, R.fan] : h === 'arms' || isGesture(h) ? [T.arms, R.arms] : [T.body, R.body]; }
  /** `rows` cuts the picture off below a row of the mesh. `g`: a part of this gesture, `arm`: the raised arm itself, `whole`: all of it above the table. `sunk`: so far her shoulders have sunk behind the table. */
  private piece(t: Tex, p: Piece, m: Mat, alpha = 1, rim = 1, dy = 0, rows = 99, g?: Gesture, arm = false, whole = false, sunk = 0): void { const B = this.bodyMesh, last = (rows * B.h) / B.rows; this.bodyMesh.deform((x, y, q) => { const X = p.x + x * (p.w / B.w), Y = p.y + Math.min(y, last) * (p.h / B.h); this.warp(X, Y, q); q.y += dy; if (g) { if (arm) live(g, this.since, this.talkNow, X, Y, q); q.y += this.rise.x * (whole ? 1 : smooth(575, 690, Y)); } if (sunk && q.y < TABLE_EDGE) q.y = Math.min(q.y + sunk, TABLE_EDGE); }); const l = this.look(0, rim); l.alpha *= alpha; if (rim !== 1 && !g) l.vivid = 0; /* clothes and presents keep their colours */ if (whole) for (const r of l.rims) r.hard = true; this.g.mesh(t, this.bodyMesh, m, l); }
  /** Her folded arms lie on the table: the scene draws this after the table. */
  onTable(cam: Mat): void {
    if (this.showNow < 0.01 || this.hang || this.body === 'turn' || this.hasDucked) return; const on = (h: Hands): [Tex, Piece, Gesture | undefined] | null => { const G = this.act(h); if (G) return G.p.front && G.t.front ? [G.t.front, G.p.front, G.h] : null; return (h === 'arms' || isGesture(h)) && this.rig.front && this.tex.front ? [this.tex.front, this.rig.front, undefined] : null; }; const now = on(this.handsNow); if (!now) return; const m = this.armsLieAt(cam);
    this.piece(now[0], now[1], m, 1, 0, 0, 99, now[2], true, false, this.body === 'flop' ? Math.max(0, this.by.x - this.seat.y) : 0);
    if (this.handSmile > 0) { const f = this.handsNow === 'arms' ? 1 : 0; /* on the hand that lies folded */ const o = { x: 0, y: 0 }; this.warp(418, 674, o); this.g.sprite((this.smileArms ??= this.g.tex(smiling(false))), mul(m, place(o.x, o.y, 0, 0.5, 0.5, 70, 55)), { ...this.look(0, 0), alpha: this.showNow * f * this.handSmile, rims: [] }); }
    const cape = this.costume === 'blanket' ? { p: this.rig.blanket2, t: this.tex.blanket2, a: clamp((this.fall.x + 330) / 60), y: this.fall.x } : { p: this.rig.curtain2, t: this.tex.curtain2, a: this.drapeNow, y: this.drape.x }; if (cape.p && cape.t && cape.a > 0.01) this.piece(cape.t, cape.p, m, cape.a, 0, cape.y);
  }
  /**
   * Both arms lie on the table, her hands close around the lower end of a fan. The scene draws them twice, after the table:
   * `behind` her cards the whole arms, and before them once more what is nearer to you, forearms and hands.
   * If one hand has something else to do, the other one moves to the middle of the fan. One big card is held at its corners.
   */
  armsAtCards(cam: Mat, behind: boolean): void {
    if (this.handsNow !== 'cards' || this.showNow < 0.01 || this.hang || this.body === 'turn') return;
    if (this.hasDucked) return;
    (behind ? (['cardsL', 'cardsR'] as const) : (['nearL', 'nearR'] as const)).forEach((name, side) => {
      const piece = this.rig[name];
      const tex = this.tex[name];
      if (!piece || !tex || this.away[side] > AWAY) return;
      const outwards = side ? 1 : -1;
      const aside = outwards * (FROM_THE_CORNERS * this.apartNow - TO_THE_MIDDLE * this.away[1 - side]);
      this.piece(tex, piece, mul(this.armsLieAt(cam), place(aside, 0)), 1, 0);
    });
  }
  /** Hands and cuffs, over the cards. dx and dy move them with the fan (master units). */
  front(cam: Mat): void {
    if ((this.hands !== 'cards' && this.hands !== 'air') || this.showNow < 0.01 || this.body === 'turn') return; const m = this.matrix(cam); const o = { x: 0, y: 0 };
    ([['handL', -1], ['handR', 1]] as const).forEach(([n, dir], k) => { const p = this.rig[n], h = this.holdNow, alone = this.away[1 - k], px = MID.x + dir * 56, hx = MID.x + dir * lerp(h.x, 26, alone * 0.7), hy = h.y; this.warp(p.x + p.w / 2, p.y + p.h / 2, o); const sx = o.x - (p.x + p.w / 2), sy = o.y - (p.y + p.h / 2), a = dir * h.r * (1 - alone), ca = Math.cos(a), sa = Math.sin(a); const put = (x: number, y: number): [number, number] => [hx + (x - px) * ca - (y - 655) * sa + sx, hy + (x - px) * sa + (y - 655) * ca + sy]; this.handMesh[k].deform((u, v, q) => { [q.x, q.y] = put(p.x + u * p.w, p.y + v * p.h); }); const l = this.look(); l.alpha *= 1 - this.away[k]; this.g.mesh(this.tex[n], this.handMesh[k], m, l); if (k === 0 && this.handSmile > 0) this.g.mesh((this.smileTex ??= this.g.tex(smiling(true))), this.handMesh[k], m, { ...l, alpha: l.alpha * this.handSmile, rims: [] }); });
  }
}

/** Night 6, from then on: what the smile looks like on the hand it came off on. Over the hand at the cards (as big as that picture), or small, for the folded arms. The lines of the hand that were in its way are gone. */
function smiling(cards: boolean): HTMLCanvasElement {
  const e = document.createElement('canvas'); [e.width, e.height] = cards ? [332, 564] : [140, 110]; const c = e.getContext('2d')!, skin = (...p: [number, number][]): void => shape(c, p, '#fefefe', false);
  if (cards) skin([160, 85], [180, 88], [216, 88], [240, 85], [249, 89], [247, 102], [216, 103], [180, 101], [161, 91]); else skin([60, 12], [84, 8], [100, 20], [122, 40], [126, 66], [112, 78], [80, 80], [66, 74], [62, 50]);
  if (cards) c.translate(199, 89); else c.translate(84, 48); const w = cards ? 1 : 0.82; lips(c, 'smile', 0, 0, w, w * 1.15, 0.1); return e;
}
