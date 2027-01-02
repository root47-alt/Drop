/** You have lost the round, and every lamp with her kiss on it goes out for the rest of the night. */
import { TABLE } from '../../content/table.ts';
import { clamp } from '../../engine/ease.ts';
import { plural } from '../../engine/i18n.ts';
import type { Event, Run } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';

type LampOut = Extract<Event, { type: 'lamp out' }>;

/** It flares once more, so that everybody looks at it before it is dark. */
const LAST_FLARE_MS = 170;
const NEXT_LAMP_MS = 200;
const SIGN_MS = 1500;
/** The round goes on while the words still stand there. */
const LOOK_MS = 620;
/** Right below the dark glass: there the words cover no paper, and nothing that she says. */
const SIGN_BELOW = 64;
const SIGN_WIDTH = 460;

export async function putOutALamp(table: CardTable, { socket }: LampOut, run: Run): Promise<void> {
  const { g, strand, sounds } = table;
  strand.flare(socket);
  await g.wait(LAST_FLARE_MS);
  strand.show(run);
  sounds.lampOut();
  const { kissed } = run.table;
  const isTheLast = kissed.every((other) => run.sockets[other]?.dark ?? true);
  if (isTheLast) sayThatTheyAreOut(table, socket, kissed.length);
  await g.wait(isTheLast ? LOOK_MS : NEXT_LAMP_MS);
}

/** Once for all of them, where everybody is looking just now. */
function sayThatTheyAreOut({ g, hud, strand }: CardTable, socket: number, count: number): void {
  const [x, y] = strand.at(socket);
  const onTheStage = clamp(x, SIGN_WIDTH / 2 + 20, 1900 - SIGN_WIDTH / 2);
  const text = plural(count, g.tr(TABLE.goesOut.one), g.tr(TABLE.goesOut.many));
  hud.floats.pop(text, [onTheStage, y + SIGN_BELOW], 'small', SIGN_MS, SIGN_WIDTH);
}
