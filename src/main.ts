import { newRun } from './game/run.ts';
import { Game } from './game.ts';
import { week } from './scenes/week.ts';
import { title } from './scenes/title.ts';

/** Start of the program. */
const boot = document.getElementById('boot')!, dot = boot.firstElementChild as HTMLElement, g = new Game();
Object.assign(window, { game: g });
await g.boot(document.getElementById('app')!, (k) => dot.style.setProperty('--k', String(0.4 + k * 1.8)));
boot.classList.add('done'); setTimeout(() => boot.remove(), 700);
const jump = g.q.get('jump'), bot = import.meta.env.DEV ? g.q.get('robot') : null;
if (bot !== null) { const { robot } = await import('./lab/robot.ts'); const q = (k: string, d: number) => Number(g.q.get(k) ?? d); void robot(g, { skill: (bot || 'notes') as 'notes', weeks: q('weeks', 1), seed: q('seed', 7), again: g.q.has('again'), endless: g.q.has('endless'), ...(jump !== null ? { from: Number(jump) } : {}), ...(g.q.has('script') ? { script: g.q.get('script')!.split(',').map(Number) } : {}), fast: !g.q.has('watch') }); }
else if (jump !== null) { const r = newRun(Number(g.q.get('seed') ?? 7), g.q.has('again')); r.night = Number(jump); if (r.night > 2) { r.flags['met'] = true; } g.run = r; g.flow((x) => week(x, Number(g.q.get('hand') ?? 0))); }
else g.flow(title);
Object.assign(window, { __ready: true });
