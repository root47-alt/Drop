/** Where a lesson lies, and what its arrow points at. The free space is over her wings, to the left and right of her head. */
import type { LessonId } from '../../content/lessons.ts';
import type { CardTable } from '../cardtable.ts';
import type { Side } from '../voice/bubbleart.ts';
import type { Spot } from './arrow.ts';
import { temptation } from './plan.ts';

export interface Place {
  side: Side;
  /** The left edge of the paper. Without it, the paper lies beside her head. */
  left?: number;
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
const SWITCH: Spot = [1534, 890];
const POCKET: Spot = [1616, 548];
const FUSE: Spot = [1876, 322];
/** The slip over the amps, and just above the first word that she says in her sleep. */
const NEXT_LIE: Spot = [1786, 586];
const SLEEP_TALK: Spot = [560, 908];
/** The room between the night note and the notebook. */
const BELOW_THE_NOTE = { left: 20, top: 458 };

export function placeOf(id: LessonId, table: CardTable): Place {
  const { fan, run, hud } = table;
  switch (id) {
    case 'take':
      return { side: 'right', top: 100, to: cornerOf(fan.spot(quietCard(table))), bend: -0.12 };
    case 'truth':
      return { side: 'right', top: 96, to: tagOf(table), bend: -0.12 };
    case 'switch':
    case 'enough':
      return { side: 'right', top: HIGHER, to: SWITCH, bend: -0.2 };
    case 'row':
      return { side: 'right', top: HIGHER, to: NEXT_LIE, bend: -0.2 };
    case 'notebook':
      return { side: 'left', top: FREE, to: pinkRowOf(hud.slips.el), bend: 0.2 };
    case 'word':
      return besideWord(table);
    case 'tempt':
      return besideLamp(table, temptation(run)?.socket ?? 0);
    case 'kiss':
    case 'give':
      return besideLamp(table, run.table.kissed[0]);
    case 'light': {
      const [x, y] = hud.meter.voltsAt;
      return { side: 'right', top: HIGHER, to: [x - 74, y - 20], bend: -0.2 };
    }
    case 'trick':
      return { side: 'right', top: 330, from: 1460, to: POCKET, bend: -0.6 };
    case 'fuse':
      return { side: 'right', top: FREE, to: FUSE, bend: 0.24 };
    case 'rule': {
      const { offsetTop, offsetHeight } = hud.night.el;
      return { side: 'left', top: FREE, to: [290, offsetTop + offsetHeight + 16], bend: 0.7 };
    }
    case 'sleep':
      return { side: 'left', ...BELOW_THE_NOTE, to: SLEEP_TALK, bend: 0.2 };
  }
}

/** The upper right corner of a card. */
const cornerOf = ([x, y]: Spot): Spot => [x + 26, y - 78];

/** The last card that nobody points at: the arrow hides no tag, and it takes no side. */
function quietCard({ fan, run }: CardTable): number {
  const cards = Array.from({ length: fan.size }, (_, card) => card);
  return cards.findLast((card) => run.table.claims.every((claim) => claim.card !== card)) ?? 0;
}

/** The end of the first row in the notebook that has nothing but lies. */
function pinkRowOf(notebook: HTMLElement): Spot {
  const { offsetLeft, offsetTop, offsetWidth, offsetHeight } =
    notebook.querySelector<HTMLElement>('.must-lie')!;
  return [notebook.offsetLeft + offsetLeft + offsetWidth, notebook.offsetTop + offsetTop + offsetHeight / 2];
}

/** Her mouth has nothing but lies on the first night. If it points at a card, that is the tag to look at. */
function tagOf({ fan, run }: CardTable): Spot {
  const { claims } = run.table;
  const { card } = claims.find(({ part }) => part === 'mouth') ?? claims[0];
  const [x, y] = fan.spot(card);
  return [x + 40, y - 40];
}

/** The tags hang on top of the two words. A lamp hangs over the left one, so the paper lies beside it. */
function besideWord({ run, words }: CardTable): Place {
  const { wordClaims } = run.table;
  const onRight = wordClaims.some(({ word }) => word === 'yours');
  const [x, y] = words.tagPlace(onRight ? 'yours' : 'mine');
  if (onRight) return { side: 'right', top: 150, to: [x + 4, y - 74], bend: 0.1 };
  const reach = 62 * wordClaims.length;
  return { side: 'left', ...BELOW_THE_NOTE, to: [x - reach, y], bend: -0.12 };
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
