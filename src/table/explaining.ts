/**
 * What lies on the table says in one line what it is, as soon as the mouse rests on it.
 * Her cards, the lamps and the tricks have larger papers of their own (looking.ts).
 */
import { EXPLAIN } from '../content/explain.ts';
import { LESSONS } from '../content/lessons.ts';
import { plural, tr } from '../engine/i18n.ts';
import type { Pt } from '../engine/stage.ts';
import type { Run } from '../rules/model.ts';
import { pairsBeforeTheSwitch } from '../rules/round.ts';
import { stickerKind } from '../rules/stickers.ts';
import { trickKind } from '../rules/tricks.ts';
import type { CardTable } from './cardtable.ts';
import type { Hud } from './hud/hud.ts';
import type { Waiting } from './hud/meter.ts';
import { boxOf, isInside, type Box } from './hud/middleof.ts';
import type { Thing as Place } from './lessons/opening.ts';
import { watts } from './numbers.ts';

export interface Thing {
  text: string;
  box: Box;
  /** On this side of it hangs the paper. */
  side: 'left' | 'above' | 'below';
}

/** The tube is painted on the stage. The numbers below it are as wide as this. */
const TUBE: Box = { left: 640, top: 0, right: 1280, bottom: 112 };

interface Entry {
  /** On the very first night it may still be missing (lessons/opening.ts). */
  place: Place;
  /** What one sees of it: something on the page, or a part of the painted stage. */
  at: HTMLElement | Box;
  side: Thing['side'];
  /** The paper hangs beside this, so that it covers none of the numbers around. */
  partOf?: HTMLElement;
  text: (run: Run) => string;
}

/** What lies under the mouse, if it has something to say. */
export function thingUnder(table: CardTable, p: Pt): Thing | null {
  const { g, hud, run } = table;
  const missing = hud.el.dataset.missing?.split(' ') ?? [];
  for (const { place, at, side, partOf, text } of entries(hud, run)) {
    if (missing.includes(place)) continue;
    const box = at instanceof HTMLElement ? boxOf(g, at) : at;
    if (!isInside(p, box)) continue;
    const around = partOf ? boxOf(g, partOf) : box;
    return {
      text: text(run),
      box: { ...box, left: around.left, top: side === 'above' ? around.top : box.top },
      side,
    };
  }
  return null;
}

function entries({ pockets, meter, slips, night }: Hud, { phase }: Run): Entry[] {
  // While the two words stand beside her, a paper to the left of the meter would lie on "Yours!".
  const besideTheMeter = { side: phase === 'word' ? 'above' : 'left', partOf: meter.el } as const;
  return [
    { place: 'dust', at: pockets.purse, side: 'left', text: () => tr(EXPLAIN.dust) },
    { place: 'fuse', at: pockets.fuse, side: 'left', text: aboutTheFuse },
    { place: 'row', at: meter.row, ...besideTheMeter, text: aboutTheNextLie },
    ...meter.badges.map(aboutTheBadge),
    { place: 'charge', at: meter.charge, ...besideTheMeter, text: () => tr(LESSONS.light) },
    { place: 'switch', at: meter.lever, ...besideTheMeter, text: aboutTheSwitch },
    {
      place: 'head',
      at: TUBE,
      side: 'below',
      text: ({ limit }) => tr(EXPLAIN.head, { watts: watts(limit) }),
    },
    { place: 'night', at: night.moons, side: 'below', text: aboutTheRounds },
    { place: 'notebook', at: slips.el, side: 'above', text: () => tr(LESSONS.notebook) },
  ];
}

const aboutTheFuse = ({ fuses }: Run): string => tr(fuses ? EXPLAIN.fuse : EXPLAIN.noFuse);

const aboutTheNextLie = ({ inARow }: Run): string => tr(EXPLAIN.nextLie, { n: inARow + 1 });

const aboutTheRounds = ({ round, rounds }: Run): string =>
  plural(rounds - round, tr(EXPLAIN.rounds.one), tr(EXPLAIN.rounds.many));

const aboutTheSwitch = (run: Run): string =>
  run.phase === 'word' ? tr(EXPLAIN.wordFirst) : tr(EXPLAIN.locked, { n: pairsBeforeTheSwitch(run) });

/** A trick that has been used and waits for its moment, or the umbrella that hangs over the next Blackout. */
function aboutTheBadge(badge: HTMLElement): Entry {
  const what = badge.dataset.what as Waiting;
  const { name, text } = what === 'umbrella' ? stickerKind(what) : trickKind(what);
  return { place: 'charge', at: badge, side: 'left', text: () => `${tr(name)}: ${tr(text)}` };
}
