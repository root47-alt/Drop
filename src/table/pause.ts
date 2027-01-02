/** The game stands still, and she holds her breath. A sheet with everything you can do meanwhile. */
import { BUTTONS } from '../content/buttons.ts';
import { DAILY } from '../content/daily.ts';
import { PAUSE } from '../content/frame.ts';
import { PAUSE_MENU } from '../content/pausemenu.ts';
import { h } from '../engine/dom.ts';
import { tr, type T } from '../engine/i18n.ts';
import type { Game } from '../game.ts';
import type { Run } from '../rules/model.ts';
import { openOptions } from '../scenes/options.ts';
import { title } from '../scenes/title.ts';
import { snug } from '../ui/loud.ts';
import { ask, btn, lettering, win, type BtnOpt, type Pane } from '../ui/parts.ts';
import { PINK } from '../ui/scrawl.ts';
import { isTheTryThatCounts } from './daily/today.ts';
import { giveUpRun, isNewPictureWaiting, isOver, resumeRun } from './flow.ts';
import { HeldBreath } from './pause/breath.ts';
import { askToCallItANight, callItANight, canCallItANight } from './pause/callitanight.ts';
import { getComicReady, openHowItWorks } from './pause/howto.ts';
import { standStill } from './pause/still.ts';
import { toDoList } from './pause/todo.ts';
import { whatIsNext } from './start/slip.ts';
import './pause.css';

/** One line that ends in front of her photo. */
const WHERE = { high: 60, wide: 528 };

type Next = 'play on' | 'call it a night' | 'give up' | 'title';

/** Cards are on the table or Watt is at his counter, and no page lies over it. What comes after the last card needs no pause. */
export const isPlayingARun = ({ data, ui }: Game): boolean =>
  !!data.table && !isOver(data.table) && !!ui.hud.querySelector('.tb:not(.rs-away)');

/** Resolves when the sheet is gone. Then the game goes on, or somewhere else. */
export async function pauseTheTable(g: Game): Promise<void> {
  const run = g.data.table!;
  const { lang } = g.data.settings;
  standStill(g, true);
  const next = await new PauseSheet(g, run).answer;
  standStill(g, false);
  if (next === 'call it a night') callItANight();
  else if (next === 'give up') g.flow(giveUpRun(run));
  else if (next === 'title') g.flow(title);
  else if (g.data.settings.lang !== lang) g.flow(resumeRun(run)); // every paper on the table is written again
}

class PauseSheet {
  readonly answer: Promise<Next>;
  private readonly sheet: Pane;
  private readonly breath: HeldBreath;
  private next: Next = 'play on';

  constructor(
    private readonly g: Game,
    private readonly run: Run,
  ) {
    g.snd.sfx('ui_open');
    g.snd.sfx('page');
    this.sheet = win(g, {
      ...{ w: 720, h: 900, x: 70, y: 84, rot: -2.2, from: 'left', tape: false, cls: 'pa' },
      sheet: { seed: 6, torn: 'r', holes: 'l' },
      rows: (page) => buttonsOn(page).map((button) => [button]),
      round: true,
    });
    this.breath = new HeldBreath(g, this.sheet.el);
    this.write();
    this.answer = this.sheet.done.then(() => {
      this.breath.end();
      return this.next;
    });
  }

  /** Also after a look at the options, where the language may have changed. */
  private write(): void {
    const { g, sheet, breath, run } = this;
    sheet.page.querySelector('.pa-sheet')?.remove();
    sheet.el.querySelector('.gl')?.remove();
    const where = h('p.pa-where', null, whereabouts(run));
    const text = h(
      'div.pa-sheet',
      null,
      h('h1', null, lettering(g.tr(PAUSE_MENU.title), 3)),
      where,
      this.list(),
    );
    sheet.page.append(text, breath.photo);
    snug(where, WHERE.high, WHERE.wide);
    breath.write();
    const toDo = toDoList(g, run);
    if (toDo) sheet.el.append(toDo);
  }

  private list(): HTMLElement {
    const { g, run } = this;
    const canEndTheNight = canCallItANight(run);
    return h(
      `div.pa-list${canEndTheNight ? '.six' : ''}`,
      null,
      this.button(PAUSE.goOn, () => this.leave('play on'), { icon: 'cards', fill: PINK }),
      this.button(PAUSE.howItWorks, () => this.lookInto(openHowItWorks, getComicReady(g)), { icon: 'eye' }),
      this.button(BUTTONS.options, () => this.lookInto(openOptions), { icon: 'spiral' }),
      canEndTheNight &&
        this.button(PAUSE_MENU.callItANight, () => this.endTheNight(), { icon: 'lips', danger: true }),
      run.stats.won ? this.wayToBed() : this.wayOut(),
      this.button(PAUSE_MENU.backToTitle, () => this.leave('title'), {
        icon: 'moth',
        sub: g.tr(PAUSE.isSaved),
        cls: 'big.two',
      }),
    );
  }

  private button(text: T, act: () => void, look: BtnOpt): HTMLElement {
    const press = (): void => {
      this.g.snd.sfx('ui_ok');
      act();
    };
    return btn(this.g.tr(text), press, { seed: text.en.length, cls: 'big', ...look });
  }

  private leave(next: Next): void {
    this.next = next;
    this.sheet.close();
  }

  private async endTheNight(): Promise<void> {
    if (await askToCallItANight(this.g, this.run)) this.leave('call it a night');
  }

  private wayOut(): HTMLElement {
    return this.button(PAUSE.giveUp, () => this.giveUp(), { icon: 'cross', danger: true });
  }

  /** In the endless nights the week is won already, so this is no defeat. */
  private wayToBed(): HTMLElement {
    const isPictureWaiting = isNewPictureWaiting(this.g, this.run);
    const look: BtnOpt = {
      icon: 'moon',
      ...(isPictureWaiting && { sub: this.g.tr(PAUSE.endingWaits), cls: 'big.two' }),
    };
    return this.button(PAUSE.goToBed, () => this.goToBed(), look);
  }

  private giveUp(): Promise<void> {
    const { g } = this;
    const whatStays = isTheTryThatCounts(g.data) ? DAILY.thisOneCounts : PAUSE.whatStays;
    return this.endTheRun([PAUSE.reallyGiveUp, PAUSE.endIt, PAUSE.goOn], g.tr(whatStays), true);
  }

  private goToBed(): Promise<void> {
    return this.endTheRun([PAUSE.reallyGoToBed, PAUSE.goodNight, PAUSE.goOn], this.whatIsAhead(), false);
  }

  /** Nobody should find out afterwards that one more night would have been worth it. */
  private whatIsAhead(): string {
    const { g, run } = this;
    if (run.justCards) return whatIsNext(g, run.night + 1);
    return g.tr(isNewPictureWaiting(g, run) ? PAUSE.endingWaits : PAUSE.weekIsWon);
  }

  private async endTheRun(words: readonly T[], sub: string, danger: boolean): Promise<void> {
    const [question, yes, no] = words.map((text) => this.g.tr(text));
    if (await ask(this.g, question, yes, no, { danger, sub })) this.leave('give up');
  }

  /** Another page opens on top of this one, which stays in sight until the other one has its pictures. */
  private async lookInto(open: (g: Game) => Promise<void>, ready?: Promise<unknown>): Promise<void> {
    const { nav, el, page } = this.sheet;
    if (!nav.on) return; // Pressed twice.
    const at = Math.max(0, buttonsOn(page).indexOf(nav.el!));
    nav.on = false;
    await ready;
    el.classList.add('under');
    await open(this.g);
    el.classList.remove('under');
    nav.on = true;
    this.write();
    nav.focus(buttonsOn(page)[at], true);
  }
}

const buttonsOn = (page: HTMLElement): HTMLElement[] => [
  ...page.querySelectorAll<HTMLElement>('.pa-list button'),
];

function whereabouts({ night, round, rounds, phase }: Run): string {
  if (phase === 'shop') return tr(PAUSE.counter, { n: night + 1 });
  return tr(PAUSE.where, { n: night + 1, round: Math.min(round + 1, rounds), rounds });
}
