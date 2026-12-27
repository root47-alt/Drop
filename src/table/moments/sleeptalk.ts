/** After a night that she has lost she talks in her sleep: one sentence, and it is always true. The collection keeps it. */
import { MUMBLES } from '../../content/mumbles.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { hearMumble } from '../../rules/books.ts';
import type { CardTable } from '../cardtable.ts';

/** Time to read on after the last word. A click goes on at once. */
const TO_READ_MS = 1500;

/** The next sentence. None comes twice before she has said them all. */
export function nextMumble(g: Game): T {
  const { id, write } = g.bag('mumble', MUMBLES)!;
  g.data.profile = hearMumble(g.data.profile, id);
  g.store();
  return write;
}

/** Watt can wait until you have read it. */
export async function talkInHerSleep({ g, sleeper, voice }: CardTable): Promise<void> {
  g.dir.hold(); // Whoever has hurried her fall still gets to read this.
  sleeper.stir();
  await voice.mumble(nextMumble(g));
  await g.wait(TO_READ_MS);
}
