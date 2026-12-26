import { nights } from '../content/index.ts';
import type { EndingId } from '../content/types.ts';
import type { Game } from '../game.ts';
import { early, nextNight, newRun, type Run } from '../game/run.ts';
import { ending } from './ending.ts';
import { evening } from './evening.ts';
import { lightsOut, runNight } from './night.ts';
import { title } from './title.ts';

/** Seven nights and the days between them, from wherever the run stands now. */
export async function week(g: Game, hand = 0): Promise<void> {
  for (;;) {
    const r = g.run!; const x = await runNight(g, hand); hand = 0; if (x.end) return finish(g, x.end);
    if (x.dark) { if ((await lightsOut(g)) === 'again') { retry(g, r.night); continue; } await finishQuiet(g, 'lightsout'); return; }
    if (r.night === 0) { nextNight(r); g.checkpoint(); continue; }
    if (r.night >= nights.length - 1) return finish(g, 'goodnight');
    const e = await evening(g); if (e) return finish(g, e); const odd = early(r); if (odd) return finish(g, odd); nextNight(r); g.checkpoint();
  }
}
/** The same night again, with one more light than before. */
export function retry(g: Game, n: number): void { const old = g.data.nights[n]; const fresh: Run = old ? (JSON.parse(JSON.stringify(old)) as Run) : newRun(7); fresh.retry = Math.min(3, (g.run?.retry ?? 0) + 1); if (g.run) { fresh.asked = [...new Set([...fresh.asked, ...g.run.asked])]; fresh.dared = [...new Set([...fresh.dared, ...g.run.dared])]; } g.run = fresh; g.checkpoint(); }
async function finish(g: Game, e: EndingId): Promise<void> { await ending(g, e); g.flow(title); }
async function finishQuiet(g: Game, e: EndingId): Promise<void> { if (!g.data.endings.includes(e)) await ending(g, e); g.flow(title); }
