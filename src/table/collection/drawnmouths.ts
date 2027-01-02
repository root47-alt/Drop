/**
 * Her own lipstick, and the mouths that you have drawn for her. She tries on whatever you look at. The one that you
 * choose she wears in every run from then on.
 */
import type { Drawn } from '../../art/drawnmouth.ts';
import { COLLECTION } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { showSouvenirAgain } from '../../scenes/drawing/souvenir.ts';
import { cap, doodlePic } from '../../ui/parts.ts';
import { PINK } from '../../ui/scrawl.ts';
import { mouthPicture, type MouthFrame } from '../frame/mouthpicture.ts';
import { onPaper } from '../frame/onpaper.ts';
import { isWornForGood, wearForGood } from '../hermouth.ts';
import { drawAnotherMouth } from './anothermouth.ts';
import type { Showcase } from './showcase.ts';

/** Below the paper lies its shadow, so the middle is a little higher than half. */
const PAPER: MouthFrame = {
  width: 118,
  height: 98,
  middle: { x: 59, y: 46 },
  room: { width: 60, height: 36 },
};
/** From one paper to the next, in pixels, as long as all of them fit into the row. */
const APART = 110;
const ROW = 790;

/** Null: her own lipstick. */
type Mouth = Drawn | null;

/** Where one looks first after drawing, and where after a run in which she wore a new one (../collection.ts). */
export const THE_MOUTH_SHE_WEARS = '.co-mouth.is-kept';
export const YOUR_NEWEST_DRAWING = '.co-mouth.is-newest';

/** A row of little papers, or nothing: it begins with the first mouth that you have drawn, in the fourth night. */
export function mouthsToChoose(g: Game, showcase: Showcase): HTMLElement[] {
  if (!g.data.mouths.length) return [];
  const newestFirst = [...g.data.mouths].reverse();
  const papers = [null, ...newestFirst].map((mouth, nth) => new MouthPaper(g, showcase, mouth, nth));
  papers[1].el.classList.add('is-newest');
  const markTheChosenOne = (): void => papers.forEach((paper) => paper.mark());
  for (const paper of papers) paper.el.addEventListener('click', markTheChosenOne);
  markTheChosenOne();
  const row = h(
    'div.co-subject.co-mouths',
    { style: `--apart: ${distance(papers.length + 1)}px` },
    h('span', null, g.tr(COLLECTION.yourMouths)),
    ...papers.map(({ el }) => el),
    lipstickPaper(g, showcase),
  );
  return [row];
}

/** So far apart lie the papers if there are so many of them. */
export const distance = (papers: number): number =>
  Math.min(APART, Math.floor((ROW - PAPER.width) / (papers - 1)));

/** The last paper: a click on it, and you draw her another one. */
function lipstickPaper(g: Game, showcase: Showcase): HTMLElement {
  const { anotherMouth, drawIt } = COLLECTION;
  const lipstick = h('img', { src: 'art/props/lipstick_pointer.webp', alt: '' });
  const paper = onPaper(h('button.co-mouth', { 'aria-label': g.tr(anotherMouth) }, lipstick), {
    seed: 61,
    drop: 5,
    line: 4,
    fill: PINK,
  });
  paper.addEventListener('pick', () => {
    const whatToDo = h('p.co-keep', null, g.tr(drawIt), cap('ok'));
    showcase.waitForAnotherMouth([h('h2', null, g.tr(anotherMouth)), h('hr'), whatToDo]);
  });
  paper.addEventListener('click', () => g.flow(drawAnotherMouth));
  return paper;
}

class MouthPaper {
  readonly el: HTMLElement;

  constructor(
    private readonly g: Game,
    private readonly showcase: Showcase,
    private readonly mouth: Mouth,
    nth: number,
  ) {
    const heart = doodlePic('heart', 36, PINK, 30, nth, 'co-kept');
    this.el = onPaper(h('button.co-mouth', null, mouthPicture(mouth, PAPER), heart), {
      seed: nth + 40,
      drop: 5,
      line: 4,
    });
    this.el.addEventListener('pick', () => showcase.tryOn(mouth, this.about()));
    this.el.addEventListener('click', () => this.click());
  }

  private click(): void {
    const { g, mouth } = this;
    if (mouth && isWornForGood(g, mouth)) void showSouvenirAgain(g, mouth);
    else this.keepIt();
  }

  /** A heart on the one that she wears in every run. */
  mark(): void {
    this.el.classList.toggle('is-kept', isWornForGood(this.g, this.mouth));
  }

  private keepIt(): void {
    const { g, showcase, mouth } = this;
    wearForGood(g, mouth);
    g.store();
    showcase.keepOn(mouth, this.about());
  }

  private about(): HTMLElement[] {
    const { g, mouth } = this;
    const { herLipstick, itsColor, yourDrawing, keepIt, keepsIt, seePhoto } = COLLECTION;
    const what: HTMLElement[] = [h('h2', null, g.tr(mouth ? yourDrawing : herLipstick))];
    if (!mouth) what.push(h('p', null, g.tr(itsColor)));
    what.push(h('hr'));
    const isKept = isWornForGood(g, mouth);
    if (isKept) what.push(h('p', null, g.tr(keepsIt)));
    if (mouth || !isKept) what.push(h('p.co-keep', null, g.tr(isKept ? seePhoto : keepIt), cap('ok')));
    return what;
  }
}
