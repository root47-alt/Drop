/** The painting of a card once more, for the strip that one sees of it when it lies open in her fan. */
import type { CardArt } from '../art/cards.ts';
import type { Gfx, Tex } from '../engine/gfx.ts';
import type { Sym } from '../game/duel.ts';

/** Where the painting lies on a card, in pixels of its texture (src/art/cards.ts). */
const PAINTING = { x: 42, y: 76, w: 284, h: 372 } as const;
/** Its sides fade out, or the paper of the small painting would lie over the ink around the card. */
const FADE = 0.09;

export class CornerPictures {
  private readonly made = new Map<Sym, Tex>();

  constructor(
    private readonly gfx: Gfx,
    private readonly faces: CardArt['face'],
  ) {}

  /** The Blackout is the only black card, so its strip says enough. */
  of(symbol: Sym): Tex | null {
    if (symbol === 'blackout') return null;
    const known = this.made.get(symbol);
    if (known) return known;
    const made = this.gfx.tex(cutOut(this.faces[symbol].src as CanvasImageSource), true);
    this.made.set(symbol, made);
    return made;
  }
}

function cutOut(face: CanvasImageSource): HTMLCanvasElement {
  const { x, y, w, h } = PAINTING;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(face, x, y, w, h, 0, 0, w, h);
  fadeSides(ctx, w, h);
  return canvas;
}

function fadeSides(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const mask = ctx.createLinearGradient(0, 0, width, 0);
  mask.addColorStop(0, 'transparent');
  mask.addColorStop(FADE, 'black');
  mask.addColorStop(1 - FADE, 'black');
  mask.addColorStop(1, 'transparent');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, width, height);
}
