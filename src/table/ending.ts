/**
 * How a run ends: a painting fills the screen, a few lines are said, and then somebody takes a photo of it.
 * The words: src/content/endinglines.ts. Which run ends in which picture: src/rules/endings.ts.
 */
import type { Drawn } from '../art/drawnmouth.ts';
import { ENDING_WORDS, WON_AGAIN, type Line } from '../content/endinglines.ts';
import { ENDING, RESULT, START } from '../content/frame.ts';
import { ENDINGS_HERE } from '../edition.ts';
import { h } from '../engine/dom.ts';
import type { T } from '../engine/i18n.ts';
import type { Game } from '../game.ts';
import type { EndingId } from '../rules/endings.ts';
import { hurry } from '../ui/corners.ts';
import { snug } from '../ui/loud.ts';
import { print } from '../ui/parts.ts';
import { PINK, svg, swash } from '../ui/scrawl.ts';
import type { Voice } from '../ui/ui.ts';
import { endingPicture, type Picture } from './frame/endingpicture.ts';
import { Flight } from './frame/flight.ts';
import { inkBand } from './frame/inkband.ts';
import { press, stampMark } from './frame/stamp.ts';
import { mouthOf } from './hermouth.ts';
import './ending.css';

/** The photo, without its paper. */
const WIDTH = 1296;
const HEIGHT = 741;
/** The white paper below it. There stand the name and the last sentence. */
const FOOT = 196;
const NAME_HIGH = 98;
/** To the right of it stands how many you have seen. */
const NAME_WIDE = 1010;
const CLOSER_HIGH = 88;

const FADE_MS = 700;
const PHOTO_MS = 640;
/** Between the last word and the photo there is nothing but the painting. */
const LAST_LOOK_S = 1.5;

/** How much of the lower edge the words need: two rows, or one. */
const TWO_ROWS = 120;
const ONE_ROW = 80;
/**
 * In these paintings her arms reach down to the words. While somebody talks they stand `higher` (px on the screen).
 * `isFlat`: each of its lines fits in one row, in every language.
 */
const PLACE: Partial<Record<EndingId, { higher: number; isFlat?: true }>> = {
  specimen: { higher: 108 },
  oldmaids: { higher: 28, isFlat: true },
  onemore: { higher: 48, isFlat: true },
};

/** What may be different about a picture that you know already. */
interface Retold {
  /** What is said, if it is not what belongs to the picture. */
  lines?: readonly Line[];
  /** The sentence below the photo. */
  closer?: string;
  /** What is stamped on it: one word across the corner, or more below the photo, where the paper is white. */
  stamp?: { words: string; at: 'corner' | 'foot' };
  /** With the mouth that she wore then. */
  mouth?: Drawn | null;
}

/** The first time. Resolves when you have seen it. The next page may be built below it already while it fades. */
export const showEnding = (g: Game, id: EndingId): Promise<void> =>
  tellIt(g, id, { stamp: { words: g.tr(ENDING.fresh), at: 'corner' } });

/**
 * A run is won, and it ends in a picture that you know. She has one new thing to say about it, and the stamp says what it
 * was worth. So every won week has its picture, and nobody hears the same words twice.
 */
export function celebrateAgain(g: Game, id: EndingId, tariff: number): Promise<void> {
  const { wins, running } = g.data.profile;
  return tellIt(g, id, {
    lines: [{ say: g.bag('ending.again', WON_AGAIN)!, sound: 'win' }],
    closer: running?.isPractice ? g.tr(RESULT.practice) : g.tr(ENDING.winNumber, { n: wins }),
    stamp: { words: g.tr(START.won, { n: tariff }), at: 'foot' },
  });
}

async function tellIt(g: Game, id: EndingId, how: Retold): Promise<void> {
  const page = new EndingPage(g, id, how);
  const stopListening = everyKeyLeadsOn(g);
  const stopHurrying = hurry(g); // ">>" in the corner leads to the photo at once
  await page.open();
  await page.tell();
  await page.lookOnceMore();
  stopHurrying();
  await page.takePhoto();
  if (how.stamp) await page.stampIt(how.stamp);
  await g.ui.next();
  stopListening();
  page.leave();
}

/** There is no menu over an ending and no way back. So Escape and B lead on, as a click does. */
function everyKeyLeadsOn(g: Game): () => void {
  const stopListening = g.listen({
    key: (key) => {
      if (key !== 'menu' && key !== 'back') return false;
      g.snd.sfx('page');
      g.ui.fast = true;
      return true;
    },
  });
  return () => {
    stopListening();
    g.ui.fast = g.input.held.has('skip');
  };
}

/** You are back in that night, until you have seen the photo. Meanwhile nothing on the page below it can be chosen. */
export async function lookBack(g: Game, id: EndingId, mouth = mouthOf(g)): Promise<void> {
  const nav = g.navs.at(-1)!;
  g.snd.sfx('page');
  nav.on = false;
  nav.root.classList.add('ed-below');
  await tellIt(g, id, { mouth });
  nav.root.classList.remove('ed-below');
  nav.on = true;
}

class EndingPage {
  private readonly picture: Picture;
  /** Only MOONRISE moves. */
  private readonly flight: Flight | null;
  private readonly name = h('h1');
  private readonly closer = h('p');
  private readonly photo: HTMLElement;
  private readonly root: HTMLElement;

  constructor(
    private readonly g: Game,
    private readonly id: EndingId,
    private readonly how: Retold,
  ) {
    const { mouth = mouthOf(g) } = how;
    const painting = endingPicture(id, mouth);
    this.flight = id === 'moonrise' ? new Flight(painting) : null;
    this.picture = this.flight ?? painting;
    this.photo = print(this.picture.el, WIDTH, HEIGHT, { seed: 5, pad: 26, foot: FOOT, cls: 'ed-photo' });
    this.photo.append(h('div.ed-foot', { style: `height:${FOOT}px` }, this.name, this.closer));
    const { higher = 0, isFlat = false } = PLACE[id] ?? {};
    this.root = h(
      `div.ed${higher ? '.high' : ''}${isFlat ? '.flat' : ''}`,
      null,
      h('div.ed-stroke', { html: svg(2100, 520, swash(2100, 520, { seed: 4, fill: PINK })) }),
      this.photo,
      inkBand(isFlat ? ONE_ROW : TWO_ROWS),
    );
    this.root.style.setProperty('--higher', `${higher}px`);
  }

  /** The painting comes out of the dark, a little too close, and slowly moves away for as long as somebody talks. */
  async open(): Promise<void> {
    const { g, root, picture } = this;
    await picture.ready;
    g.ui.hush();
    g.ui.hud.append(root);
    g.playMusic(ENDING_WORDS[this.id].music, 1.2);
    g.snd.ambience(null, undefined, 1.2); // she may snore at the table, but not in the painting
    void root.offsetWidth;
    root.classList.add('on');
    await g.wait(FADE_MS);
    g.covered = true;
    root.classList.add('covers');
  }

  async tell(): Promise<void> {
    const { g } = this;
    this.root.classList.add('talks');
    for (const line of this.how.lines ?? ENDING_WORDS[this.id].lines) {
      g.ui.hush();
      if (line.sound) g.snd.sfx(line.sound);
      if (line.flies) this.flight?.begin();
      await g.ui.line(...voiceOf(line));
    }
    g.ui.hush();
  }

  /** The words are gone, and nothing lies over her any more. A click leads on at once. */
  async lookOnceMore(): Promise<void> {
    const { g } = this;
    this.root.classList.remove('talks');
    const isOver = g.dir.now + LAST_LOOK_S;
    let hasClicked = false;
    void g.ui.next().then(() => (hasClicked = true));
    await g.dir.until(() => hasClicked || g.ui.fast || g.dir.now > isOver);
  }

  /** Click! Now it is a photo on white paper, with a name. */
  async takePhoto(): Promise<void> {
    const { g, root } = this;
    this.write();
    g.snd.sfx('t_photo');
    if (g.data.settings.flash) root.append(h('div.ed-flash'));
    this.flight?.end();
    root.classList.add('is-photo');
    await g.wait(PHOTO_MS);
  }

  async stampIt({ words, at }: NonNullable<Retold['stamp']>): Promise<void> {
    const { g, photo } = this;
    const look = at === 'corner' ? { size: 84, turn: 9 } : { size: 68, turn: -4 };
    const stamp = stampMark(words, { ...look, colour: PINK, seed: 3 });
    photo.append(h(`div.ed-stamp.${at}`, null, stamp));
    g.snd.sfx('stamp');
    press(stamp, photo);
    await g.wait(260);
  }

  leave(): void {
    this.g.covered = false;
    this.root.classList.remove('on', 'covers');
    setTimeout(() => this.root.remove(), FADE_MS);
  }

  private write(): void {
    const { g, name, closer } = this;
    const words = ENDING_WORDS[this.id];
    const seen = g.data.profile.endings.length;
    name.textContent = g.tr(words.name);
    closer.textContent = this.how.closer ?? g.tr(words.closer);
    this.photo.append(h('div.ed-count', null, g.tr(ENDING.count, { n: seen, m: ENDINGS_HERE.length })));
    snug(name, NAME_HIGH, NAME_WIDE);
    snug(closer, CLOSER_HIGH);
  }
}

function voiceOf(line: Line): [Voice, T] {
  if ('say' in line) return ['speech', line.say];
  if ('write' in line) return ['writing', line.write];
  return ['tell', line.tell];
}
