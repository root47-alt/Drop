/** Start of the program: a light grows while everything is loaded, and then the title opens. With ?table=7 a run begins at once. */
import { Game } from './game.ts';
import { installMenu } from './scenes/menu.ts';
import { title } from './scenes/title.ts';
import { startRun } from './table/flow.ts';
import { pokes } from './ui/poke.ts';

/** How long the splash screen takes to fade (see index.html). */
const FADE_MS = 700;

const splash = document.getElementById('boot')!;
const light = splash.firstElementChild as HTMLElement;
const showProgress = (part: number): void => light.style.setProperty('--k', String(0.4 + part * 1.8));

const g = new Game();
Object.assign(window, { game: g });
await g.boot(document.getElementById('app')!, showProgress);
installMenu(g);
pokes(g);
splash.classList.add('done');
setTimeout(() => splash.remove(), FADE_MS);
g.flow(g.q.has('table') ? startRun(Number(g.q.get('table')) || 7) : title);
Object.assign(window, { __ready: true });
