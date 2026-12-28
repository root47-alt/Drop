/** The last of the fourteen endings. No run leads there: whoever has seen all the others finds the title dark, and somebody knocks. */
import type { Game } from '../game.ts';
import { credits } from '../scenes/credits.ts';
import { toBlack } from '../scenes/fade.ts';
import { title } from '../scenes/title.ts';
import { showEnding } from './ending.ts';
import { keepOnThePhoto } from './hermouth.ts';

/** Nine days, and nothing moves. */
const SILENCE_MS = 1800;

export async function knockKnock(g: Game): Promise<void> {
  await toBlack(g, 0);
  g.snd.music(null, undefined, 0.4);
  g.snd.ambience('night');
  await g.wait(SILENCE_MS);
  g.data.profile.endings.push('knock');
  keepOnThePhoto(g, 'knock');
  g.store();
  await showEnding(g, 'knock');
  await credits(g, 'door');
  g.flow(title);
}
