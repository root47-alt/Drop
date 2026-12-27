/** Watt's shop behind the counter: the painted room, his neon sign, and the light of everything that hangs there. Your string hangs in front of it. */
import { texture } from '../../art/load.ts';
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

/** The same every evening, so it is loaded only once. */
let painting: Promise<Tex> | null = null;
/** His name is not written the same in every language. */
const signs = new Map<string, NeonSign>();

async function signFor(gfx: Gfx, name: string): Promise<NeonSign> {
  await document.fonts.load(SIGN_FONT, name);
  const sign = signs.get(name) ?? new NeonSign(gfx, name);
  signs.set(name, sign);
  return sign;
}

export class ShopRoom implements Lights {
  /** 0 you are at your table, 1 you are in the shop. */
  there = 0;
  /** The lamps on Watt's cable. */
  lamps: readonly Shining[] = [];

  private constructor(
    private readonly g: Game,
    private readonly strand: Strand,
    private readonly painting: Tex,
    private readonly sign: NeonSign,
  ) {}

  static async open(g: Game, strand: Strand): Promise<ShopRoom> {
    painting ??= texture(g.gfx, 'table/shop.webp');
    return new ShopRoom(g, strand, await painting, await signFor(g.gfx, g.tr(SHOP.sign)));
  }

  get light(): number {
    return this.strand.light;
  }

  update(dt: number): void {
    this.strand.update(dt);
    this.sign.update(dt, this.g.data.settings.flash);
  }

  draw(view: Mat): void {
    const { g, there } = this;
    g.gfx.sprite(this.painting, place(0, 0), { alpha: there });
    for (const lamp of this.lamps) this.shine(lamp);
    this.sign.draw(there);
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
    const { gfx, world } = this.g;
    const { glow } = world.art;
    const at = place(x, y, 0, wide / glow.w, high / glow.h, glow.w / 2, glow.h / 2);
    gfx.sprite(glow, at, { tint, alpha, blend: 'add' });
  }
}

/** The room takes the place of the bedroom, and she goes on sleeping there, not on Watt's counter. Returns the way back. */
export function walkOver(world: World, room: ShopRoom): () => void {
  const { strand, backdrop, asleep } = world;
  Object.assign(world, { strand: room, backdrop: null, asleep: null, outside: true, showTable: 0 });
  return () => Object.assign(world, { strand, backdrop, asleep, outside: false, showTable: 1 });
}
