/**
 * The neon tube over her head, where both ends of the string meet.
 * The more light she has in there, the further it glows. Once it is full it starts again in the next colour,
 * up to twice as much as she can take, three times, five times and so on.
 */
import { INK } from '../art/brush.ts';
import { clamp, damp, lerp } from '../engine/ease.ts';
import { Mesh, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import { OVERLOAD_STEPS } from '../rules/night.ts';
import type { Scenery } from '../scenes/world.ts';

const LEFT = 620;
const RIGHT = 1300;
/** Height of its middle; both ends hang a little lower. The camera sits low, which moves the wall down by about 38. */
const TOP = -11;
const BOW = 12;
const THICKNESS = 30;
const SHINE = 170;
/** So far up nobody sees it. */
const ABOVE_THE_STAGE = 90;

/** One colour for every time the tube is filled. After the last one it begins again with the first. */
const COLOURS: readonly RGB[] = [
  [1, 0.2, 0.5],
  [1, 0.66, 0.14],
  [0.36, 1, 0.62],
  [0.3, 0.72, 1],
  [0.74, 0.42, 1],
];
/** Where the tube is full, in times of what she can take. */
const FULL_AT: readonly number[] = [0, 1, ...OVERLOAD_STEPS];

/** Everything is painted as a straight strip and bent afterwards. */
const STRIP = { length: 1296, thickness: 96, columns: 32 } as const;
/** Clips that hold the tube. From each of them on she looks a little dizzier. */
const CLIPS = [0.3, 0.6, 0.85];

export class HeadTube implements Scenery {
  /** How much light is in her head: 1 is all she can take. */
  fill = 0;
  /** How much it would be if you flipped the switch now. */
  promise = 0;
  /** 1 as long as there is power. */
  power = 1;
  /** 1 = in its place, 0 = not there yet: in the first night of all it comes down later (lessons/arrivals.ts). */
  hung = 1;
  private powerNow = 1;
  private lit = 0;
  private promised = 0;
  /** A push of light, for a moment. */
  private surge = 0;
  private time = 0;
  private readonly mesh = new Mesh(1, 1, STRIP.columns, 1);
  /** The dark inside of the tube, and the glass with its ink that lies over the light. */
  private readonly back: Tex;
  private readonly glass: Tex;
  private readonly light: Tex;
  private readonly shine: Tex;

  constructor(private readonly gfx: Gfx) {
    this.back = gfx.tex(paintBack(), true);
    this.glass = gfx.tex(paintGlass(), true);
    this.light = gfx.tex(paintLight(), true);
    this.shine = gfx.tex(paintShine(), true);
  }

  /** The light jumps up, for example when the switch goes down. */
  flash(): void {
    this.surge = 1;
  }

  update(dt: number): void {
    this.time += dt;
    this.lit = damp(this.lit, this.fill, 0.05, dt);
    this.promised = damp(this.promised, this.promise, 0.08, dt);
    this.surge = Math.max(0, this.surge - dt * 1.6);
    this.powerNow = damp(this.powerNow, this.power, 0.02, dt);
  }

  draw(view: Mat): void {
    if (!this.hung) return;
    const { gfx, mesh } = this;
    this.bend(1, THICKNESS);
    gfx.mesh(this.back, mesh, view);
    this.drawPromise(view);
    for (const { part, colour } of layersOf(this.lit)) this.drawLight(view, part, colour);
    this.bend(1, THICKNESS);
    gfx.mesh(this.glass, mesh, view);
  }

  /** The charge that waits at the switch: a faint light that breathes, and faster as soon as it is enough. */
  private drawPromise(view: Mat): void {
    if (this.promised <= this.lit + 0.004) return;
    const { gfx, mesh } = this;
    const isEnough = this.promise >= 1;
    const breath = 0.5 + 0.5 * Math.sin(this.time * (isEnough ? 7 : 3.4));
    for (const { part, colour } of layersOf(this.promised)) {
      this.bend(part, THICKNESS);
      gfx.mesh(this.light, mesh, view, {
        tint: scaled(colour, (0.42 + 0.3 * breath) * this.powerNow),
        uv: [0, 0, part, 1],
      });
    }
  }

  private drawLight(view: Mat, full: number, color: RGB): void {
    if (full < 0.004) return;
    const { gfx, mesh } = this;
    const flicker = 0.94 + 0.04 * Math.sin(this.time * 7.3) + 0.02 * Math.sin(this.time * 31);
    const strength = (flicker + this.surge * 0.8) * this.powerNow;
    this.bend(full, SHINE);
    gfx.mesh(this.shine, mesh, view, { tint: color, alpha: 0.55 * strength, blend: 'add' });
    this.bend(full, THICKNESS);
    gfx.mesh(this.light, mesh, view, {
      tint: scaled(lighter(color, 0.25 + this.surge * 0.5), lerp(0.25, 1, this.powerNow)),
      glow: scaled(color, 0.45 * strength),
      uv: [0, 0, full, 1],
    });
  }

  /** Bends the strip into the first `part` of the tube. */
  private bend(part: number, thickness: number): void {
    const top = TOP - (1 - this.hung) * ABOVE_THE_STAGE;
    this.mesh.deform((u, v, out) => {
      const along = u * part;
      const fromMiddle = along * 2 - 1;
      out.x = lerp(LEFT, RIGHT, along);
      out.y = top + BOW * fromMiddle * fromMiddle + (v - 0.5) * thickness;
    });
  }
}

interface Layer {
  /** How much of the tube it fills. */
  part: number;
  colour: RGB;
}

/** The light that runs through the tube now, and below it the one that has filled it before. */
function layersOf(times: number): Layer[] {
  const layer = FULL_AT.findLastIndex((full) => times >= full);
  const next = FULL_AT[layer + 1] ?? Infinity;
  const part = clamp((times - FULL_AT[layer]) / (next - FULL_AT[layer]));
  const running: Layer = { part, colour: COLOURS[layer % COLOURS.length] };
  if (layer === 0) return [running];
  return [{ part: 1, colour: COLOURS[(layer - 1) % COLOURS.length] }, running];
}

const lighter = (color: RGB, k: number): RGB => color.map((v) => lerp(v, 1, clamp(k))) as RGB;
const scaled = (color: RGB, k: number): RGB => color.map((v) => v * k) as RGB;

function strip(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = STRIP.length;
  canvas.height = STRIP.thickness;
  return [canvas, canvas.getContext('2d')!];
}

/** The shape of the tube: a long pill. */
function pill(ctx: CanvasRenderingContext2D, inset: number): void {
  const { length, thickness } = STRIP;
  ctx.beginPath();
  ctx.roundRect(inset, inset, length - inset * 2, thickness - inset * 2, thickness);
}

function paintBack(): HTMLCanvasElement {
  const [canvas, ctx] = strip();
  pill(ctx, 8);
  ctx.fillStyle = '#241540';
  ctx.fill();
  return canvas;
}

/** Ink around the tube, a thin reflection on the glass, black ends and the clips that hold it on the wall. */
function paintGlass(): HTMLCanvasElement {
  const [canvas, ctx] = strip();
  const { length, thickness } = STRIP;
  ctx.save();
  pill(ctx, 6);
  ctx.clip();
  ctx.fillStyle = 'rgba(226, 208, 255, 0.4)';
  ctx.fillRect(30, 24, length - 60, 8);
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, 30, thickness);
  ctx.fillRect(length - 30, 0, 30, thickness);
  for (const at of CLIPS) ctx.fillRect(length * at - 5, 0, 10, thickness);
  ctx.restore();
  pill(ctx, 8);
  ctx.lineWidth = 15;
  ctx.strokeStyle = INK;
  ctx.stroke();
  return canvas;
}

/** The burning gas in the tube: almost white in the middle. */
function paintLight(): HTMLCanvasElement {
  const [canvas, ctx] = strip();
  const { length, thickness } = STRIP;
  const gas = ctx.createLinearGradient(0, 8, 0, thickness - 8);
  gas.addColorStop(0, 'rgba(255,255,255,0)');
  gas.addColorStop(0.16, 'rgba(210,210,210,1)');
  gas.addColorStop(0.5, 'rgba(255,255,255,1)');
  gas.addColorStop(0.84, 'rgba(210,210,210,1)');
  gas.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gas;
  ctx.fillRect(0, 0, length, thickness);
  return canvas;
}

/** The glow around it, on the wall. It is soft on all four sides. */
function paintShine(): HTMLCanvasElement {
  const [canvas, ctx] = strip();
  const { length, thickness } = STRIP;
  const pixels = ctx.createImageData(length, thickness);
  for (let y = 0; y < thickness; y++) {
    const across = 1 - Math.abs((y / (thickness - 1)) * 2 - 1);
    for (let x = 0; x < length; x++) {
      const toTheEnd = Math.min(1, Math.min(x, length - 1 - x) / 90);
      const k = across * across * Math.sqrt(toTheEnd);
      pixels.data.set([255, 255, 255, Math.round(200 * k)], (y * length + x) * 4);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}
