/** She has flopped onto the table and sleeps there: one painting, her own wings and antennae, and a bubble at her nose. */
import { INK, stroke } from '../art/brush.ts';
import { texture } from '../art/load.ts';
import type { Lumi } from '../art/lumi.ts';
import { Spring, clamp, lerp } from '../engine/ease.ts';
import { mul, place, type Gfx, type Mat, type Tex } from '../engine/gfx.ts';
import type { Game } from '../game.ts';
import type { Sleeping } from '../scenes/world.ts';

const PICTURE = 'table/asleep.webp';
/** Where the painting lies. `foot` is the point in it that touches the edge of the table. */
const PLACE = { x: 960, y: 822, scale: 0.8, foot: [1008, 858] } as const;

/** From here on everything is measured in pixels of the painting. Turned means radians from straight up. */
const ANTENNAE = [
  { x: 628, y: 248, turned: -1.01, size: 0.62 },
  { x: 754, y: 164, turned: -0.45, size: 0.62 },
] as const;
const WINGS = [
  { x: 840, y: 500, side: -1, turned: 0.34 },
  { x: 1160, y: 470, side: 1, turned: 0.3 },
] as const;
/** How many of these pixels one unit of her puppet has. */
const UNIT = 1.55;
/** How far her wings are open while she sleeps, 0..1. */
const OPEN = 0.92;
const NOSE = { x: 930, y: 612 } as const;
const BUBBLE = { smallest: 9, largest: 50, seconds: 2.2 } as const;

/** The same as in the recording of her snore (public/audio/amb/asleep), so that one sees what one hears. */
const BREATH_SECONDS = 4.2;
/** There the middle of her first breath comes so many seconds after the fall. */
const FIRST_BREATH = 0.93;

/** They are loaded once, for the table and for the collection. */
let pictures: Promise<[painting: Tex, bubble: Tex]> | null = null;

export class Sleeper implements Sleeping {
  private readonly squash = new Spring(0, 0, 210, 0.32);
  private readonly antennae = ANTENNAE.map(() => new Spring(0, 0, 130, 0.24));
  private readonly flutter = new Spring(0, 0, 190, 0.2);
  /** 0 just popped, 1 grown. */
  private bubble = 0;
  private time = 0;

  private constructor(
    private readonly g: Game,
    private readonly painting: Tex,
    private readonly bubbleTex: Tex,
  ) {}

  static async load(g: Game): Promise<Sleeper> {
    pictures ??= Promise.all([texture(g.gfx, PICTURE), paintBubble(g.gfx)]);
    return new Sleeper(g, ...(await pictures));
  }

  private get lumi(): Lumi {
    return this.g.world.lumi;
  }

  /** Down she comes. */
  fallAsleep(): void {
    this.g.world.asleep = this;
    this.squash.x = 1;
    this.time = -FIRST_BREATH;
    this.g.snd.ambience('asleep', undefined, 0.3); // goes on if it can be heard already
    this.bubble = 0;
    this.stir();
  }

  /** She sits in her chair again. */
  wakeUp(): void {
    if (this.g.world.asleep !== this) return;
    this.g.world.asleep = null;
    this.lumi.snapIn();
  }

  /** She dreams something: a twitch, and the bubble at her nose bursts. */
  stir(): void {
    this.antennae[0].kick(-3.4);
    this.antennae[1].kick(2.6);
    this.flutter.kick(3);
    this.bubble = 0;
  }

  /** A point of the painting on the stage. Her words come from there. */
  get mouth(): [x: number, y: number] {
    const { x, y, scale, foot } = PLACE;
    return [x + (976 - foot[0]) * scale, y + (611 - foot[1]) * scale];
  }

  update(dt: number): void {
    this.time += dt;
    this.squash.step(dt);
    this.flutter.step(dt);
    for (const antenna of this.antennae) antenna.step(dt);
    this.bubble = Math.min(1, this.bubble + dt / BUBBLE.seconds);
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
    const tex = this.lumi.tex.wing[0];
    const { w, px = 0, py = 0 } = this.lumi.rig.wing[0];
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
    this.antennae.forEach((spring, i) => this.drawAntenna(at, ANTENNAE[i], spring.x));
    this.g.gfx.sprite(this.painting, at, this.lumi.look(0, 0.7));
    this.drawBubble(at);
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

  /** It grows while the air goes out and shrinks while it comes in. */
  private drawBubble(at: Mat): void {
    const { smallest, largest } = BUBBLE;
    const { tint } = this.lumi.look();
    const size = lerp(smallest, largest, 0.5 - 0.5 * this.breath) * clamp(this.bubble * 1.4 - 0.4);
    if (size < 1) return;
    const k = size / (this.bubbleTex.w / 2 - 6);
    const middle = place(
      NOSE.x - 0.45 * size,
      NOSE.y + 0.9 * size,
      0,
      k,
      k,
      this.bubbleTex.w / 2,
      this.bubbleTex.h / 2,
    );
    this.g.gfx.sprite(this.bubbleTex, mul(at, middle), { tint });
  }
}

/** A thin bubble with a rough ink line and two lights on it. */
function paintBubble(gfx: Gfx): Tex {
  const size = 132;
  const middle = size / 2;
  const radius = middle - 6;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'rgba(206, 232, 255, 0.42)';
  ctx.beginPath();
  ctx.arc(middle, middle, radius, 0, Math.PI * 2);
  ctx.fill();
  const arc = (r: number, from: number, to: number, width: number): [number, number, number][] =>
    Array.from({ length: 25 }, (_, i) => {
      const angle = lerp(from, to, i / 24);
      const swell = 0.6 + 0.4 * Math.sin((i / 24) * Math.PI);
      return [middle + r * Math.cos(angle), middle + r * Math.sin(angle), width * swell];
    });
  stroke(ctx, arc(radius, -0.4, Math.PI * 2 - 0.3, 6), INK, 0.3, 5);
  stroke(ctx, arc(radius * 0.68, 3.5, 4.5, 9), '#ffffff', 0.2, 6);
  stroke(ctx, arc(radius * 0.68, 0.7, 1.05, 6), '#ffffff', 0.2, 7);
  return gfx.tex(canvas, true);
}
