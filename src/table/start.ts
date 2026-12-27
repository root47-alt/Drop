/** The page before a run: which string, which tariff. */
import type { Game } from '../game.ts';

export async function startPage(g: Game): Promise<void> {
  await g.wait(1);
}
