/**
 * What a scene puts on the table between you: a plate with toast, crumbs, a candle, a lipstick.
 * The scene only says that a thing is there or not. It comes and goes by itself, a little softer than a cut.
 */
import { INK, stroke } from '../art/brush.ts';
import type { CardArt } from '../art/cards.ts';
import { texture } from '../art/load.ts';
import { newCanvas } from '../engine/dom.ts';
import { damp, lerp } from '../engine/ease.ts';
import { mul, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import { Candle } from './candle.ts';

export type Thing = 'plate' | 'lipstick' | 'crumbs' | 'candle';
const THINGS: readonly Thing[] = ['plate', 'lipstick', 'crumbs', 'candle'];

/** Half of the way takes so many seconds. */
const COMING = 0.09;
const GOING = 0.12;
/** What is being put down is a little nearer to you, and higher. */
const PUT_DOWN = { larger: 0.12, higher: 26 } as const;

/** Painted things: where their foot stands on the stage, and how wide the picture is there. */
const PAINTED = {
  plate: { file: 'props/plate.webp', x: 960, y: 985, width: 330 },
  /** Right in front of you, beside her sleeve. */
  lipstick: { file: 'props/lipstick_pointer.webp', x: 1462, y: 880, width: 124 },
} as const;
type Painted = keyof typeof PAINTED;
const isPainted = (thing: Thing): thing is Painted => thing in PAINTED;
/** Its shadow is a soft round spot, flat on the table. The picture of that is 256 pixels wide and high. */
const SHADOW = { x: 8, y: -5, width: 1.35 / 256, height: 0.34 / 256, alpha: 0.8 } as const;
const SHADOW_COLOUR: RGB = [0.02, 0.01, 0.05];
/** Crumbs lie flat: this is their middle, and how much of their height is left. */
const CRUMBS = { x: 1480, y: 930, width: 190, flat: 0.55 } as const;

export class Things {
  private readonly there = new Set<Thing>();
  /** How much of each thing can be seen, from 0 to 1. */
  private readonly presence: Record<Thing, number> = { plate: 0, lipstick: 0, crumbs: 0, candle: 0 };
  private readonly candle: Candle;
  private readonly crumbs: Tex;
  /** They are only loaded when somebody puts them down. */
  private readonly pictures: Partial<Record<Painted, Tex>> = {};

  constructor(
    private readonly gfx: Gfx,
    private readonly art: CardArt,
  ) {
    this.candle = new Candle(gfx, art);
    this.crumbs = gfx.tex(paintCrumbs(), true);
  }

  has(thing: Thing): boolean {
    return this.there.has(thing);
  }

  add(thing: Thing): void {
    this.there.add(thing);
    if (isPainted(thing)) void this.load(thing);
  }

  delete(thing: Thing): void {
    this.there.delete(thing);
  }

  clear(): void {
    this.there.clear();
  }

  /** What there is, and nothing else, without any coming and going. */
  snap(): void {
    for (const thing of THINGS) this.presence[thing] = this.isReady(thing) ? 1 : 0;
    if (!this.has('candle')) this.candle.takeAway();
  }

  /** `flame` is how much of a flame the candle has, from 0 to 1. */
  update(dt: number, flame: number): void {
    for (const thing of THINGS) {
      const goal = this.isReady(thing) ? 1 : 0;
      this.presence[thing] = damp(this.presence[thing], goal, goal ? COMING : GOING, dt);
    }
    this.candle.update(dt, flame);
    if (this.presence.candle < 0.01 && !this.has('candle')) this.candle.takeAway();
  }

  /** `camera` looks at the table, and `light` is the colour of the light there. */
  draw(camera: Mat, light: RGB): void {
    const { presence } = this;
    if (presence.crumbs > 0.01) this.drawCrumbs(camera, light, presence.crumbs);
    for (const thing of ['plate', 'lipstick'] as const) {
      if (presence[thing] > 0.01) this.drawPainted(thing, camera, light, presence[thing]);
    }
    this.candle.draw(camera, light, presence.candle);
  }

  private async load(thing: Painted): Promise<void> {
    this.pictures[thing] ??= (await texture(this.gfx, PAINTED[thing].file).catch(() => null)) ?? undefined;
  }

  private isReady(thing: Thing): boolean {
    return this.has(thing) && (!isPainted(thing) || !!this.pictures[thing]);
  }

  private drawPainted(thing: Painted, camera: Mat, light: RGB, presence: number): void {
    const { gfx, art } = this;
    const picture = this.pictures[thing];
    if (!picture) return;
    const { x, y, width } = PAINTED[thing];
    const [shadowX, shadowY] = [x + SHADOW.x, y + SHADOW.y];
    const shadow = place(shadowX, shadowY, 0, width * SHADOW.width, width * SHADOW.height, 128, 128);
    gfx.sprite(art.glow, mul(camera, shadow), { tint: SHADOW_COLOUR, alpha: SHADOW.alpha * presence });
    const size = sizeOf(picture, width, presence);
    const spot = place(x, y - higher(presence), 0, size, size, picture.w / 2, picture.h);
    gfx.sprite(picture, mul(camera, spot), { alpha: presence, tint: light });
  }

  private drawCrumbs(camera: Mat, light: RGB, presence: number): void {
    const { gfx, crumbs } = this;
    const { x, y, width, flat } = CRUMBS;
    const size = sizeOf(crumbs, width, presence);
    const spot = place(x, y - higher(presence), 0, size, size * flat, crumbs.w / 2, crumbs.h / 2);
    gfx.sprite(crumbs, mul(camera, spot), { alpha: presence, tint: light });
  }
}

const sizeOf = (tex: Tex, width: number, presence: number): number =>
  (width / tex.w) * lerp(1 + PUT_DOWN.larger, 1, presence);
const higher = (presence: number): number => PUT_DOWN.higher * (1 - presence);

/** What is left of a piece of toast. */
function paintCrumbs(): HTMLCanvasElement {
  const [canvas, pen] = newCanvas(380, 220);
  for (let i = 0; i < 23; i++) {
    const angle = dice(i, 1) * 6.283;
    const outwards = dice(i, 2) ** 0.7;
    const x = 190 + Math.cos(angle) * 160 * outwards;
    const y = 110 + Math.sin(angle) * 84 * outwards;
    const size = 4 + 11 * dice(i, 3) ** 2;
    const turn = dice(i, 4) * 3;
    const endX = x + Math.cos(turn) * size * 0.7;
    const endY = y + Math.sin(turn) * size * 0.6;
    stroke(pen, [[x - size * 0.5, y, size + 6], [endX, endY, size + 7]], INK, 0.9, i); // prettier-ignore
    const colour = i % 4 ? '#d9974a' : '#8a4f22';
    stroke(pen, [[x - size * 0.5, y - 1, size], [endX, endY - 1, size + 1]], colour, 0.9, i); // prettier-ignore
    if (size > 9) stroke(pen, [[x - 3, y - 3, 1], [x + 2, y - 4, 3]], '#ffe0a0', 0.6, i); // prettier-ignore
  }
  return canvas;
}

/** A number from 0 to 1 that is the same every time. */
function dice(i: number, side: number): number {
  const x = Math.sin(i * 91.7 + side * 47.3) * 9301.7;
  return x - Math.floor(x);
}
