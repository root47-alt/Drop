/** "Let her win tonight": a slip of paper beside the switch, as soon as this night cannot be won any more. */
import { PAUSE_MENU } from '../../content/pausemenu.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { note } from '../../ui/parts.ts';
import './wayout.css';

export class WayOut {
  readonly el: HTMLButtonElement;
  onPress: () => void = () => {};

  constructor(g: Game) {
    const text = h('span', null, g.tr(PAUSE_MENU.callItANight));
    this.el = h('button.tb-wayout.off', { onclick: () => this.onPress() }, text) as HTMLButtonElement;
    this.allow(false);
  }

  offer(isOffered: boolean): void {
    const wasOffered = !this.el.classList.contains('off');
    this.el.classList.toggle('off', !isOffered);
    if (isOffered && !wasOffered) requestAnimationFrame(() => note(this.el, { seed: 12, drop: 7 }));
  }

  /** Only while it is your turn. */
  allow(on: boolean): void {
    this.el.disabled = !on;
  }
}
