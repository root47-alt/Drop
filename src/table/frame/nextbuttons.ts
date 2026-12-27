/** What you can do after a run. The next run is the biggest button, and it is the one that everybody presses. */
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

export class NextButtons {
  readonly el = h('div.rs-buttons');
  readonly again: HTMLElement;
  /** After a won run the night may go on. */
  readonly stayUp: HTMLElement | null;
  private readonly others: HTMLElement[];

  constructor(
    private readonly g: Game,
    private readonly sounds: FrameSounds,
    isWon: boolean,
    private readonly choose: (next: AfterRun) => void,
  ) {
    this.again = this.button('again', { seed: 4, fill: PINK, edge: INK, key: 'ok' });
    this.stayUp = isWon ? this.button('stay up', { seed: 9, icon: 'moon' }) : null;
    this.others = [this.button('another string', { seed: 6 }), this.button('title', { seed: 8 })];
    this.el.append(...this.big, h('div.rs-others', null, ...this.others));
  }

  /** The way of the arrows. A big button is as high as the two small ones together, so it stands in both rows. */
  get rows(): HTMLElement[][] {
    return this.others.map((button) => [...this.big, button]);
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
