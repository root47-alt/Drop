import type { SleeveEnd } from '../art/bighands.ts';
import { shape, stroke } from '../art/brush.ts';
import type { Lumi } from '../art/lumi.ts';
import { clamp, lerp, smooth } from '../engine/ease.ts';
import { Mesh, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import { canvas } from './slate.ts';

/** Which of her arms, as the player sees it: 1 right, -1 left. */
export type Side = 1 | -1;

const WHITE_FOLD = '#f4f0f6';
const PINK_FOLD = '#e2569a';

/** Where an arm comes out of the black of her dress, in her own units, counted from the middle of her body. */
const SHOULDER = { x: 204, y: 655 };
const WIDTH = 158;

/** Its upper end fades into the dress. That part keeps its length however long the arm is: so many pixels behind and before the shoulder. */
const SOFT = { behind: 70, before: 26 };
/** How much of the picture shows it. */
const SOFT_PART = 0.17;

/** How far the arm hangs through, as a part of its length. */
const SAG = 0.07;

const COLUMNS = 4;
const ROWS = 40;

/** The black puffy sleeve between her shoulder and a painted hand. */
export class Sleeve {
  private readonly silk: Tex;
  private readonly mesh = new Mesh(1, 1, COLUMNS, ROWS);

  private readonly gfx: Gfx;
  private readonly lumi: Lumi;

  constructor(gfx: Gfx, lumi: Lumi) {
    this.gfx = gfx;
    this.lumi = lumi;
    this.silk = gfx.tex(silk(), true);
  }

  /** `cam` is the camera for her. The sleeve goes over the end that is painted on the picture of the hand: draw it last. */
  draw(cam: Mat, side: Side, end: SleeveEnd, alpha: number, tint: RGB): void {
    this.bend(this.shoulder(cam, side), side, end);
    const rims = this.lumi.light.rims.map((rim) => ({ ...rim, k: rim.k * 0.6, hard: true }));
    this.gfx.mesh(this.silk, this.mesh, [1, 0, 0, 1, 0, 0], { alpha, tint, rims });
  }

  /** Where the arm starts, on the stage. */
  shoulder(cam: Mat, side: Side): [number, number] {
    return this.lumi.at(cam, 566 + side * SHOULDER.x, SHOULDER.y);
  }

  /** Lays the mesh along a curve from her shoulder into the sleeve of the hand. */
  private bend([startX, startY]: [number, number], side: Side, end: SleeveEnd): void {
    const length = Math.max(1, Math.hypot(end.x - startX, end.y - startY));
    const [wayX, wayY] = [(end.x - startX) / length, (end.y - startY) / length];
    const elbow = [startX + wayX * 0.36 * length, startY + wayY * 0.36 * length + SAG * length];
    const wrist = [end.x + end.back[0] * 0.34 * length, end.y + end.back[1] * 0.34 * length];
    const point = (p: number): [number, number] => {
      if (p < 0) return [startX + wayX * p * length, startY + wayY * p * length];
      const q = 1 - p;
      const [a, b, c, d] = [q * q * q, 3 * q * q * p, 3 * q * p * p, p * p * p];
      return [
        a * startX + b * elbow[0] + c * wrist[0] + d * end.x,
        a * startY + b * elbow[1] + c * wrist[1] + d * end.y,
      ];
    };

    this.mesh.deform((u, v, out) => {
      const p = alongTheArm(v, length);
      const [x, y] = point(p);
      const [nextX, nextY] = point(p + 0.01);
      const step = Math.hypot(nextX - x, nextY - y) || 1;
      const half = (0.5 - u) * side * lerp(WIDTH, end.width, smooth(0.35, 1, v));
      out.x = x - ((nextY - y) / step) * half;
      out.y = y + ((nextX - x) / step) * half;
    });
  }
}

/** Which part of the way from the shoulder (0) to the hand (1) a row of the picture shows. */
function alongTheArm(v: number, length: number): number {
  const behind = SOFT.behind / length;
  const before = Math.min(SOFT.before / length, 0.3);
  return v < SOFT_PART
    ? lerp(-behind, before, v / SOFT_PART)
    : lerp(before, 1, clamp((v - SOFT_PART) / (1 - SOFT_PART)));
}

/** The sleeve lying straight, its soft end at the top: solid black like the painted ones, with a few white folds and a pink one. */
function silk(): HTMLCanvasElement {
  const [picture, ctx] = canvas(200, 600);
  const right: [number, number][] = [
    [186, 0],
    [194, 84],
    [196, 170],
    [189, 262],
    [196, 352],
    [190, 450],
    [194, 540],
    [192, 604],
  ];
  const left = right.map(([x, y], i): [number, number] => [200 - x + (i % 3) * 2, y + 6]).reverse();
  shape(ctx, [...right, ...left], '#000000');

  const fold = (from: [number, number], long: number, bend: number, width: number, ink: string): void => {
    const [x, y] = from;
    stroke(
      ctx,
      [
        [x, y, 0.4],
        [x + bend, y + long * 0.5, width],
        [x + bend * 0.3, y + long, 0.4],
      ],
      ink,
      0.5,
      x,
    );
  };
  fold([44, 104], 150, 16, 3.6, WHITE_FOLD);
  fold([152, 88], 118, 12, 2.6, PINK_FOLD);
  fold([128, 250], 104, -14, 3, WHITE_FOLD);
  fold([62, 330], 92, 12, 2.4, PINK_FOLD);
  fold([146, 420], 84, 9, 2.8, WHITE_FOLD);
  fadeTop(ctx, picture.width, SOFT_PART * picture.height);
  return picture;
}

/** Takes the picture away at its upper edge, more and more towards the top. */
function fadeTop(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const fade = ctx.createLinearGradient(0, 0, 0, height);
  fade.addColorStop(0, 'rgba(0, 0, 0, 1)');
  fade.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';
}
