/** A page over the living picture of the table: only she and her lamps stay in it. */
import type { CardTable } from '../cardtable.ts';
import type { Dimmer } from './dimmer.ts';

/** Cards, numbers and papers of the table leave, and the page holds the light of the room. The answer puts everything back. */
export function clearTheTable(table: CardTable, room: Dimmer): () => void {
  const { g, fan, partners, hud, sleeper } = table;
  const { strand, backdrop } = g.world;
  fan.clear();
  partners.clear();
  g.world.clearCards();
  hud.say(null);
  hud.el.classList.add('rs-away');
  g.world.strand = room;
  g.world.backdrop = null;
  return () => {
    sleeper.wakeUp();
    hud.el.classList.remove('rs-away');
    Object.assign(g.world, { strand, backdrop, rim: 0 });
    g.ui.hush();
  };
}
