/** The free demo (npm run build:demo): the first four nights of a run, as often as you like. Whatever is different in it asks here. */
import { NIGHTS_OF_THE_DEMO } from './content/demo.ts';
import type { Run } from './rules/model.ts';
import type { CardTable } from './table/cardtable.ts';
import type { AfterTheDemo } from './table/demoend.ts';
import { nightsWonIn } from './table/frame/nightswon.ts';

/** Tools that run under Node have no `env`. */
export const DEMO: boolean = import.meta.env?.MODE === 'demo';

/** She sleeps, and it was the last night that the demo has. This run goes on in the full game. */
export const isTheEndOfTheDemo = (run: Run): boolean =>
  DEMO && run.phase === 'shop' && nightsWonIn(run) >= NIGHTS_OF_THE_DEMO;

/** What you see then. The mode stands here in full once more: that is how the bundler knows that the full game needs none of it. */
export const endOfTheDemo = async (table: CardTable): Promise<AfterTheDemo> =>
  import.meta.env.MODE === 'demo' ? (await import('./table/demoend.ts')).showTheEnd(table) : 'title';

/** In a browser nobody knows the number of the game, so Steam looks for its name. */
const SEARCH = 'https://store.steampowered.com/search/?term=Moth+Girl+Blackout';

/** The page of the full game: in Steam when it runs there, otherwise in the browser. */
export function openStore(): void {
  if (window.shell) window.shell.openStore();
  else window.open(SEARCH, '_blank', 'noopener');
}
