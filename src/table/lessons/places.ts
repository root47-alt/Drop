/** Where a lesson lies, and what its arrow points at. The free space is over her wings, to the left and right of her head. */
import type { LessonId } from '../../content/lessons.ts';
import type { Part } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import type { Side } from '../voice/bubbleart.ts';
import type { Spot } from './arrow.ts';
import { cardWithTwoTags, certainLie, refilled, temptation, type Moment } from './plan.ts';

export interface Place {
  side: Side;
  /** The left edge of the paper. Without it, the paper lies beside her head. */
  left?: number;
  /** The upper edge of the paper. */
  top: number;
  /** Where there is much room to the side and little below. */
  wide?: boolean;
  arrow?: Pointer;
  /** The middles of the tags on her cards. You need them for your choice, so the paper moves aside for them. */
  tags?: readonly Spot[];
}

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Pointer {
  /** Where the arrow leaves the paper, from left to right. Without it, that is where the target is nearest. */
  from?: number;
  /** The tip of the arrow. */
  to: Spot;
  /** How far the arrow swings out to its left. */
  bend: number;
}

/** Below the lamps, and where the string is still empty with only a few of them, as in the first nights. */
const FREE = 288;
const HIGHER = 190;
/** For a tall paper: with three cards below its text, or with many words. The meter begins at 610, and its numbers can reach below the paper. */
const TALL = 96;
/** Between the tube and the tags that hang on "Yours!". */
const ABOVE_THE_TAGS = 76;
/** Things that never move (hud/switch.css, hud/pockets.css). */
const SWITCH: Spot = [1534, 890];
const POCKET: Spot = [1616, 548];
/** Right above the fuse, or above its empty place. */
const FUSE: Spot = [1846, 324];
/** The slip over the amps, and the edge of the table in front of her: her sentences come up below it, however long they are. */
const NEXT_LIE: Spot = [1752, 572];
const SLEEP_TALK: Spot = [528, 866];
/** The corner with the button for the menu, and the question mark below it. */
const MENU: Spot = [132, 92];
const HELP: Spot = [116, 214];
/** The room between the night note and the notebook. */
const BELOW_THE_NOTE = { left: 20, top: 458 };
/** While you look for the right word, nobody needs the night note. Here a paper hides neither the words nor her tags. */
const OVER_THE_NOTE = { left: 6, top: 296 };
/** Her head is in the middle, and so are the cards that it hides from neither side. */
const MIDDLE = 960;
/** A tag hangs further out and higher than the middle of the strip of its card that shows. */
const TAG = { out: 24, up: 16, half: 58 };
/** Further out the paper would hide more than it shows: the number of the night, or the light. */
const ASIDE_AT_MOST = 96;

export const placeOf = (id: LessonId, table: CardTable, moment: Moment): Place => ({
  ...usualPlace(id, table, moment),
  tags: tagsOnHerCards(table),
});

/** How far a paper beside her head has to move, so that it lies on none of the tags. */
export function stepAside({ left, right, bottom }: Box, side: Side, tags: readonly Spot[] = []): number {
  const under = tags.filter(([, y]) => y - TAG.half < bottom);
  const covered = under.map(([x]) => (side === 'left' ? right - (x - TAG.half) : x + TAG.half - left));
  const far = Math.min(ASIDE_AT_MOST, Math.max(0, ...covered));
  return side === 'left' ? -far : far;
}

function tagsOnHerCards({ run, fan }: CardTable): Spot[] {
  if (run.phase !== 'card') return [];
  return run.table.claims.map(({ card }) => {
    const [x, y] = fan.spot(card);
    return [x + (x < MIDDLE ? -TAG.out : TAG.out), y - TAG.up];
  });
}

function usualPlace(id: LessonId, table: CardTable, moment: Moment): Place {
  const { run, hud } = table;
  switch (id) {
    case 'take':
      return besideCard(table, certainLie(run)?.card ?? 0);
    case 'both':
      return besideCard(table, cardWithTwoTags(run) ?? 0);
    case 'truth':
      return { side: 'right', top: TALL };
    case 'jackpot':
      return { side: 'right', top: HIGHER };
    case 'switch':
    case 'enough':
    case 'more':
      return { side: 'right', top: HIGHER, arrow: { to: SWITCH, bend: -0.2 } };
    case 'row':
      // Between your pockets and the numbers there is just room for an arrow that runs almost straight.
      return { side: 'right', top: TALL, arrow: { to: NEXT_LIE, bend: -0.08 } };
    case 'notebook':
      return { side: 'left', top: FREE, arrow: { to: endOf(hud.slips.el, '.must-lie'), bend: 0.2 } };
    case 'fresh':
      return { side: 'left', top: FREE, arrow: { to: rowOf(hud.slips.el, refilled(moment)), bend: 0.2 } };
    case 'learned':
      return { side: 'left', top: FREE, arrow: { to: endOf(hud.slips.el, 'h3'), bend: 0.2 } };
    case 'bribe':
      return { side: 'left', ...OVER_THE_NOTE, arrow: { to: endOf(hud.slips.el, 'h3'), bend: 0.2 } };
    case 'word':
      return besideWord(table);
    case 'tempt':
      return besideLamp(table, temptation(run)?.socket ?? 0);
    case 'kiss':
    case 'give':
      return besideLamp(table, run.table.kissed[0]);
    case 'light': {
      const [x, y] = hud.meter.voltsAt;
      return { side: 'right', top: HIGHER, arrow: { to: [x - 74, y - 20], bend: -0.2 } };
    }
    case 'trick':
      return { side: 'right', top: 330, arrow: { from: 1460, to: POCKET, bend: -0.6 } };
    case 'fuse':
    case 'last':
      return { side: 'right', top: HIGHER, arrow: { to: FUSE, bend: 0.24 } };
    case 'rule': {
      const { offsetTop, offsetHeight } = hud.night.el;
      return {
        side: 'left',
        top: FREE,
        arrow: { to: [290, offsetTop + offsetHeight + 16], bend: 0.7 },
      };
    }
    case 'tenth':
      return { side: 'left', top: FREE, arrow: { to: MENU, bend: 0.2 } };
    case 'help':
      return { side: 'left', top: FREE, arrow: { to: HELP, bend: 0.2 } };
    case 'sleep':
      return { side: 'left', ...BELOW_THE_NOTE, arrow: { to: SLEEP_TALK, bend: 0.2 } };
  }
}

/** The paper hangs on the same side of her head as the card, so that the arrow crosses nothing else. */
function besideCard({ fan }: CardTable, card: number): Place {
  const [x, y] = fan.spot(card);
  const isLeft = x < MIDDLE;
  const outward = isLeft ? -1 : 1;
  return {
    side: isLeft ? 'left' : 'right',
    top: HIGHER,
    arrow: { to: [x + outward * 34, y - 96], bend: outward * -0.12 },
  };
}

/** The end of this line in the notebook. */
function endOf(notebook: HTMLElement, line: string): Spot {
  const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = notebook.querySelector<HTMLElement>(line)!;
  return [notebook.offsetLeft + offsetLeft + offsetWidth, notebook.offsetTop + offsetTop + offsetHeight / 2];
}

const rowOf = (notebook: HTMLElement, part: Part | null): Spot =>
  endOf(notebook, `[data-part='${part ?? 'mouth'}']`);

/**
 * Above the right word there is room for a paper, but not for a lamp as well that you could give her now. Above the left
 * one there are always lamps. The tags hang on top of the words, so the arrow needs one of them on the right.
 */
function besideWord({ run, words }: CardTable): Place {
  const { wordClaims, kissed } = run.table;
  if (kissed.some((socket) => socket >= 4)) return { side: 'left', ...OVER_THE_NOTE };
  const place: Place = { side: 'right', top: ABOVE_THE_TAGS, wide: true };
  if (!wordClaims.some(({ word }) => word === 'yours')) return place;
  const [x, y] = words.tagPlace('yours');
  return { ...place, arrow: { to: [x + 4, y - 108], bend: 0.1 } };
}

/** Lamps hang right above the papers, so the arrow climbs up beside its lamp, on the side that is nearer to her. */
function besideLamp({ strand }: CardTable, socket: number): Place {
  const [x, y] = strand.at(socket);
  const inward = socket < 4 ? 1 : -1;
  return {
    side: socket < 4 ? 'left' : 'right',
    top: FREE,
    arrow: { from: x + inward * 130, to: [x + inward * 50, y + 16], bend: inward * -0.2 },
  };
}
