/**
 * The fourteen paintings that a run can end in. If she wears a mouth that you have drawn for her, she wears it there as
 * well: a small patch takes the painted mouth away (art/end/bare), and your drawing goes into its place.
 */
import type { Drawn } from '../../art/drawnmouth.ts';
import { drawMouth } from '../../art/face.ts';
import { bitmap } from '../../art/load.ts';
import type { MouthShape } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import type { EndingId } from '../../rules/endings.ts';

const PAINTING = { width: 2016, height: 1152 };
export const heightOf = (width: number): number => Math.round((width * PAINTING.height) / PAINTING.width);

/** Where her mouth is in a painting. */
interface Place {
  /** The upper left corner of the patch. */
  patch: readonly [x: number, y: number];
  /** The middle of her mouth, how many pixels one unit of her drawing has there, and how far her head leans. */
  middle: readonly [x: number, y: number];
  unit: number;
  degrees: number;
  /** The mood that she was painted in. */
  shape: MouthShape;
}
/** In the others she is seen from behind, or something is in front of her mouth. */
const MOUTHS: Partial<Record<EndingId, Place>> = {
  winner: { patch: [1061, 498], middle: [1127, 526], unit: 1.16, degrees: 4, shape: 'laugh' },
  bzzt: { patch: [949, 546], middle: [1012, 575], unit: 1.11, degrees: 3.5, shape: 'laugh' },
  onemore: { patch: [923, 579], middle: [1007, 613], unit: 1.28, degrees: 0, shape: 'grin' },
  specimen: { patch: [1439, 642], middle: [1474, 657], unit: 1.17, degrees: 0.5, shape: 'pout' },
  goodnight: { patch: [919, 637], middle: [974, 663], unit: 1.17, degrees: 4.5, shape: 'smile' },
  knock: { patch: [901, 513], middle: [938, 532], unit: 0.73, degrees: 2.5, shape: 'smile' },
  wrapped: { patch: [962, 384], middle: [1007, 408], unit: 0.91, degrees: 0, shape: 'smile' },
  /** On the back of your hand. */
  sleep: { patch: [72, 492], middle: [306, 641], unit: 5.2, degrees: -16, shape: 'smile' },
};
/** The middle of her mouth in units of her drawing (src/art/face.ts). */
const MIDDLE = [566, 456] as const;

export interface Picture {
  el: HTMLElement;
  /** From then on there is something to see. */
  ready: Promise<void>;
}

/** `mouth`: the one that you have drawn. Null: her own lipstick, as she was painted. */
export function endingPicture(id: EndingId, mouth: Drawn | null, width = PAINTING.width): Picture {
  const place = MOUTHS[id];
  if (mouth && place) return withYourMouth(id, mouth, place, width);
  const el = h('img', { src: `art/${fileOf(id)}`, alt: '', draggable: false }) as HTMLImageElement;
  return { el, ready: el.decode().catch(() => {}) };
}

const fileOf = (id: EndingId): string => `end/${id}.webp`;

function withYourMouth(id: EndingId, mouth: Drawn, place: Place, width: number): Picture {
  const el = h('canvas', { width, height: heightOf(width) }) as HTMLCanvasElement;
  const paint = async (): Promise<void> => {
    const [painting, patch] = await Promise.all([bitmap(fileOf(id)), bitmap(`end/bare/${id}.webp`)]);
    const ctx = el.getContext('2d')!;
    ctx.scale(width / PAINTING.width, width / PAINTING.width);
    ctx.drawImage(painting, 0, 0);
    ctx.drawImage(patch, ...place.patch);
    ctx.translate(...place.middle);
    ctx.rotate((place.degrees * Math.PI) / 180);
    ctx.scale(place.unit, place.unit);
    ctx.translate(-MIDDLE[0], -MIDDLE[1]);
    drawMouth(ctx, { shape: place.shape, talk: 0, drawn: mouth, seed: 1 });
    painting.close();
    patch.close();
  };
  return { el, ready: paint().catch(() => {}) };
}
