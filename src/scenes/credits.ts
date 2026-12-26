import type { Game } from '../game.ts';
/** The real credits. Resolves when they are over or skipped. */
export async function credits(g: Game): Promise<void> { await g.wait(1); }
