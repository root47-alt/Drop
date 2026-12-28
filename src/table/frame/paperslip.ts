/** A torn sheet from a note pad, in front of her on the table. It tells about whatever you have chosen. */
import { h } from '../../engine/dom.ts';
import { onPaper } from './onpaper.ts';
import { DOWN_TO_SMALL, writeSmaller } from './writesmaller.ts';
import './paperslip.css';

const SHEET = { seed: 23, torn: 'b', holes: 'l', drop: 10, line: 5 } as const;

export class PaperSlip {
  readonly el = h('div.fr-slip');
  protected readonly page = h('div.fr-slippage');

  constructor() {
    this.el.append(this.page);
    onPaper(this.el, SHEET);
  }

  write(...lines: HTMLElement[]): void {
    const { page } = this;
    page.replaceChildren(...lines);
    writeSmaller(page, () => page.scrollHeight <= page.clientHeight, DOWN_TO_SMALL);
    this.nod();
  }

  /** A paper that was just touched. */
  protected nod(): void {
    this.el.animate([{ transform: 'translateY(7px) rotate(-0.7deg)' }, { transform: 'none' }], {
      duration: 180,
      easing: 'cubic-bezier(.2,1.6,.4,1)',
    });
  }
}
