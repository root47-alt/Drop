/** Everything there is to find. */
import type { Game } from '../game.ts';

export async function showCollection(g: Game): Promise<void> {
  await g.wait(1);
}
