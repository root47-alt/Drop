/** Where a lesson lies, and what its arrow points at. The free space is over her wings, to the left and right of her head. */
import type { LessonId } from '../../content/lessons.ts';
import type { CardTable } from '../cardtable.ts';
import type { Side } from '../voice/bubble.ts';
import type { Spot } from './arrow.ts';
import { temptingSocket } from './plan.ts';

export interface Place {
  side: Side;
  /** The upper edge of the paper. */
  top: number;
  /** Where the arrow leaves the paper, from left to right. Without it, that is where the target is nearest. */
  from?: number;
  /** The tip of the arrow. */
  to: Spot;
  /** How far the arrow swings out to its left. */
  bend: number;
}

/** Below the lamps, and (with only a few lamps, as in the first round of all) where the string is still empty. */
const FREE = 288;
const HIGHER = 190;
/** Things that never move (table.css). */
const NOTEBOOK: Spot = [336, 710];
const SWITCH: Spot = [1534, 890];
const POCKET: Spot = [1614, 394];
const FUSE: Spot = [1874, 318];

export function placeOf(id: LessonId, table: CardTable): Place {
  const { fan, run, hud } = table;
  switch (id) {
    case 'take':
      return { side: 'left', top: FREE, to: cornerOf(fan.spot(0)), bend: 0.12 };
    case 'truth':
      return { side: 'right', top: 96, to: tagOf(table), bend: -0.12 };
    case 'switch':
      return { side: 'right', top: HIGHER, to: SWITCH, bend: -0.2 };
    case 'notebook':
      return { side: 'left', top: FREE, to: NOTEBOOK, bend: 0.2 };
    case 'word':
      return { side: 'left', top: FREE, to: [590, 640], bend: 0.1 };
    case 'kiss':
      return besideLamp(table, run.table.kissed[0]);
    case 'tempt':
      return signOfLamp(table, temptingSocket(run) ?? 0);
    case 'give':
      return besideLamp(
        table,
        run.sockets.findIndex((lamp) => lamp && !lamp.dark),
      );
    case 'light': {
      const [x, y] = hud.meter.voltsAt;
      return { side: 'right', top: HIGHER, to: [x - 74, y - 20], bend: -0.2 };
    }
    case 'trick':
      return { side: 'right', top: 330, from: 1460, to: POCKET, bend: 0.35 };
    case 'fuse':
      return { side: 'right', top: FREE, to: FUSE, bend: 0.24 };
    case 'rule': {
      const { offsetTop, offsetHeight } = hud.night.el;
      return { side: 'left', top: FREE, to: [250, offsetTop + offsetHeight + 22], bend: 0.3 };
    }
    case 'sleep':
      return { side: 'right', top: FREE, to: [1130, 470], bend: 0.2 };
  }
}

/** The upper left corner of her first card. */
const cornerOf = ([x, y]: Spot): Spot => [x - 26, y - 78];

/** Her mouth has nothing but lies on the first night. If it points at a card, that is the tag to look at. */
function tagOf({ fan, run }: CardTable): Spot {
  const { claims } = run.table;
  const { card } = claims.find(({ part }) => part === 'mouth') ?? claims[0];
  const [x, y] = fan.spot(card);
  return [x + 40, y - 40];
}

/** Lamps hang right above the papers, so the arrow climbs up beside its lamp, on the side that is nearer to her. */
function besideLamp({ strand }: CardTable, socket: number): Place {
  const [x, y] = strand.at(socket);
  const inward = socket < 4 ? 1 : -1;
  return {
    side: socket < 4 ? 'left' : 'right',
    top: FREE,
    from: x + inward * 130,
    to: [x + inward * 50, y + 16],
    bend: inward * -0.2,
  };
}

/** The little sign with a part of her hangs to the left of its lamp. */
function signOfLamp(table: CardTable, socket: number): Place {
  const [x, y] = table.strand.at(socket);
  return { ...besideLamp(table, socket), to: [x - 44, y - 60] };
}
