/** A large number and the small sign behind it: 18 V, 1.07 MA. */
import { h } from '../../engine/dom.ts';
import { split } from '../numbers.ts';

export class Figure {
  readonly number: HTMLElement;
  private readonly unit: HTMLElement;

  constructor(
    look: 'volts' | 'amps' | 'watts',
    private readonly sign: 'V' | 'A' | 'W',
  ) {
    this.number = h(`b.${look}`);
    this.unit = h(`u.${look}`);
  }

  get els(): HTMLElement[] {
    return [this.number, this.unit];
  }

  show(value: number): void {
    [this.number.textContent, this.unit.textContent] = split(value, this.sign);
  }

  /** It has just become so much more. */
  jump(more: number): void {
    const strength = Math.min(0.55, 0.2 + more / 20);
    this.number.animate([{ transform: `scale(${1 + strength}) rotate(-4deg)` }, { transform: 'none' }], {
      duration: 240,
      easing: 'cubic-bezier(.2,1.6,.4,1)',
    });
  }
}
