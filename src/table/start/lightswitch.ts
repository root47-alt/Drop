/** The switch that starts a run. */
import { h } from '../../engine/dom.ts';
import { snug } from '../../ui/loud.ts';
import { lettering, stripe } from '../../ui/parts.ts';
import { INK, PINK } from '../../ui/scrawl.ts';
import './lightswitch.css';

/** The words have to stay on the stage in every language. */
const WIDEST_LABEL = 290;

export class LightSwitch {
  readonly el: HTMLButtonElement;

  constructor(words: string, onFlip: () => void) {
    const label = h('b', null, lettering(words, 6));
    const picture = (name: string): HTMLElement =>
      h(`img.${name}`, { src: `art/frame/${name}.webp`, alt: '', draggable: false });
    this.el = h('button.sl', { 'data-go': 'start', onclick: onFlip }) as HTMLButtonElement;
    this.el.append(h('span.sl-box', null, picture('plate'), picture('lever')), label);
    requestAnimationFrame(() => {
      snug(label, 100, WIDEST_LABEL);
      stripe(label, 12, PINK, INK, 13);
    });
  }

  /** What is locked cannot be switched on. */
  setLocked(on: boolean): void {
    this.el.classList.toggle('locked', on);
  }

  flip(): void {
    this.el.classList.add('on');
  }

  /** The lever moves, but it falls back. */
  refuse(): void {
    this.el
      .querySelector('.lever')!
      .animate([{ rotate: '180deg' }, { rotate: '146deg' }, { rotate: '180deg' }], { duration: 240 });
  }
}
