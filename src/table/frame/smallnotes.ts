/** Scraps of paper on the result page: what is new on your wall, and what to aim at in the next run. */
import { ENDING, RESULT } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { News } from '../../rules/books.ts';
import { DEEDS } from '../../rules/deeds.ts';
import { endingKind, type EndingId } from '../../rules/endings.ts';
import { LAMP_IDS, type LampId } from '../../rules/lamps.ts';
import { isClose, nextPicture, type Nearly } from '../../rules/nearly.ts';
import { HARDEST_TARIFF } from '../../rules/tariffs.ts';
import { note } from '../../ui/parts.ts';
import { INK, ring, spot, svg } from '../../ui/scrawl.ts';
import { amount } from '../numbers.ts';
import { hangingLamp } from './hanglamp.ts';
import { moonFor } from './moon.ts';
import './smallnotes.css';

/** More of them would not fit side by side. */
const MOST_BULBS = 5;
const MOST_LAMPS = 6;
/** Room for one lamp on the paper. */
const LAMP_WIDTH = 78;

/** What is waiting already, or what was nearly done. Whoever has done everything plays for the last pictures and for the moons. */
export function reasonToPlayOn(g: Game, { waiting, nearly }: News, isWon: boolean): HTMLElement {
  if (waiting) return waitingNote(g, waiting);
  if (nearly) return nearlyNote(g, nearly);
  const picture = nextPicture(g.data.profile);
  return picture && !isWon ? pictureNote(g, picture) : moonsNote(g);
}

/** Lamps that were yours for the first time. */
export function firstsNote(g: Game, lamps: readonly LampId[]): HTMLElement {
  const pictures = lamps.slice(0, MOST_LAMPS).map((id, nth) => {
    const lamp = hangingLamp(id, { look: 'lit', size: 0.56, cable: 14 });
    lamp.style.left = `${LAMP_WIDTH * (nth + 0.5)}px`;
    return lamp;
  });
  return scrap(12, h('h3', null, g.tr(RESULT.newOnYourWall)), h('div.fr-row', null, ...pictures));
}

/** So much is still to come for what you have done already. */
function waitingNote(g: Game, count: number): HTMLElement {
  const heading = count === 1 ? g.tr(RESULT.oneToCome) : g.tr(RESULT.stillToCome, { n: count });
  return scrap(23, h('h3', null, heading), h('p', null, g.tr(RESULT.aFewAfterEveryRun)));
}

/** The deed that was closest to being done. It is there to make the next run start. */
function nearlyNote(g: Game, nearly: Nearly): HTMLElement {
  const { deed, have, need } = nearly;
  const heading = isClose(nearly)
    ? h('h3', null, g.tr(RESULT.nearly), need <= MOST_BULBS && bulbs(have, need), count(g, have, need))
    : h('h3', null, g.tr(RESULT.forNextTime));
  return scrap(31, heading, h('p', null, g.tr(DEEDS[deed].text)));
}

/** All deeds are done, but one of the last pictures is still dark. */
const pictureNote = (g: Game, id: EndingId): HTMLElement =>
  scrap(41, h('h3', null, g.tr(ENDING.unseen)), h('p', null, g.tr(endingKind(id).hint)));

/** Hangs between the lamps when they have got their very first moons: what they are, and how they grow. */
export function firstMoonsNote(g: Game): HTMLElement {
  const growing = [1, HARDEST_TARIFF / 2, HARDEST_TARIFF].map(moonFor);
  const paper = h(
    'div.fr-firstmoons',
    null,
    h('span', null, ...growing),
    h('p', null, g.tr(RESULT.whatMoonsAre)),
  );
  requestAnimationFrame(() => note(paper, { seed: 17, drop: 9, line: 5 }));
  return paper;
}

/** All deeds are done. What is left is the wall of lamps. */
function moonsNote(g: Game): HTMLElement {
  const have = Object.keys(g.data.profile.moons).length;
  const heading = h('h3', null, moonFor(HARDEST_TARIFF), g.tr(RESULT.moons), count(g, have, LAMP_IDS.length));
  return scrap(37, heading, h('p', null, g.tr(RESULT.aMoonForEach)));
}

const count = (g: Game, have: number, need: number): HTMLElement =>
  h('em', null, g.tr(RESULT.count, { have: amount(have), need: amount(need) }));

function scrap(seed: number, ...lines: HTMLElement[]): HTMLElement {
  const paper = h('div.fr-scrap', null, ...lines);
  requestAnimationFrame(() => note(paper, { seed, ear: 'br', drop: 8, line: 5 }));
  return paper;
}

/** One light for every time it happened, and an empty ring for every time it did not. */
function bulbs(have: number, need: number): HTMLElement {
  const step = 28;
  const marks = Array.from({ length: need }, (_, nth) => {
    const x = 15 + nth * step;
    return nth < have
      ? spot(x, 15, 13, INK, nth) + spot(x, 15, 9, '#ffd45c', nth + 3)
      : ring(x, 15, 10, 3, INK, nth + 5);
  });
  return h('span', { html: svg(need * step + 4, 30, marks.join('')) });
}
