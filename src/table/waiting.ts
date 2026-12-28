/**
 * A run on its way from the free demo into the full game. The demo puts it aside when its last night is won, together
 * with the mouth that she wears in it. In the full game it lies on the table again: "Continue. Night 5, Leftovers".
 */
import { DEMO } from '../demo.ts';
import type { Game } from '../game.ts';
import type { Run } from '../rules/model.ts';
import { layAside, takeUp } from '../rules/waiting.ts';

/** This run is over for the demo. If an older one is waiting already, it makes room. */
export function putAside(g: Game, run: Run): void {
  const { profile, waiting } = layAside(g.data.profile, run);
  g.data.profile = profile;
  g.data.waiting = { ...waiting, worn: g.data.worn };
  g.data.table = null;
  g.store();
}

/** It goes on, unless you are in the middle of another one: then it keeps waiting until that is over. */
export function layOutTheWaitingRun(g: Game): void {
  const { waiting, table, profile, worn } = g.data;
  if (DEMO || !waiting || table) return;
  g.data.profile = takeUp(profile, waiting);
  g.data.table = waiting.run;
  if (!worn?.forGood) g.data.worn = waiting.worn; // or you have chosen another mouth for every run since then
  g.data.waiting = null;
  g.store();
}
