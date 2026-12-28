/** This is the free demo (npm run build:demo). Whatever is different there asks here. */
export const DEMO: boolean = import.meta.env.MODE === 'demo';

/** The page of the full game: in Steam when it runs there, otherwise in the browser. */
export function openStore(): void {
  if (window.shell) window.shell.openStore();
  else window.open('https://store.steampowered.com/', '_blank', 'noopener');
}
