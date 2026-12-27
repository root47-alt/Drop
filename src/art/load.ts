import type { Gfx, Tex } from '../engine/gfx.ts';
import { lipstick, scribble } from './face.ts';
import { GESTURES, type Gesture } from './gestures.ts';
import type { Lumi, Piece, RigFile, RigTex } from './lumi.ts';

/** Pictures are decoded off the main thread and stay in memory as bitmaps, so a lost graphics context can be refilled. */
const base = new URL('art/', document.baseURI).href;
export async function bitmap(path: string): Promise<ImageBitmap> {
  const r = await fetch(base + path); if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return createImageBitmap(await r.blob(), { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' });
}
export async function texture(g: Gfx, path: string): Promise<Tex> { return g.tex(await bitmap(path), true); }

/** The painted mouths: her face, the kiss on a bulb and the little mouth sign all come from this sheet. */
let sheet: Promise<void> | null = null; export const loadLips = (): Promise<void> => (sheet ??= Promise.all([bitmap('lumi/lips.webp'), bitmap('lumi/blush.webp')]).then(([a, b]) => { lipstick.sheet = a; scribble.sheet = b; }));

/** Her drawing in parts. Her gestures come later, see `loadGestures`. */
export async function loadRig(g: Gfx): Promise<{ rig: RigFile; tex: RigTex }> {
  const response = await fetch(base + 'lumi/rig.json');
  const rig = (await response.json()) as RigFile;
  const { gestures, wing, reach, ...parts } = rig;
  const [single, wings, arm] = await Promise.all([
    loadAll(g, parts),
    Promise.all(wing.map(({ file }) => texture(g, 'lumi/' + file))),
    reach && loadAll(g, reach),
    loadLips(),
  ]);
  return { rig, tex: { ...single, wing: wings, reach: arm } };
}

/** The pictures of these parts, under the same names. */
async function loadAll<Name extends string>(
  g: Gfx,
  parts: Partial<Record<Name, { file: string }>>,
): Promise<Record<Name, Tex>> {
  const names = Object.keys(parts) as Name[];
  const pictures = await Promise.all(names.map((name) => texture(g, 'lumi/' + parts[name]!.file)));
  return Object.fromEntries(names.map((name, i) => [name, pictures[i]])) as Record<Name, Tex>;
}

/** Her gestures come one after the other once the game runs: nobody waits for them, and until one is there she folds her arms. The one that a scene asks for goes first. */
export async function loadGestures(g: Gfx, L: Lumi, only: readonly Gesture[] = GESTURES): Promise<void> {
  const left = new Set(only.filter((n) => L.rig.gestures?.[n] && !L.gestures[n]));
  while (left.size) {
    const wanted = L.hands as Gesture, n = left.has(wanted) ? wanted : [...left][0], p = L.rig.gestures![n]!, get = (q?: Piece) => (q ? texture(g, 'lumi/' + q.file) : undefined); left.delete(n);
    try { const [low, front, over, grip] = await Promise.all([get(p.low)!, get(p.front), get(p.over), get(p.grip)]); L.gestures[n] = { low, front, over, grip }; } catch { /* folded arms will do */ }
  }
}
