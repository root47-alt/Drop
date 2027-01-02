/**
 * The upper paper of the page after a run: everything that this run has brought into the game, each thing with a tick
 * for its deed. Nobody has to touch anything to see it. Whoever does gets the whole story on the paper below.
 */
import { BILL } from '../../content/bill.ts';
import { COLLECTION, RESULT, START } from '../../content/frame.ts';
import { GOALS } from '../../content/goals.ts';
import { JUST_CARDS } from '../../content/justcards.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { News } from '../../rules/books.ts';
import { DEEDS, type DeedId } from '../../rules/deeds.ts';
import { HARDEST_TARIFF, TARIFFS } from '../../rules/tariffs.ts';
import { doodlePic } from '../../ui/parts.ts';
import { freshlyDrawnMouth } from '../hermouth.ts';
import { aboutLamp, broughtBy, type Brought } from './brought.ts';
import { tickMark } from './checkbox.ts';
import { moonFor } from './moon.ts';
import { mouthPicture, type MouthFrame } from './mouthpicture.ts';
import type { AfterRun } from './nextbuttons.ts';
import { onPaper } from './onpaper.ts';
import { stampMark } from './stamp.ts';
import type { FrameSounds } from './sounds.ts';
import type { Label } from './whatnext.ts';
import './harvest.css';

/** So many things have a line of their own, with the deed below the name. */
const FEW = 3;
/** So many stand side by side with their names. If there are more, only the pictures are left. */
const SOME = 6;
type HowMany = 'few' | 'some' | 'crowd';
/** Your drawing is as large as a lamp. */
const MOUTH: MouthFrame = {
  width: 84,
  height: 84,
  middle: { x: 42, y: 42 },
  room: { width: 82, height: 58 },
};
/** From one thing to the next. */
const NEXT_THING_MS = 260;

export interface Thing extends Brought {
  /** What it was earned with. A tariff opens by itself. */
  deed?: DeedId;
  /** Nobody had asked for that deed yet. */
  isEarly?: boolean;
  /** A click on it leads there. */
  leadsTo?: AfterRun;
}

export class Harvest {
  readonly el: HTMLElement;
  readonly buttons: HTMLElement[];
  private howMany: HowMany;

  /** Null: this run has brought nothing. */
  static from(g: Game, sounds: FrameSounds, news: News): Harvest | null {
    const things = thingsOf(g, news);
    if (things.length) return new Harvest(g, sounds, BILL.brought, things);
    const firsts = news.firsts.map((id) => aboutLamp(g, id, RESULT.newInYourCollection));
    return firsts.length ? new Harvest(g, sounds, RESULT.newInYourCollection, firsts) : null;
  }

  private constructor(
    private readonly g: Game,
    private readonly sounds: FrameSounds,
    heading: T,
    private readonly things: readonly Thing[],
  ) {
    const isWithoutNames = things.length > SOME || heading === RESULT.newInYourCollection;
    this.howMany = isWithoutNames ? 'crowd' : things.length > FEW ? 'some' : 'few';
    this.buttons = things.map((thing) => this.button(thing));
    this.el = onPaper(
      h(
        `div.hv.${this.howMany}`,
        null,
        h('h2', null, g.tr(heading)),
        h('div.hv-things', null, ...this.buttons),
      ),
      { seed: 26, drop: 12, line: 5 },
    );
  }

  /** So high it may become, or nothing is left for what there is to do. A few with long stories stand side by side as well. */
  fitInto(height: number): void {
    const { el, howMany } = this;
    if (howMany !== 'few' || el.offsetHeight <= height) return;
    this.howMany = 'some';
    el.classList.replace('few', 'some');
  }

  /** The things line by line, as they stand on the paper: whatever begins further left than the one before it begins a new line. */
  get lines(): HTMLElement[][] {
    const lines: HTMLElement[][] = [];
    let end = Infinity;
    for (const button of this.buttons) {
      if (button.offsetLeft > end) lines.at(-1)!.push(button);
      else lines.push([button]);
      end = button.offsetLeft;
    }
    return lines;
  }

  /** What the paper below tells about each of them: whatever does not stand here already. */
  get stories(): Label[] {
    const { g, howMany } = this;
    return this.things.map(({ deed, isEarly, ...thing }) => {
      const what = deed && howMany !== 'few' ? [g.tr(DEEDS[deed].text)] : [];
      const when = isEarly ? [g.tr(GOALS.beforeItsTurn)] : [];
      return { ...thing, earned: [...what, ...when].join(' ') || undefined };
    });
  }

  /** A new way to play can be tried at once, and a new mouth can be put on. */
  get ways(): [HTMLElement, AfterRun][] {
    return this.things.flatMap(({ leadsTo }, nth) => (leadsTo ? [[this.buttons[nth], leadsTo]] : []));
  }

  /** The paper slides in, and then one thing after the other pops up on it. */
  async reveal(onLight: () => void): Promise<void> {
    const { g, sounds, buttons } = this;
    this.el.classList.add('there');
    sounds.paper();
    await g.wait(320);
    for (const [nth, button] of buttons.entries()) {
      button.classList.add('there');
      sounds.lightsUp(nth);
      onLight();
      await g.wait(NEXT_THING_MS);
    }
  }

  private button({ picture, name, text, deed, isEarly }: Thing): HTMLElement {
    const { g } = this;
    const story = deed ? g.tr(DEEDS[deed].text) : text;
    const mark = isEarly && h('em', null, g.tr(GOALS.doneEarly));
    const words = h('span', null, h('b', null, name), mark, h('small', null, story));
    // Its edge shows that it is chosen. The moth of the keys would sit on the words above it.
    return h(
      'button.hv-thing',
      { 'data-perch': 'none' },
      h('i.hv-picture', null, picture, deed && tickMark()),
      words,
    );
  }
}

const thingsOf = (g: Game, { arrived, tariffs, isFirstMoon, opensJustCards }: News): Thing[] => [
  ...aboutHerNewMouth(g),
  ...(opensJustCards ? [aboutJustCards(g)] : []),
  ...(tariffs.length ? [aboutTariffs(g, tariffs)] : []),
  ...(isFirstMoon ? [aboutMoons(g)] : []),
  ...arrived.flatMap(({ deed, isEarly, ...reward }) =>
    broughtBy(g, { deed, ...reward }).map((thing) => ({ ...thing, deed, isEarly })),
  ),
];

/** You drew it in this run. With the next one she puts on fresh lipstick, unless she may keep yours. */
function aboutHerNewMouth(g: Game): Thing[] {
  const mouth = freshlyDrawnMouth(g);
  if (!mouth) return [];
  return [
    {
      kind: g.tr(COLLECTION.yourDrawing),
      name: g.tr(BILL.newMouth),
      text: g.tr(BILL.sheMayKeepIt),
      picture: h('i.fr-brought.mouth', null, mouthPicture(mouth, MOUTH)),
      leadsTo: 'her mouth',
    },
  ];
}

/** With the first week that is won. */
const aboutJustCards = (g: Game): Thing => ({
  kind: g.tr(JUST_CARDS.isOpen),
  name: g.tr(JUST_CARDS.name),
  text: g.tr(JUST_CARDS.what),
  picture: h('i.fr-brought', null, doodlePic('cards', 74, '#4b2a86', 11, 4)),
  leadsTo: 'just cards',
});

/** They have just appeared above the lamps for the first time. */
const aboutMoons = (g: Game): Thing => ({
  kind: g.tr(RESULT.moons),
  name: g.tr(BILL.moonForEach),
  text: g.tr(RESULT.whatMoonsAre),
  picture: h('i.fr-brought', null, moonFor(HARDEST_TARIFF / 2)),
});

/** One that has just opened, or two after a week without a lost night. */
const aboutTariffs = (g: Game, [a, b]: readonly number[]): Thing => ({
  kind: g.tr(RESULT.newTariff),
  name: b ? g.tr(RESULT.twoTariffs, { a, b }) : g.tr(START.tariff, { n: a }),
  text: b ? g.tr(RESULT.maySkipOne, { a }) : g.tr(TARIFFS[a - 1]),
  picture: h(
    'i.fr-brought',
    null,
    stampMark(String(b ?? a), { size: 48, colour: '#d9155a', turn: -6, seed: 8 }),
  ),
});
