/**
 * What lies on the table says in one line what it is, as soon as the mouse rests on it or the arrow keys come by.
 * Her cards, the lamps and the tricks have larger papers of their own (looking.ts).
 */
import { EXPLAIN } from '../content/explain.ts';
import { LESSONS } from '../content/lessons.ts';
import { plural, tr, type T } from '../engine/i18n.ts';
import type { Pt } from '../engine/stage.ts';
import type { Game } from '../game.ts';
import type { Run } from '../rules/model.ts';
import { isLastNight } from '../rules/night.ts';
import { afterSwitch } from '../rules/odds.ts';
import { pairsBeforeTheSwitch } from '../rules/round.ts';
import { stickerKind } from '../rules/stickers.ts';
import { trickKind } from '../rules/tricks.ts';
import type { CardTable } from './cardtable.ts';
import type { Hud } from './hud/hud.ts';
import type { Waiting } from './hud/meter.ts';
import { boxOf, isInside, type Box } from './hud/middleof.ts';
import type { Thing as Place } from './lessons/opening.ts';
import { watts } from './numbers.ts';
import { wantsScenes } from './scenes.ts';
import { trueSum } from './truesum.ts';

/** What the paper about something says, and where it hangs. */
export interface Paper {
  text: string;
  box: Box;
  /** On this side of the box. */
  side: 'left' | 'above' | 'below';
}

/** On this side of her cards and lamps the arrow keys find something that explains itself. */
export type Way = 'up' | 'left' | 'right';

/** The tube is painted on the stage. The numbers below it are as wide as this. */
const TUBE: Box = { left: 640, top: 0, right: 1280, bottom: 112 };

/**
 * The left edge of the paper about a badge. It hangs above the badges, because to the left of them is her eye. While you
 * look for the right word, it leaves room for the tags on "Yours!".
 */
const BADGE_PAPER = { card: 1180, word: 1440 };

export interface Thing {
  /** On the very first night it may still be missing (lessons/opening.ts). */
  place: Place;
  /** What one sees of it: something on the page, or a part of the painted stage. */
  at: HTMLElement | Box;
  side: Paper['side'];
  /** The paper hangs beside this, so that it covers none of the numbers around. */
  partOf?: Box;
  /** Null: the keys get there anyway, or nobody misses it there. */
  way: Way | null;
  text: (run: Run) => string;
}

/** What lies under the mouse, if it has something to say. */
export const thingUnder = (table: CardTable, p: Pt): Thing | undefined =>
  thingsOn(table).find(({ at }) => isInside(p, areaOf(table.g, at)));

/** Everything on the table that can say what it is, from top to bottom. */
export function thingsOn({ hud, run }: CardTable): Thing[] {
  const missing = hud.el.dataset.missing?.split(' ') ?? [];
  return things(hud, run).filter(({ place }) => !missing.includes(place));
}

export function paperAbout({ at, side, partOf, text }: Thing, { g, run }: CardTable): Paper {
  const box = areaOf(g, at);
  const { left, top } = partOf ?? box;
  return { text: text(run), box: { ...box, left, top: side === 'above' ? top : box.top }, side };
}

export const areaOf = (g: Game, at: Thing['at']): Box => (at instanceof HTMLElement ? boxOf(g, at) : at);

function things({ pockets, meter, slips, night }: Hud, run: Run): Thing[] {
  // While the two words stand beside her, a paper to the left of the meter would lie on "Yours!".
  const isWord = run.phase === 'word';
  const besideTheMeter = { side: isWord ? 'above' : 'left', partOf: meter.room } as const;
  return [
    { place: 'head', at: TUBE, side: 'below', way: 'up', text: aboutHerHead },
    { place: 'night', at: night.moons, side: 'below', way: 'left', text: aboutTheRounds },
    { place: 'notebook', at: slips.el, side: 'above', way: 'left', text: () => tr(EXPLAIN.list) },
    { place: 'dust', at: pockets.purse, side: 'left', way: 'right', text: () => tr(EXPLAIN.dust) },
    { place: 'fuse', at: pockets.fuse, side: 'left', way: 'right', text: aboutTheFuse },
    ...pockets.empty.map((pocket) => anEmptyPocket(pocket)),
    { place: 'row', at: meter.row, ...besideTheMeter, way: 'right', text: aboutTheNextLie },
    ...meter.badges.map((badge) =>
      aboutTheBadge(badge, run, { ...meter.room, left: BADGE_PAPER[isWord ? 'word' : 'card'] }),
    ),
    { place: 'charge', at: meter.charge, ...besideTheMeter, way: 'right', text: () => tr(LESSONS.light) },
    { place: 'switch', at: meter.lever, ...besideTheMeter, way: null, text: aboutTheSwitch },
  ];
}

const aboutHerHead = ({ limit }: Run): string => tr(EXPLAIN.head, { watts: watts(limit) });

const aboutTheFuse = ({ fuses }: Run): string => tr(fuses ? EXPLAIN.fuse : EXPLAIN.noFuse);

const anEmptyPocket = (at: HTMLElement): Thing => ({
  place: 'tricks',
  at,
  side: 'left',
  way: null,
  text: () => tr(EXPLAIN.pocket),
});

const aboutTheNextLie = ({ inARow }: Run): string => tr(EXPLAIN.nextLie, { n: inARow + 1 });

const aboutTheRounds = ({ round, rounds }: Run): string =>
  plural(rounds - round, tr(EXPLAIN.rounds.one), tr(EXPLAIN.rounds.many));

const aboutTheSwitch = (run: Run): string =>
  run.phase === 'word' ? tr(EXPLAIN.wordFirst) : tr(EXPLAIN.locked, { n: pairsBeforeTheSwitch(run) });

/** What the switch does now, in words: the numbers beside it say the same. */
export function aboutFlipping({ g, run }: CardTable): string {
  const { dust, sentences } = afterSwitch(run);
  return tr(whatItBrings(g, run, dust, sentences), {
    watts: watts(trueSum(run).watts),
    dust,
    n: sentences,
  });
}

function whatItBrings(g: Game, run: Run, dust: number, sentences: number): T {
  const { theWeek, dustOnly, dustAndOneThing, dustAndThings } = EXPLAIN.enough;
  if (!dust) return EXPLAIN.switch;
  if (isLastNight(run)) return theWeek;
  if (!wantsScenes(run, g.data.settings)) return dustOnly;
  return sentences > 1 ? dustAndThings : dustAndOneThing;
}

/** A trick that has been used and waits for its moment, or the umbrella that hangs over the next Blackout. */
function aboutTheBadge(badge: HTMLElement, run: Run, partOf: Box): Thing {
  const what = badge.dataset.what as Waiting;
  const { name } = what === 'umbrella' ? stickerKind(what) : trickKind(what);
  const text = (): string => `${tr(name)}: ${whileItWaits(what, run)}`;
  return { place: 'charge', at: badge, side: 'above', partOf, way: 'right', text };
}

function whileItWaits(what: Waiting, { table }: Run): string {
  if (what === 'umbrella') return tr(EXPLAIN.umbrellaIsUp);
  const { one, many } = EXPLAIN.sugarLeft;
  return what === 'sugar' ? plural(table.magic.sweetCards, tr(one), tr(many)) : tr(trickKind(what).text);
}
