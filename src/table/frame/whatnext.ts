/**
 * The lower paper of the page after a run: what there is to do next. It comes last, and it stays.
 * While you touch something that needs a word (a new lamp, the photo, the endless nights), that word lies in its place.
 */
import { BILL } from '../../content/bill.ts';
import { ON_ITS_WAY } from '../../content/collection.ts';
import { COUNTER } from '../../content/counter.ts';
import { RESULT } from '../../content/frame.ts';
import { GOALS } from '../../content/goals.ts';
import { CAN_BE_WON } from '../../edition.ts';
import { clear, h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { News } from '../../rules/books.ts';
import { endingKind, nextPicture, type EndingId } from '../../rules/endings.ts';
import { LAMP_IDS } from '../../rules/lamps.ts';
import { HARDEST_TARIFF } from '../../rules/tariffs.ts';
import { snug } from '../../ui/loud.ts';
import { doodlePic } from '../../ui/parts.ts';
import { inColours } from '../shop/paper.ts';
import { aimsOf, type Aim, type Remark } from './aims.ts';
import { emptyPhoto } from './endingphoto.ts';
import { countOf, goalLine, listLine, onTheirWay } from './goallist.ts';
import { moonFor } from './moon.ts';
import { onPaper } from './onpaper.ts';
import { DOWN_TO_SMALL, writeSmaller } from './writesmaller.ts';
import './whatnext.css';

/** What stands on the paper about a thing. */
export interface Label {
  /** "New lamp" */
  kind: string;
  name: string;
  text: string;
  /** What it was earned with. It gets a green tick. */
  earned?: string;
}

const REMARKS: Record<Remark, T> = {
  close: RESULT.nearly,
  thisRun: BILL.thisRun,
  isNew: COUNTER.newTrick,
};

/** A name stands on one line. */
const NAME = { high: 64, wide: 484 };
const PHOTO_WIDE = 78;

export class WhatNext {
  readonly el = h('div.wn');
  private readonly toDo: HTMLElement;
  /** What is on its way, if anything is. */
  private readonly coming: HTMLElement | null;
  private readonly about = onPaper(h('div.wn-about'), { seed: 21, drop: 12, line: 5 });
  private room = Infinity;

  constructor(
    private readonly g: Game,
    news: News,
  ) {
    const aims = aimsOf(news);
    const lastLines = CAN_BE_WON ? this.lastLines(news, aims) : this.orNothing(aims);
    const lines = [...aims.map((aim) => this.aimLine(aim)), ...lastLines];
    this.coming = onTheirWay(g, news.waiting);
    const heading = h('h2', null, g.tr(GOALS.forTheNextRun));
    this.toDo = onPaper(h('div.gl.wn-todo', null, heading, ...lines, this.coming), {
      seed: 12,
      torn: 'b',
      drop: 12,
      line: 5,
    });
    this.el.append(this.toDo, this.about);
  }

  /**
   * So high it may become, or it would lie on the buttons or hang over the edge. What does not fit is written smaller.
   * Then the last goals go, one after the other, and at the very end what is on its way. One goal always stays.
   */
  fitInto(room: number): void {
    this.room = room;
    const { toDo, coming } = this;
    const otherGoals = [...toDo.querySelectorAll('.gl-goal:not(.wn-last)')].slice(1);
    const mayGo = coming ? [coming, ...otherGoals] : otherGoals;
    while (!writeSmaller(toDo, () => toDo.offsetHeight <= room) && mayGo.length) mayGo.pop()!.remove();
  }

  appear(): void {
    this.el.classList.add('there');
  }

  tell({ kind, name, text, earned }: Label): void {
    const { el, about } = this;
    const heading = h('h3', null, name);
    clear(about);
    about.append(h('span', null, kind), heading, h('p', null, ...inColours(text)));
    if (earned) about.append(h('p.earned', null, doodlePic('tick', 34, '#1d7a4a', 12), earned));
    el.classList.add('tells');
    this.keepOffTheButtons(heading);
  }

  /** A long one is written smaller. If that is not enough, everything on it moves closer together. */
  private keepOffTheButtons(heading: HTMLElement): void {
    const { about } = this;
    for (const isTight of [false, true]) {
      about.classList.toggle('tight', isTight);
      heading.style.fontSize = '';
      snug(heading, NAME.high, NAME.wide);
      if (writeSmaller(about, () => about.offsetHeight <= this.room, DOWN_TO_SMALL)) return;
    }
  }

  rest(): void {
    this.el.classList.remove('tells');
  }

  private aimLine({ remark, ...goal }: Aim): HTMLElement {
    const { g } = this;
    return goalLine(g, goal, remark ? g.tr(REMARKS[remark]) : '');
  }

  /** Whoever has done everything plays for the last pictures and for the moons. */
  private lastLines(news: News, aims: readonly Aim[]): HTMLElement[] {
    const isDone = !news.goals.length;
    const lines = [this.nextPicture(news, aims), isDone && this.moonLine()].filter((line) => !!line);
    for (const line of lines) line.classList.add('wn-last');
    return lines;
  }

  /** After she has taken your lamps: what a brighter ending takes. */
  private nextPicture({ ending, goals }: News, aims: readonly Aim[]): HTMLElement | null {
    if (!ending) return null;
    const { profile } = this.g.data;
    const isDark = endingKind(ending.id).after === 'lost';
    if (!isDark && goals.length) return null;
    const picture = profile.endings.includes('winner') ? nextPicture(profile) : 'winner';
    // "Win a run." may be a goal as well, and nobody needs to read it twice.
    const isSaid = picture === 'winner' && aims.some(({ deed }) => deed === 'win');
    return picture && !isSaid ? this.pictureLine(picture, isDark ? BILL.brighter : BILL.another) : null;
  }

  /** Where nobody can win, there are no brighter endings and no moons either. */
  private orNothing(aims: readonly Aim[]): HTMLElement[] {
    return aims.length ? [] : [h('p.gl-goal', null, h('span', null, this.g.tr(ON_ITS_WAY.nothingToDo)))];
  }

  private pictureLine(id: EndingId, heading: T): HTMLElement {
    const { g } = this;
    const line = listLine([emptyPhoto({ width: PHOTO_WIDE, foot: 10 })], g.tr(endingKind(id).hint), '', '');
    line.querySelector('.gl-words > span')!.prepend(h('strong', null, g.tr(heading)));
    return line;
  }

  private moonLine(): HTMLElement {
    const { g } = this;
    const have = Object.keys(g.data.profile.moons).length;
    const count = countOf(g, have, LAMP_IDS.length);
    return listLine([moonFor(HARDEST_TARIFF)], g.tr(RESULT.aMoonForEach), g.tr(RESULT.moons), count);
  }
}
