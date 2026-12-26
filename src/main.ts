import { newRun } from './game/run.ts';
import { Game } from './game.ts';
import { week } from './scenes/week.ts';
import { title } from './scenes/title.ts';

/** Start of the program. */
const boot = document.getElementById('boot')!, dot = boot.firstElementChild as HTMLElement, g = new Game();
Object.assign(window, { game: g });
await g.boot(document.getElementById('app')!, (k) => dot.style.setProperty('--k', String(0.4 + k * 1.8)));
boot.classList.add('done'); setTimeout(() => boot.remove(), 700);
const jump = g.q.get('jump');
if (jump !== null) { const r = newRun(Number(g.q.get('seed') ?? 7), g.q.has('again')); r.night = Number(jump); if (r.night > 2) { r.flags['met'] = true; } g.run = r; g.flow((x) => week(x, Number(g.q.get('hand') ?? 0))); }
else g.flow(title);
Object.assign(window, { __ready: true });
