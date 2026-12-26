import type { Game } from '../game.ts';
/** Endings, Truths, drawn mouths, achievements, night select. Opens over the title screen and resolves when it is closed. */
export async function album(g: Game): Promise<void> { await g.wait(1); }
