/** Little numbers and words that jump up somewhere and fly to where they count. */
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { wayAround, type Place } from '../ways.ts';

/** Below her sleeves: there is no face and no hand that letters could hide. */
const VERDICT_AT: Place = [960, 1004];

export class Floats {
  constructor(
    private readonly g: Game,
    private readonly layer: HTMLElement,
  ) {}

  /** Jumps up at a place and goes away by itself. */
  pop(text: string, [x, y]: Place, look = '', ms = 900): void {
    const el = this.make(text, look);
    const at = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    el.animate(
      [
        { transform: `${at} scale(.3)`, opacity: 0 },
        { transform: `${at} scale(1.25) rotate(-3deg)`, opacity: 1, offset: 0.18 },
        { transform: `${at} scale(1) rotate(-2deg)`, opacity: 1, offset: 0.75 },
        { transform: `${at} translateY(-30px)`, opacity: 0 },
      ],
      { duration: this.time(ms), fill: 'forwards', easing: 'ease-out' },
    ).onfinish = () => el.remove();
  }

  /** How something has ended, in the words of the game. */
  verdict(text: string): void {
    this.pop(text, VERDICT_AT, 'verdict', 1100);
  }

  /** Flies from one place to another, and never over her face. Resolves when it lands. */
  async fly(text: string, from: Place, to: Place, look = '', ms = 420): Promise<void> {
    const el = this.make(text, look);
    const middle = wayAround(from, to);
    const at = ([x, y]: Place): string => `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    el.animate(
      [
        { transform: `${at(from)} scale(.5)`, opacity: 0 },
        { transform: `${at(from)} scale(1.3)`, opacity: 1, offset: 0.22 },
        { transform: `${at(middle)} scale(1.1)`, opacity: 1, offset: 0.62 },
        { transform: `${at(to)} scale(.7)`, opacity: 1 },
      ],
      { duration: this.time(ms), fill: 'forwards', easing: 'ease-in-out' },
    );
    await this.g.wait(ms);
    el.remove();
  }

  /** Large letters for the large moments. They go away by themselves. */
  banner(text: string, [x, y]: Place, look: string, ms: number): void {
    const el = h(`div.tb-banner.${look}`, null, text);
    this.layer.append(el);
    const at = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(-3deg)`;
    const widest = 1500;
    const fit = Math.min(1, widest / Math.max(1, el.offsetWidth));
    el.animate(
      [
        { transform: `${at} scale(${2.1 * fit})`, opacity: 0, easing: 'cubic-bezier(.3,0,.2,1)' },
        { transform: `${at} scale(${0.94 * fit})`, opacity: 1, offset: 0.12 },
        { transform: `${at} scale(${fit})`, opacity: 1, offset: 0.2 },
        { transform: `${at} scale(${1.03 * fit})`, opacity: 1, offset: 0.84 },
        { transform: `${at} scale(${1.12 * fit})`, opacity: 0 },
      ],
      { duration: this.time(ms), fill: 'forwards' },
    ).onfinish = () => el.remove();
  }

  /** A picture is carried from one place to another, for example a lamp out of its socket. */
  async carry(url: string, from: Place, to: Place, size: number, ms = 460): Promise<void> {
    const el = h('div.tb-carried', { style: { backgroundImage: `url(${url})` } });
    const middle = wayAround(from, to);
    this.layer.append(el);
    const at = ([x, y]: Place): string => `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    el.animate(
      [
        { transform: `${at(from)} scale(.6)` },
        { transform: `${at(middle)} scale(${size}) rotate(-14deg)`, offset: 0.55 },
        { transform: `${at(to)} scale(${size}) rotate(4deg)` },
      ],
      { duration: this.time(ms), fill: 'forwards', easing: 'ease-in-out' },
    );
    await this.g.wait(ms);
    el.remove();
  }

  private make(text: string, look: string): HTMLElement {
    const el = h(`div.tb-float${look ? `.${look}` : ''}`, null, text);
    this.layer.append(el);
    return el;
  }

  private time(ms: number): number {
    return this.g.ui.fast || this.g.dir.hurried ? 60 : ms / this.g.dir.speed;
  }
}
