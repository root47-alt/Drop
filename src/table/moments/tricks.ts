/** A trick leaves your pocket, flies to where it is needed, and does its work. */
import type { Event, Run } from '../../rules/model.ts';
import type { TrickId } from '../../rules/tricks.ts';
import type { CardTable } from '../cardtable.ts';
import { flash } from '../flash.ts';
import { trickUrl } from '../trickart.ts';
import { HER_FAN, HER_HAND, type Place } from '../ways.ts';
import { giveLetter } from './letter.ts';

type TrickEvent = Extract<Event, { type: 'trick' }>;
type Effect = (table: CardTable, event: TrickEvent, run: Run) => Promise<void> | void;

/** So long she holds up the card that you shine at. A click is enough to go on. */
const A_GOOD_LOOK_MS = 1100;
const MIDDLE_OF_THE_STRAND = 3;
const YOUR_CARDS: Place = [960, 960];
/** Where a trick goes that has not been pointed at anything. Without a place here it goes to her cards. */
const GOALS: Partial<Record<TrickId, (table: CardTable) => Place>> = {
  sugar: () => HER_HAND,
  gloves: ({ hud }) => hud.meter.middle,
  cord: ({ hud }) => hud.meter.middle,
  coffee: ({ hud }) => hud.night.moonsAt,
  box: ({ strand }) => strand.at(MIDDLE_OF_THE_STRAND),
  alarm: () => YOUR_CARDS,
};
export async function showTrick(table: CardTable, event: TrickEvent, run: Run): Promise<void> {
  const { g, hud, sounds } = table;
  const from = hud.pockets.placeOf(event.trick);
  hud.pockets.show(run);
  sounds.trick(event.trick);
  if (event.trick === 'letter') return giveLetter(table, from);
  const to = targetOf(table, event);
  await hud.floats.carry(trickUrl(event.trick), from, to, 1.25, 420);
  await EFFECTS[event.trick]?.(table, event, run);
  await g.wait(160);
}

function targetOf(table: CardTable, { trick, card, socket }: TrickEvent): Place {
  if (card !== undefined) return table.fan.spot(card);
  if (socket !== undefined) return table.strand.at(socket);
  return GOALS[trick]?.(table) ?? HER_FAN;
}

/** What one sees at once. Whatever lasts longer is shown by the signs on the table. */
const EFFECTS: Partial<Record<TrickId, Effect>> = {
  async flashlight({ g, fan, sounds }, { card }) {
    flash(g, [1, 0.95, 0.75], 0.25, 240);
    sounds.turnCard();
    await fan.holdUp(card!, A_GOOD_LOOK_MS);
    await g.wait(200);
  },

  async photo({ g, mood }) {
    mood.smileForAPhoto();
    flash(g, [1, 1, 1], 0.75, 420);
    await g.wait(300);
  },

  async magnifier({ g, fan, sounds }, _event, run) {
    fan.tags.judge(run.table.claims);
    sounds.tag();
    await g.wait(300);
  },

  async sugar({ g, mood }, { part }) {
    mood.light([part!]);
    await g.wait(300);
  },

  async box({ g, strand, sounds }, _event, run) {
    strand.show(run);
    for (const socket of strand.litSockets) {
      strand.flare(socket);
      sounds.lamp(socket);
      await g.wait(60);
    }
  },

  async coffee({ g, hud }, _event, run) {
    hud.night.show(run);
    await g.wait(300);
  },

  async alarm({ g, partners }) {
    g.world.shake(0.5);
    partners.jump();
    await g.wait(420);
  },
};
