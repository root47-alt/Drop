/** This is the free demo (npm run build:demo). Whatever is different there asks here. Tools that run under Node have no `env`. */
export const DEMO: boolean = import.meta.env?.MODE === 'demo';

/** In a browser nobody knows the number of the game, so Steam looks for its name. */
const SEARCH = 'https://store.steampowered.com/search/?term=Moth+Girl+Blackout';

/** The page of the full game: in Steam when it runs there, otherwise in the browser. */
export function openStore(): void {
  if (window.shell) window.shell.openStore();
  else window.open(SEARCH, '_blank', 'noopener');
}
