/** The picture goes black, and comes back. */
import { inOutQuad, outCubic } from '../engine/ease.ts';
import type { Game } from '../game.ts';
import { cutin } from '../ui/cutin.ts';

export async function toBlack(g: Game, ms = 500): Promise<void> {
  const { post } = g.gfx;
  const before = post.fade;
  cutin(g, null);
  g.world.black = true;
  await g.dir.tween(ms, (part) => (post.fade = before + (1 - before) * part), outCubic);
}

export async function lift(g: Game, ms = 900): Promise<void> {
  if (!g.world.black) return;
  const { post } = g.gfx;
  const before = post.fade;
  g.world.black = false;
  await g.dir.tween(ms, (part) => (post.fade = before * (1 - part)), inOutQuad);
}
