/** A trick leaves your pocket, flies to where it is needed, and does its work. */
import type { Event, Run } from '../../rules/model.ts';
import type { TrickId } from '../../rules/tricks.ts';
import type { CardTable } from '../cardtable.ts';
import { flash } from '../flash.ts';
import { trickUrl } from '../hud/pockets.ts';

type TrickEvent = Extract<Event, { type: 'trick' }>;
type Effect = (table: CardTable, event: TrickEvent, run: Run) => Promise<void> | void;

const ABOVE_THE_FAN = [960, 540] as const;

export async function showTrick(table: CardTable, event: TrickEvent, run: Run): Promise<void> {
  const { g, hud, sounds } = table;
  const from = hud.pockets.placeOf(event.trick);
  const to = targetOf(table, event);
  hud.pockets.show(run);
  sounds.trick();
  await hud.floats.carry(trickUrl(event.trick), from, to, 1.25, 420);
  await EFFECTS[event.trick]?.(table, event, run);
  await g.wait(160);
}

function targetOf(
  { fan, strand, mood }: CardTable,
  { card, socket, part }: TrickEvent,
): readonly [number, number] {
  if (card !== undefined) return fan.spot(card);
  if (socket !== undefined) return strand.at(socket);
  if (part) return mood.mouthOf(part, 1920);
  return ABOVE_THE_FAN;
}

/** What one sees at once. Whatever lasts longer is shown by the signs on the table. */
const EFFECTS: Partial<Record<TrickId, Effect>> = {
  async flashlight({ g, fan, sounds }, { card }) {
    flash(g, [1, 0.95, 0.75], 0.25, 240);
    fan.open(card!);
    sounds.turnCard();
    await g.wait(420);
  },

  async photo({ g, mood, sounds }) {
    mood.smileForAPhoto();
    sounds.camera();
    flash(g, [1, 1, 1], 0.75, 420);
    await g.wait(300);
  },

  async magnifier({ g, fan, sounds }, _event, run) {
    fan.judge(run.table.claims, run.table.slips);
    sounds.tag();
    await g.wait(300);
  },

  async sugar({ g, mood, sounds }, { part }) {
    mood.light([part!]);
    sounds.sip();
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

  async coffee({ g, hud, sounds }, _event, run) {
    hud.night.show(run);
    sounds.sip();
    await g.wait(300);
  },

  async alarm({ g, partners, sounds }) {
    sounds.alarm();
    g.world.shake(0.5);
    partners.jump();
    await g.wait(420);
  },
};
