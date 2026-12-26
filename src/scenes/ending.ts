import { ending as find } from '../content/index.ts';
import type { EndingId } from '../content/types.ts';
import type { Game } from '../game.ts';
import { play } from './play.ts';
/** Plays an ending and hangs its picture on the wall. */
export async function ending(g: Game, id: EndingId): Promise<void> { const e = find(id); if (!g.data.endings.includes(id)) g.data.endings.push(id); g.unlock('end.' + id); g.store(); await play(g, e?.beats); g.run = null; g.store(); }
