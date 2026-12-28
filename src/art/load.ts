/** Loads pictures. They are decoded off the main thread and stay in memory as bitmaps, so that a lost graphics context can be refilled. */
import type { Gfx, Tex } from '../engine/gfx.ts';
import { lipstick, scribble } from './face.ts';
import { GESTURES, type Gesture, type GestureTex } from './gestures.ts';
import type { Lumi, Piece, RigFile, RigTex } from './lumi.ts';

const FOLDER = new URL('art/', document.baseURI).href;

export async function bitmap(path: string): Promise<ImageBitmap> {
  const response = await fetch(FOLDER + path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  const file = await response.blob();
  return createImageBitmap(file, { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' });
}

export async function texture(gfx: Gfx, path: string): Promise<Tex> {
  return gfx.tex(await bitmap(path), true);
}

// ---------------------------------------------------------------- her
let lips: Promise<void> | null = null;

/** The painted mouths and the scribble on her cheeks. Her face, the kiss on paper and the sign of her mouth all need them. */
export function loadLips(): Promise<void> {
  lips ??= Promise.all([bitmap('lumi/lips.webp'), bitmap('lumi/blush.webp')]).then(([mouths, blush]) => {
    lipstick.sheet = mouths;
    scribble.sheet = blush;
  });
  return lips;
}

/** Her drawing in parts. Her gestures come later, see `loadGestures`. */
export async function loadRig(gfx: Gfx): Promise<{ rig: RigFile; tex: RigTex }> {
  const response = await fetch(FOLDER + 'lumi/rig.json');
  const rig = (await response.json()) as RigFile;
  const { gestures, reach, ...parts } = rig;
  const [single, arm] = await Promise.all([loadAll(gfx, parts), loadAll(gfx, reach), loadLips()]);
  return { rig, tex: { ...single, reach: arm } };
}

/**
 * Her gestures come one after the other once the game runs: nobody waits for them, and until one is there she folds her arms.
 * The one that a scene asks for goes first. Whoever cannot wait for all of them says which ones it needs (`only`).
 */
export async function loadGestures(gfx: Gfx, lumi: Lumi, only: readonly Gesture[] = GESTURES): Promise<void> {
  const left = new Set(only.filter((gesture) => !lumi.gestures[gesture]));
  while (left.size) {
    const wanted = lumi.hands as Gesture;
    const next = left.has(wanted) ? wanted : [...left][0];
    left.delete(next);
    try {
      const { item, ...pieces } = lumi.rig.gestures[next];
      lumi.gestures[next] = (await loadAll(gfx, pieces)) as GestureTex;
    } catch {
      // Folded arms will do.
    }
  }
}

/** The pictures of these parts, under the same names. */
async function loadAll<Name extends string>(
  gfx: Gfx,
  parts: Partial<Record<Name, Pick<Piece, 'file'>>>,
): Promise<Record<Name, Tex>> {
  const names = Object.keys(parts) as Name[];
  const pictures = await Promise.all(names.map((name) => texture(gfx, `lumi/${parts[name]!.file}`)));
  return Object.fromEntries(names.map((name, i) => [name, pictures[i]])) as Record<Name, Tex>;
}
