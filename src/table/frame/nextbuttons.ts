/** What you can do after a run. The next run is the biggest button, and it is the one that everybody presses. */
import { BILL } from '../../content/bill.ts';
import { RESULT } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { btn, type BtnOpt } from '../../ui/parts.ts';
import { INK, PINK } from '../../ui/scrawl.ts';
import type { FrameSounds } from './sounds.ts';

export type AfterRun = 'again' | 'another string' | 'stay up' | 'title';

const WORDS = {
  again: RESULT.again,
  'stay up': RESULT.stayUp,
  'another string': RESULT.anotherString,
  title: RESULT.toTitle,
};

export interface Ways {
  /** After a won run the night may go on. */
  mayStayUp: boolean;
  /** The run of the day is the same for everybody, however often you play it. */
  isSameDeal: boolean;
}

export class NextButtons {
  readonly el = h('div.rs-buttons');
  readonly again: HTMLElement;
  readonly stayUp: HTMLElement | null;
  readonly another: HTMLElement;
  private readonly title: HTMLElement;

  constructor(
    private readonly g: Game,
    private readonly sounds: FrameSounds,
    { mayStayUp, isSameDeal }: Ways,
    private readonly choose: (next: AfterRun) => void,
  ) {
    const deal = g.tr(isSameDeal ? BILL.sameCards : BILL.newCards);
    this.again = this.button('again', { seed: 4, fill: PINK, edge: INK, key: 'ok', sub: deal });
    this.stayUp = mayStayUp ? this.button('stay up', { seed: 9, icon: 'moon' }) : null;
    this.another = this.button('another string', { seed: 6 });
    this.title = this.button('title', { seed: 8 });
    this.el.append(...this.big, h('div.rs-others', null, this.another, this.title));
  }

  /** The way of the arrows. A big button is as high as the two small ones together, so it stands in both rows. */
  get rows(): HTMLElement[][] {
    return [this.another, this.title].map((button) => [...this.big, button]);
  }

  private get big(): HTMLElement[] {
    return this.stayUp ? [this.again, this.stayUp] : [this.again];
  }

  private button(next: AfterRun, look: BtnOpt): HTMLElement {
    const { g, sounds } = this;
    const leave = (): void => {
      if (next === 'again') sounds.lightsOn();
      else g.snd.sfx('ui_ok');
      this.choose(next);
    };
    return btn(g.tr(WORDS[next]), leave, { ...look, cls: next.split(' ')[0], go: next });
  }
}
