/** She has flopped onto the table and sleeps there: one painting, her own wings, antennae and mouth, and the z's of her snore. */
import { drawMouth } from '../art/face.ts';
import { texture } from '../art/load.ts';
import type { Lumi } from '../art/lumi.ts';
import { Spring, smooth } from '../engine/ease.ts';
import { mul, place, type Mat, type Tex } from '../engine/gfx.ts';
import type { Game } from '../game.ts';
import type { Sleeping } from '../scenes/world.ts';
import { Snore, paintLetter } from './snore.ts';

const PICTURE = 'table/asleep.webp';
/** Where the painting lies. `foot` is the point in it that touches the edge of the table. */
const PLACE = { x: 960, y: 822, scale: 0.8, foot: [1008, 836] } as const;

/** From here on everything is measured in pixels of the painting. Turned means radians from straight up. */
const ANTENNAE = [
  { x: 628, y: 248, turned: -1.01, size: 0.75 },
  { x: 926, y: 126, turned: 0.1, size: 0.75 },
] as const;
const WINGS = [
  { x: 840, y: 500, side: -1, turned: 0.34 },
  { x: 1160, y: 470, side: 1, turned: 0.3 },
] as const;
/** How many of these pixels one unit of her puppet has. */
const UNIT = 1.55;
/** Her head comes down from a little higher up: so much is the painting stretched at first. 1 is as flat as at the landing. */
const STRETCHED = -0.55;
/** How far her wings are open while she sleeps, 0..1. */
const OPEN = 0.92;
const MOUTH = { x: 976, y: 611, turned: -0.68, size: 1.55 } as const;
const FACE = { x: 926, y: 592, radius: 180 } as const;

/** The same as in the recording of her snore (public/audio/amb/asleep), so that one sees what one hears. */
const BREATH_SECONDS = 4.2;
/** There the middle of her first breath comes so many seconds after the fall. */
const FIRST_BREATH = 0.93;

/** She throws a flat shadow on the table: the painting once more from its line `from` on, black, and moved a little. */
const SHADOW = { from: 836, x: -4, y: 17, alpha: 0.32 } as const;

/** Her mouth is painted apart, because it may be the one that you have drawn. The box is in units of her puppet. */
const LIPS = { x: 496, y: 411, w: 140, h: 90, pixels: 3, middle: [566, 456] } as const;
/** While she talks in her sleep her lips part for every word, so many seconds long. */
const WORD_SECONDS = 0.13;

/** They are loaded once, for the table and for the collection. */
let pictures: Promise<[painting: Tex, letter: Tex]> | null = null;

export class Sleeper implements Sleeping {
  private readonly squash = new Spring(0, 0, 210, 0.32);
  private readonly antennae = ANTENNAE.map(() => new Spring(0, 0, 130, 0.24));
  private readonly flutter = new Spring(0, 0, 190, 0.2);
  private readonly snore: Snore;
  private time = 0;
  /** Her head is on its way down: how long that takes, and how much of it is left, in seconds. */
  private readonly way = { seconds: 0, left: 0 };
  private readonly lips = document.createElement('canvas');
  private readonly lipsTex: Tex;
  /** How much longer her lips are parted, in seconds. */
  private word = 0;
  private isParted = false;

  private constructor(
    private readonly g: Game,
    private readonly painting: Tex,
    letter: Tex,
  ) {
    this.snore = new Snore(g.gfx, letter);
    this.lips.width = LIPS.w * LIPS.pixels;
    this.lips.height = LIPS.h * LIPS.pixels;
    this.lipsTex = g.gfx.tex(this.lips, true);
  }

  static async load(g: Game): Promise<Sleeper> {
    pictures ??= Promise.all([texture(g.gfx, PICTURE), paintLetter(g.gfx)]);
    return new Sleeper(g, ...(await pictures));
  }

  private get lumi(): Lumi {
    return this.g.world.lumi;
  }

  /** Her head tips forward, over the edge of the table, and lands on her arms after so many seconds. */
  tipOver(seconds: number): void {
    this.g.world.asleep = this;
    Object.assign(this.way, { seconds, left: seconds });
    this.squash.x = STRETCHED;
    this.snore.clear();
    this.paintLips(false);
  }

  /** Down she comes. */
  fallAsleep(): void {
    this.g.world.asleep = this;
    this.way.left = 0;
    this.squash.x = 1;
    this.time = -FIRST_BREATH;
    this.g.snd.ambience('asleep', undefined, 0.3); // goes on if it can be heard already
    this.snore.clear();
    this.paintLips(false);
    this.stir();
  }

  /** She sits in her chair again. */
  wakeUp(): void {
    if (this.g.world.asleep !== this) return;
    this.g.world.asleep = null;
    this.lumi.snapIn();
  }

  /** She dreams something: a twitch, and for a moment she does not snore. */
  stir(): void {
    this.antennae[0].kick(-3.4);
    this.antennae[1].kick(2.6);
    this.flutter.kick(3);
    this.snore.pause();
  }

  /** One word of what she says in her sleep. */
  mumble(): void {
    this.word = WORD_SECONDS;
    this.snore.pause();
  }

  /** A point of the painting on the stage. Her words come from there. */
  get mouth(): [x: number, y: number] {
    const { x, y, scale, foot } = PLACE;
    return [x + (MOUTH.x - foot[0]) * scale, y + (MOUTH.y - foot[1]) * scale];
  }

  /** Where no dust may float (world.ts). */
  get face(): [x: number, y: number, radius: number] {
    const { x, y, scale, foot } = PLACE;
    return [x + (FACE.x - foot[0]) * scale, y + (FACE.y - foot[1]) * scale, FACE.radius * scale];
  }

  update(dt: number): void {
    this.time += dt;
    this.comeDown(dt);
    this.flutter.step(dt);
    for (const antenna of this.antennae) antenna.step(dt);
    this.snore.update(dt);
    this.word -= dt;
    const isParted = this.word > 0;
    if (isParted !== this.isParted) this.paintLips(isParted);
  }

  /** Faster and faster until she lands. After that her cheeks spring back. */
  private comeDown(dt: number): void {
    const { way, squash } = this;
    if (way.left <= 0) return void squash.step(dt);
    way.left = Math.max(0, way.left - dt);
    const part = 1 - way.left / way.seconds;
    squash.x = STRETCHED * (1 - part * part);
  }

  private paintLips(isParted: boolean): void {
    this.isParted = isParted;
    const { x, y, pixels } = LIPS;
    const ctx = this.lips.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.lips.width, this.lips.height);
    ctx.setTransform(pixels, 0, 0, pixels, -x * pixels, -y * pixels);
    const { drawn } = this.lumi;
    drawMouth(ctx, { shape: 'smile', talk: isParted ? 0.4 : 0, drawn, seed: isParted ? 2 : 1 });
    this.g.gfx.update(this.lipsTex, this.lips);
  }

  /** -1 all air out, 1 all air in. */
  private get breath(): number {
    return Math.sin((this.time / BREATH_SECONDS) * Math.PI * 2);
  }

  /** The painting's own pixels, on the stage. */
  private paintingAt(view: Mat): Mat {
    const { x, y, scale, foot } = PLACE;
    const flat = this.squash.x;
    const wide = scale * (1 + 0.12 * flat);
    const high = scale * (1 - 0.3 * flat + 0.009 * this.breath);
    return mul(view, place(x, y, 0, wide, high, foot[0], foot[1]));
  }

  drawBehind(view: Mat): void {
    const at = this.paintingAt(view);
    const tex = this.lumi.tex.wing;
    const { w, px = 0, py = 0 } = this.lumi.rig.wing;
    const inFile = tex.w / w;
    const size = UNIT / inFile;
    const open = OPEN + 0.025 * this.breath + 0.12 * this.flutter.x;
    for (const { x, y, side, turned } of WINGS) {
      const turn = side * (turned - 0.03 * this.breath - 0.1 * this.flutter.x);
      const wing = place(x, y, turn, side * open * size, size, px * inFile, py * inFile);
      this.g.gfx.sprite(tex, mul(at, wing), this.lumi.look(0, 0.8));
    }
  }

  draw(view: Mat): void {
    const at = this.paintingAt(view);
    this.drawShadow(at);
    this.antennae.forEach((spring, i) => this.drawAntenna(at, ANTENNAE[i], spring.x));
    this.g.gfx.sprite(this.painting, at, this.lumi.look(0, 0.7));
    this.drawLips(at);
    this.snore.draw(at, this.lumi.look().tint);
  }

  private drawShadow(at: Mat): void {
    const { from, x, y, alpha } = SHADOW;
    const above = from / this.painting.h;
    const part = mul(at, place(x, from + y, 0, 1, 1 - above, 0, 0));
    this.g.gfx.sprite(this.painting, part, {
      uv: [0, above, 1, 1],
      flat: { color: [0, 0, 0], k: 1 },
      alpha,
    });
  }

  /** In the dark one sees nothing of them, as always. */
  private drawLips(at: Mat): void {
    const { x, y, turned, size } = MOUTH;
    const { middle, pixels } = LIPS;
    const k = size / pixels;
    const lips = place(x, y, turned, k, k, (middle[0] - LIPS.x) * pixels, (middle[1] - LIPS.y) * pixels);
    const alpha = smooth(0.04, 0.3, this.lumi.light.lit);
    this.g.gfx.sprite(this.lipsTex, mul(at, lips), { tint: this.lumi.look().tint, alpha });
  }

  private drawAntenna(at: Mat, { x, y, turned, size }: (typeof ANTENNAE)[number], bent: number): void {
    const { ant } = this.lumi.tex;
    const { w, px = w / 2 } = this.lumi.rig.ant;
    const inFile = ant.w / w;
    const turn = turned + 0.16 * bent + 0.03 * Math.sin(this.time * 0.9 + x);
    const k = (UNIT * size) / inFile;
    const antenna = place(x, y, turn, k, k, px * inFile, ant.h - 4);
    this.g.gfx.sprite(ant, mul(at, antenna), this.lumi.look(0, 0.7));
  }
}
