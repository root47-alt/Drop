/** She has nothing but lies left (nerves.ts). First she looks at the notebook that has told you, and then at anything but you. */
import type { CardTable } from '../cardtable.ts';

const AT_THE_NOTEBOOK_MS = 480;

export async function getNervous({ g, hud, mood, signs }: CardTable): Promise<void> {
  signs.nerves(true);
  mood.gulp();
  mood.watch(hud.slips.middle);
  hud.slips.shiver();
  await g.wait(AT_THE_NOTEBOOK_MS);
  mood.watch(null);
  void mood.glanceAside();
}
