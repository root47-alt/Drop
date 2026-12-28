/** What opens the pause: Esc, Start on a pad, and the round button in the corner. They only work while a run is on the table. */
import '../ui/menu.css';
import { show } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { isPlayingARun, pauseTheTable } from '../table/pause.ts';

/** The button hangs outside the layers that a new scene clears. So it looks by itself whether it is needed. */
const LOOK_EVERY_MS = 120;

/** Called once, at the start of the program. */
export function installMenu(g: Game): void {
  let isOpen = false;
  const open = async (): Promise<void> => {
    if (isOpen || !isPlayingARun(g)) return;
    isOpen = true;
    try {
      await pauseTheTable(g);
    } finally {
      isOpen = false;
    }
  };
  g.onMenu = () => void open();
  const button = g.ui.corner('menu', () => void open());
  button.classList.add('off');
  setInterval(() => show(button, isPlayingARun(g) && !isOpen), LOOK_EVERY_MS);
}
