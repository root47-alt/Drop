import type { Game } from '../game.ts';
/** The pause menu. `installMenu` is called once at the start: it hangs on `g.onMenu` (Esc, Start, the corner button). */
export function installMenu(g: Game): void { g.onMenu = () => {}; }
