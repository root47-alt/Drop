import { ending as find } from '../content/index.ts';
import type { EndingId } from '../content/types.ts';
import type { Game } from '../game.ts';
import { options } from './night.ts';
import { play } from './play.ts';
import '../ui/ending.css';
/** Plays an ending and hangs its picture on the wall. `keep`: the run goes on afterwards (Insomnia). */
export async function ending(g: Game, id: EndingId, o: { keep?: boolean } = {}): Promise<void> { const e = find(id); if (!g.data.endings.includes(id)) g.data.endings.push(id); g.unlock('end.' + id); g.store(); await play(g, e?.beats, options(g)); if (!o.keep) g.run = null; g.store(); }
