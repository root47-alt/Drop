import { watch } from './game/achieve.ts';
import { newRun, sleepless, startNight } from './game/run.ts';
import { Game } from './game.ts';
import { week } from './scenes/week.ts';
import { insomniac } from './scenes/insomnia.ts';
import { installMenu } from './scenes/menu.ts';
import { title } from './scenes/title.ts';
import { startRun } from './table/flow.ts';

/** Start of the program. */
const boot = document.getElementById('boot')!, dot = boot.firstElementChild as HTMLElement, g = new Game();
Object.assign(window, { game: g });
await g.boot(document.getElementById('app')!, (k) => dot.style.setProperty('--k', String(0.4 + k * 1.8)));
installMenu(g); watch(g); boot.classList.add('done'); setTimeout(() => boot.remove(), 700);
const jump = g.q.get('jump'), bot = import.meta.env.DEV ? g.q.get('robot') : null;
if (bot !== null) { const { robot } = await import('./lab/robot.ts'); const q = (k: string, d: number) => Number(g.q.get(k) ?? d); void robot(g, { skill: (bot || 'notes') as 'notes', weeks: q('weeks', 1), seed: q('seed', 7), again: g.q.has('again'), endless: g.q.has('endless'), ...(jump !== null ? { from: Number(jump) } : {}), ...(g.q.has('script') ? { script: g.q.get('script')!.split(',').map(Number) } : {}), fast: !g.q.has('watch'), pace: g.q.has('pace'), limit: q('limit', g.q.has('watch') ? 90000 : 6000) }); }
else if (import.meta.env.DEV && g.q.has('monkey')) { const { monkey } = await import('./lab/robot.ts'); if (g.q.has('ending')) (await import('./lab/ending.ts')).showEnding(g); else if (jump !== null) { const r = newRun(7); r.night = Number(jump); g.run = r; g.flow((x) => week(x)); } else g.flow(title); void monkey(g, Number(g.q.get('monkey')) || 30, Number(g.q.get('seed') ?? 1)); }
else if (import.meta.env.DEV && g.q.has('ending')) { const { showEnding } = await import('./lab/ending.ts'); showEnding(g); }
else if (g.q.has('table')) g.flow(startRun(Number(g.q.get('table')) || 7));
else if (jump !== null && g.q.has('endless')) { g.run = sleepless(Number(g.q.get('seed') ?? 7)); g.run.night = Math.max(1, Number(jump)); g.flow((x) => insomniac(x, Number(g.q.get('hand') ?? 0))); }
else if (jump !== null) { const r = newRun(Number(g.q.get('seed') ?? 7), g.q.has('again')); r.night = Number(jump); if (r.night > 2) r.flags['met'] = true; for (const f of (g.q.get('flag') ?? '').split(',')) if (f) r.flags[f] = true; startNight(r); g.run = r; g.flow((x) => week(x, Number(g.q.get('hand') ?? 0))); }
else g.flow(title);
Object.assign(window, { __ready: true });
