/** The painted lamps: a picture for every lamp, and where it hangs and shines. */
import { texture } from '../art/load.ts';
import type { Gfx, RGB, Tex } from '../engine/gfx.ts';
import type { LampId } from '../rules/lamps.ts';

/** How a lamp was measured by tools/lamps (public/art/lamps/lamps.json). All numbers are stage pixels. */
interface Measures {
  w: number;
  h: number;
  /** The point that touches the cable. */
  ax: number;
  ay: number;
  /** Where its light comes from, and how large that place is. */
  gx: number;
  gy: number;
  gr: number;
  /** Colour of the light, as hex without the #. */
  light: string;
}

export interface LampPicture extends Omit<Measures, 'light'> {
  tex: Tex;
  light: RGB;
}

export type LampPictures = Partial<Record<LampId, LampPicture>>;

const FOLDER = 'lamps/';

function colourOf(hex: string): RGB {
  const channel = (at: number): number => parseInt(hex.slice(at, at + 2), 16) / 255;
  return [channel(0), channel(2), channel(4)];
}

/** The pictures that are there so far. */
const loaded: LampPictures = {};
let everything: Promise<LampPictures> | null = null;

/** Loads all lamps once. A lamp whose picture is missing is left out: the strand then draws the plain one. */
export function loadLamps(gfx: Gfx): Promise<LampPictures> {
  return (everything ??= loadAll(gfx));
}

/** For a picture that cannot wait: the lamps appear in this list one after the other. */
export function lampsSoFar(gfx: Gfx): LampPictures {
  void loadLamps(gfx);
  return loaded;
}

async function loadAll(gfx: Gfx): Promise<LampPictures> {
  const index = new URL(`art/${FOLDER}lamps.json`, document.baseURI);
  const measures = (await (await fetch(index)).json()) as Record<LampId, Measures>;
  await Promise.all(
    Object.entries(measures).map(async ([id, { light, ...places }]) => {
      const tex = await texture(gfx, `${FOLDER}${id}.webp`);
      loaded[id as LampId] = { ...places, tex, light: colourOf(light) };
    }),
  );
  return loaded;
}

/** Address of a lamp's picture, for windows made of HTML. */
export const lampUrl = (id: LampId): string => new URL(`art/${FOLDER}${id}.webp`, document.baseURI).href;
