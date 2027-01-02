/** Time stops, and everything that would run on over a page is hidden (still.css). */
import type { Game } from '../../game.ts';
import './still.css';

export function standStill(g: Game, still: boolean): void {
  g.pause(still);
  g.ui.root.classList.toggle('hushed', still);
}
