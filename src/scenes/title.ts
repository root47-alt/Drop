import type { Game } from '../game.ts';
import { newRun } from '../game/run.ts';
import { week } from './week.ts';
/** Title screen. */
export async function title(g: Game): Promise<void> { g.world.black = false; const k = await g.ui.choose([{ t: { en: 'New week', es: 'Semana nueva' } }]); void k; g.run = newRun(Date.now() % 2 ** 31); g.flow((x) => week(x)); }
