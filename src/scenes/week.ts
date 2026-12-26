import { nights } from '../content/index.ts';
import type { EndingId } from '../content/types.ts';
import type { Game } from '../game.ts';
import { early, nextNight, tryAgain } from '../game/run.ts';
import { ending } from './ending.ts';
import { evening } from './evening.ts';
import { lightsOut, runNight } from './night.ts';
import { title } from './title.ts';

/** Seven nights and the days between them, from wherever the run stands now. */
export async function week(g: Game, hand = 0): Promise<void> {
  for (;;) {
    const r = g.run!; const x = await runNight(g, hand); hand = 0; if (x.end) return finish(g, x.end);
    if (x.dark) { if ((await lightsOut(g)) === 'again') { const at = g.data.open; g.run = tryAgain((at?.night === r.night && at.seed === r.seed && at.again === r.again ? at : g.data.nights[r.night]) ?? r, r); g.checkpoint(); continue; } await finishQuiet(g, 'lightsout'); return; }
    if (r.night === 0) { nextNight(r); g.checkpoint(); continue; }
    if (r.night >= nights.length - 1) return finish(g, 'goodnight');
    const e = await evening(g); if (e) return finish(g, e); const odd = early(r); if (odd) return finish(g, odd); nextNight(r); g.checkpoint();
  }
}
export async function finish(g: Game, e: EndingId): Promise<void> { await ending(g, e); g.flow(title); }
async function finishQuiet(g: Game, e: EndingId): Promise<void> { if (!g.data.endings.includes(e)) await ending(g, e); g.flow(title); }
