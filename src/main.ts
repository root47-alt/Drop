/** Start of the program: a light grows while everything is loaded, and then the title opens. With ?table=7 a run begins at once. */
import { DEEDS_HERE } from './edition.ts';
import { Game, type Scene } from './game.ts';
import { offerOnly } from './rules/goals.ts';
import { credits } from './scenes/credits.ts';
import type { CreditsKind } from './scenes/credits/scenery.ts';
import { installMenu } from './scenes/menu.ts';
import { title } from './scenes/title.ts';
import { startRun } from './table/flow.ts';
import { pokes } from './ui/poke.ts';

/** How long the splash screen takes to fade (see index.html). */
const FADE_MS = 700;

const splash = document.getElementById('boot')!;
const light = splash.firstElementChild as HTMLElement;
const showProgress = (part: number): void => light.style.setProperty('--k', String(0.4 + part * 1.8));

/** The title, or what the address asks for (docs/BUILD.md, chapter 6). */
function firstScene(q: URLSearchParams): Scene {
  if (q.has('table')) return startRun(Number(q.get('table')) || 7);
  if (import.meta.env.DEV && q.has('credits')) {
    return async (g) => {
      await credits(g, q.get('credits') as CreditsKind);
      g.flow(title);
    };
  }
  return title;
}

offerOnly(DEEDS_HERE);
const g = new Game();
Object.assign(window, { game: g });
await g.boot(document.getElementById('app')!, showProgress);
installMenu(g);
pokes(g);
splash.classList.add('done');
setTimeout(() => splash.remove(), FADE_MS);
g.flow(firstScene(g.q));
Object.assign(window, { __ready: true });
