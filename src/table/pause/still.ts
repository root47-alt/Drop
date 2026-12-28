/** Time stops, and everything that would run on over a page is hidden (.hushed in menu.css). */
import type { Game } from '../../game.ts';

export function standStill(g: Game, still: boolean): void {
  g.pause(still);
  g.ui.root.classList.toggle('hushed', still);
}
