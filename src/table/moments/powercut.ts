/** You have drawn the Blackout: the power fails, and there are only her eyes. The light comes back when it is decided. */
import { TABLE } from '../../content/table.ts';
import { canTalk } from '../../rules/claims.ts';
import type { Run } from '../../rules/model.ts';
import { wattsOf } from '../../rules/round.ts';
import { closeUp } from '../../ui/closeup.ts';
import type { CardTable } from '../cardtable.ts';
import { stopsHerEars } from './ears.ts';

const DARK_MS = 520;
/** The light tries to come back, like in every old house, and fails. */
const STUTTER: readonly { power: number; ms: number }[] = [
  { power: 0.8, ms: 50 },
  { power: 0.1, ms: 80 },
  { power: 0.9, ms: 50 },
  { power: 0.3, ms: 60 },
];
const LIPS_MS = 640;
/** So much of what she can take has to be at stake before her mouth gets a picture of its own. */
const BIG_STAKE = 0.3;

export async function powerCut(table: CardTable, run: Run): Promise<void> {
  const { g, hud, mood, sounds } = table;
  const isBig = wattsOf(run.table.meter) >= run.limit * BIG_STAKE || run.stats.blackouts === 1;
  sounds.blackout(isBig);
  table.power(0);
  g.world.shake(0.8);
  if (canTalk(run)) mood.triumph();
  else stopsHerEars(table);
  hud.floats.banner(g.tr(TABLE.blackout), [960, 262], 'dark', DARK_MS + 500);
  await g.wait(DARK_MS);
  if (g.data.settings.flash) await stutter(table);
  table.signs.blackout();
  if (isBig) await showHerLips(table);
}

async function stutter(table: CardTable): Promise<void> {
  table.sounds.lightStutters(STUTTER.reduce((all, { ms }) => all + ms, 0));
  for (const { power, ms } of STUTTER) {
    table.power(power);
    await table.g.wait(ms);
  }
}

/** She enjoys this. */
async function showHerLips({ g, sounds }: CardTable): Promise<void> {
  if (g.dir.hurried || g.ui.fast) return;
  await g.wait(120);
  sounds.laugh();
  closeUp(g, 'grin');
  await g.wait(LIPS_MS);
  closeUp(g, null);
}
