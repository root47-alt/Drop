/** Short light over the whole picture. Players who cannot take flashes only see a hint of it. */
import type { Game } from '../game.ts';
import type { RGB } from '../engine/gfx.ts';

const HINT = 0.2;
/** Never more than three flashes in a second, whatever happens: more of them make some people ill. */
const APART_MS = 340;
let last = -Infinity;

export function flash(g: Game, colour: RGB, strength: number, ms: number): void {
  const now = performance.now();
  if (now - last < APART_MS) return;
  last = now;
  const { post } = g.gfx;
  const allowed = g.data.settings.flash ? strength : strength * HINT;
  post.flash = [...colour];
  void g.dir.tween(ms, (k) => {
    post.flashK = allowed * (1 - k);
  });
}
