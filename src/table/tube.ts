/**
 * The neon tube over her head, where both ends of the string meet.
 * The more light she has in there, the further it glows.
 */
import { INK } from '../art/brush.ts';
import { clamp, damp, lerp } from '../engine/ease.ts';
import { Mesh, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import type { Scenery } from '../scenes/world.ts';

const LEFT = 636;
const RIGHT = 1284;
/** Height of its middle. Both ends hang a little lower. */
const TOP = 26;
const BOW = 12;
const THICKNESS = 30;
const SHINE = 170;

const PINK: RGB = [1, 0.2, 0.5];
const GOLD: RGB = [1, 0.66, 0.14];

/** Everything is painted as a straight strip and bent afterwards. */
const STRIP = { length: 1296, thickness: 96, columns: 32 } as const;
/** Clips that hold the tube. From each of them on she looks a little dizzier. */
const CLIPS = [0.3, 0.6, 0.85];

export class HeadTube implements Scenery {
  /** How full her head is: 1 is all she can take. */
  fill = 0;
  private lit = 0;
  /** A push of light, for a moment. */
  private surge = 0;
  private time = 0;
  private readonly mesh = new Mesh(1, 1, STRIP.columns, 1);
  private readonly glass: Tex;
  private readonly light: Tex;
  private readonly shine: Tex;

  constructor(private readonly gfx: Gfx) {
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
    this.surge = Math.max(0, this.surge - dt * 1.6);
  }

  draw(view: Mat): void {
    const { gfx, mesh } = this;
    this.bend(1, THICKNESS);
    gfx.mesh(this.glass, mesh, view);
    const full = clamp(this.lit);
    if (full < 0.004) return;
    const color = this.lit >= 1 ? GOLD : PINK;
    const flicker = 0.94 + 0.04 * Math.sin(this.time * 7.3) + 0.02 * Math.sin(this.time * 31);
    const strength = flicker + this.surge * 0.8;
    this.bend(full, SHINE);
    gfx.mesh(this.shine, mesh, view, {
      tint: color,
      alpha: 0.55 * strength,
      blend: 'add',
      uv: [0, 0, full, 1],
    });
    this.bend(full, THICKNESS);
    gfx.mesh(this.light, mesh, view, {
      tint: lighter(color, 0.25 + this.surge * 0.5),
      glow: scaled(color, 0.45 * strength),
      uv: [0, 0, full, 1],
    });
  }

  /** Bends the strip into the first `part` of the tube. */
  private bend(part: number, thickness: number): void {
    this.mesh.deform((u, v, out) => {
      const along = u * part;
      const fromMiddle = along * 2 - 1;
      out.x = lerp(LEFT, RIGHT, along);
      out.y = TOP + BOW * fromMiddle * fromMiddle + (v - 0.5) * thickness;
    });
  }
}

const lighter = (color: RGB, k: number): RGB => color.map((v) => lerp(v, 1, clamp(k))) as RGB;
const scaled = (color: RGB, k: number): RGB => color.map((v) => v * k) as RGB;

function strip(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = STRIP.length;
  canvas.height = STRIP.thickness;
  return [canvas, canvas.getContext('2d')!];
}

/** The tube without light: ink on both sides, dark glass, and the clips that hold it on the wall. */
function paintGlass(): HTMLCanvasElement {
  const [canvas, ctx] = strip();
  const { length, thickness } = STRIP;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, length, thickness);
  ctx.fillStyle = '#3a2465';
  ctx.fillRect(10, 20, length - 20, thickness - 40);
  ctx.fillStyle = '#6a4aa8';
  ctx.fillRect(16, 28, length - 32, 9);
  ctx.fillStyle = INK;
  for (const at of CLIPS) ctx.fillRect(length * at - 5, 0, 10, thickness);
  return canvas;
}

/** The burning gas in the tube: almost white in the middle. */
function paintLight(): HTMLCanvasElement {
  const [canvas, ctx] = strip();
  const { length, thickness } = STRIP;
  const gas = ctx.createLinearGradient(0, 14, 0, thickness - 14);
  gas.addColorStop(0, 'rgba(255,255,255,0)');
  gas.addColorStop(0.16, 'rgba(210,210,210,1)');
  gas.addColorStop(0.5, 'rgba(255,255,255,1)');
  gas.addColorStop(0.84, 'rgba(210,210,210,1)');
  gas.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gas;
  ctx.fillRect(0, 0, length, thickness);
  return canvas;
}

/** The glow around it, on the wall. */
function paintShine(): HTMLCanvasElement {
  const [canvas, ctx] = strip();
  const { length, thickness } = STRIP;
  const shine = ctx.createLinearGradient(0, 0, 0, thickness);
  for (const [at, alpha] of [
    [0, 0],
    [0.25, 0.12],
    [0.5, 0.75],
    [0.75, 0.12],
    [1, 0],
  ]) {
    shine.addColorStop(at, `rgba(255,255,255,${alpha})`);
  }
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, length, thickness);
  return canvas;
}
