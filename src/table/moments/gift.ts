/** You give her the lamp that she has kissed. She puts her cards down, takes it in her hand, and is happy for a moment. */
import type { Event } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { flyToHerHand } from './inherhand.ts';
import './gift.css';

type Gift = Extract<Event, { type: 'gift' }>;

/** So long she looks at it, even if she has nothing to say. */
const HAPPY_MS = 1150;
const CARDS_ARE_BACK_MS = 240;

export async function giveLight(table: CardTable, { socket, lamp }: Gift): Promise<void> {
  const { g, fan, hud, mood, sounds, voice, words } = table;
  sounds.gift();
  fan.lower();
  hud.el.classList.add('is-hers');
  mood.isSurprised();
  await flyToHerHand(table, socket, lamp, 'a present');
  // She is going to point anew, and no part of her lies about it.
  fan.tags.takeAllOff();
  words.clearTags();
  table.lightInHerHand(true);
  g.world.lumi.flutter(1);
  await Promise.all([voice.sayIt('said'), g.wait(HAPPY_MS)]);
  table.lightInHerHand(false);
  mood.letGo();
  fan.raise();
  hud.el.classList.remove('is-hers');
  await g.wait(CARDS_ARE_BACK_MS);
}
