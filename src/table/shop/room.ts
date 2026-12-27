/** Watt's shop behind the counter: the painted room, his neon sign, and the light of everything that hangs there. Your string hangs in front of it. */
import { texture } from '../../art/load.ts';
import type { CardArt } from '../../art/cards.ts';
import { SHOP } from '../../content/shop.ts';
import { place, type Gfx, type Mat, type RGB, type Tex } from '../../engine/gfx.ts';
import type { Game } from '../../game.ts';
import type { Lights, World } from '../../scenes/world.ts';
import type { Strand } from '../strand.ts';
import { NeonSign, SIGN_FONT } from './neonsign.ts';

/** Something that shines into the room. */
export interface Shining {
  x: number;
  y: number;
  colour: RGB;
  /** 0 dark, 1 lit. */
  level: number;
}

/** Where the light of the lamps meets the counter. */
const COUNTER_TOP = 876;

/** The painting and the sign are the same every evening, so they are made only once. */
interface Scenes {
  painting: Tex;
  sign: NeonSign;
}
let scenes: Promise<Scenes> | null = null;

async function paintScenes(gfx: Gfx, name: string, mayFlicker: boolean): Promise<Scenes> {
  await document.fonts.load(SIGN_FONT, name);
  return { painting: await texture(gfx, 'table/shop.webp'), sign: new NeonSign(gfx, name, mayFlicker) };
}

export class ShopRoom implements Lights {
  /** 0 you are at your table, 1 you are in the shop. */
  there = 0;
  /** The lamps on Watt's cable. */
  lamps: readonly Shining[] = [];

  private constructor(
    private readonly gfx: Gfx,
    private readonly art: CardArt,
    private readonly strand: Strand,
    private readonly scenes: Scenes,
  ) {}

  static async open(g: Game, strand: Strand): Promise<ShopRoom> {
    const { gfx, world, data } = g;
    scenes ??= paintScenes(gfx, g.tr(SHOP.sign), data.settings.flash);
    return new ShopRoom(gfx, world.art, strand, await scenes);
  }

  get light(): number {
    return this.strand.light;
  }

  update(dt: number): void {
    this.strand.update(dt);
    this.scenes.sign.update(dt);
  }

  draw(view: Mat): void {
    const { gfx, there } = this;
    gfx.sprite(this.scenes.painting, place(0, 0), { alpha: there });
    for (const lamp of this.lamps) this.shine(lamp);
    this.scenes.sign.draw(there);
    this.strand.draw(view);
  }

  /** On the wall behind the lamp, and as a pool on the counter below it. */
  private shine({ x, y, colour, level }: Shining): void {
    const alpha = level * this.there;
    if (alpha < 0.02) return;
    this.spot(x, y, 760, 620, colour, 0.34 * alpha);
    this.spot(x, COUNTER_TOP, 520, 90, colour, 0.3 * alpha);
  }

  private spot(x: number, y: number, wide: number, high: number, tint: RGB, alpha: number): void {
    const { glow } = this.art;
    const at = place(x, y, 0, wide / glow.w, high / glow.h, glow.w / 2, glow.h / 2);
    this.gfx.sprite(glow, at, { tint, alpha, blend: 'add' });
  }
}

/** The room takes the place of the bedroom. Returns the way back. */
export function walkOver(world: World, room: ShopRoom): () => void {
  const { strand, backdrop } = world;
  Object.assign(world, { strand: room, backdrop: null, outside: true, showTable: 0 });
  return () => Object.assign(world, { strand, backdrop, outside: false, showTable: 1 });
}
