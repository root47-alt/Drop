/**
 * The question mark in the corner: "How it works", whenever you like. The key H does the same, also in the shop, and at
 * the table so does the shoulder button of a pad. In the first run its name stands beside it until you have opened it.
 */
import { PAUSE } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Key } from '../../engine/input.ts';
import { blotShape } from '../../ui/ink.ts';
import { cap, note } from '../../ui/parts.ts';
import type { CardTable } from '../cardtable.ts';
import { getComicReady, hasFoundTheComic, lookItUp } from '../pause/howto.ts';
import './helpbutton.css';

const SIZE = 84;

export class HelpButton {
  private isOpen = false;
  private readonly name: HTMLElement;

  constructor(private readonly table: CardTable) {
    const { g, hud, run } = table;
    const button = h('button.corner.help', { onclick: () => void this.open() }, '?');
    button.style.backgroundImage = blotShape(SIZE, 3);
    this.name = h('div.nook.l.help', null, cap('help'), g.tr(PAUSE.howItWorks));
    this.name.classList.toggle('stays', !!run.gentle && !hasFoundTheComic(g));
    hud.el.append(button, this.name);
    requestAnimationFrame(() => note(this.name, { seed: 6, drop: 5, line: 4, bow: 0.6 }));
    g.listen({ key: (key) => this.press(key) });
    void getComicReady(g);
  }

  private press(key: Key): boolean {
    const isMeant = key === 'help' || (key === 'note' && !this.isInTheShop);
    if (!isMeant || this.isAway) return false;
    void this.open();
    return true;
  }

  private get isInTheShop(): boolean {
    return this.table.hud.el.classList.contains('shop');
  }

  /** A scene is played, or the run is over. */
  private get isAway(): boolean {
    return this.table.hud.el.classList.contains('gone');
  }

  private async open(): Promise<void> {
    if (this.isOpen) return;
    this.isOpen = true;
    this.name.classList.remove('stays');
    this.table.g.snd.sfx('ui_open');
    await lookItUp(this.table.g);
    this.isOpen = false;
  }
}
