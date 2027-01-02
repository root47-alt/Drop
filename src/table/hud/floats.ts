/** Little numbers and words that jump up somewhere and fly to where they count. */
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { ON_THE_TABLE, wayAround, type Place } from '../ways.ts';

/** Between the notebook and the finished pairs a verdict has so much room, in stage pixels. */
const ROOM_FOR_A_VERDICT = 920;
const ROOM_FOR_A_BANNER = 1500;
const FLIGHT_MS = 370;

export class Floats {
  constructor(
    private readonly g: Game,
    private readonly layer: HTMLElement,
  ) {}

  /** Jumps up at a place and goes away by itself. With more letters than there is `room` for, all of it is smaller. */
  pop(text: string, [x, y]: Place, look = '', ms = 900, room = Infinity): void {
    const el = this.make(text, look);
    const fit = fitsInto(room, el);
    const at = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    el.animate(
      [
        { transform: `${at} scale(${0.3 * fit})`, opacity: 0 },
        { transform: `${at} scale(${1.2 * fit}) rotate(-3deg)`, opacity: 1, offset: 0.18 },
        { transform: `${at} scale(${fit}) rotate(-2deg)`, opacity: 1, offset: 0.75 },
        { transform: `${at} translateY(-30px) scale(${fit})`, opacity: 0 },
      ],
      { duration: this.time(ms), fill: 'forwards', easing: 'ease-out' },
    ).onfinish = () => el.remove();
  }

  /** How something has ended, in the words of the game. */
  verdict(text: string, ms = 1100): void {
    this.pop(text, ON_THE_TABLE, 'verdict', ms, ROOM_FOR_A_VERDICT);
  }

  /** Flies from one place to another, and never over her face. Resolves when it lands. `size`: how large it is then. */
  async fly(text: string, from: Place, to: Place, look = '', ms = FLIGHT_MS, size = 0.7): Promise<void> {
    const el = this.make(text, look);
    const middle = wayAround(from, to);
    const at = ([x, y]: Place): string => `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    el.animate(
      [
        { transform: `${at(from)} scale(.5)`, opacity: 0 },
        { transform: `${at(from)} scale(1.3)`, opacity: 1, offset: 0.22 },
        { transform: `${at(middle)} scale(1.1)`, opacity: 1, offset: 0.62 },
        { transform: `${at(to)} scale(${size})`, opacity: 1 },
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
    el.style.translate = `calc(${x}px - 50%) calc(${y}px - 50%)`;
    const fit = fitsInto(ROOM_FOR_A_BANNER, el);
    el.animate(
      [
        { scale: 2.1 * fit, opacity: 0, easing: 'cubic-bezier(.3,0,.2,1)' },
        { scale: 0.94 * fit, opacity: 1, offset: 0.12 },
        { scale: fit, opacity: 1, offset: 0.2 },
        { scale: 1.03 * fit, opacity: 1, offset: 0.84 },
        { scale: 1.12 * fit, opacity: 0 },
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

  /** A present. On its way it stays for a moment where everybody can look at it. */
  async present(url: string, from: Place, stage: Place, to: Place, ms: number): Promise<void> {
    const el = h('div.tb-carried', { style: { backgroundImage: `url(${url})` } });
    this.layer.append(el);
    const at = ([x, y]: Place): string => `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    el.animate(
      [
        { transform: `${at(from)} scale(.6)`, easing: 'cubic-bezier(.3, 1.3, .5, 1)' },
        { transform: `${at(stage)} rotate(-8deg)`, offset: 0.34, easing: 'ease-in-out' },
        { transform: `${at(stage)} scale(1.06) rotate(7deg)`, offset: 0.72, easing: 'ease-in' },
        { transform: `${at(to)} scale(.6) rotate(12deg)` },
      ],
      { duration: this.time(ms), fill: 'forwards' },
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
    return this.g.ui.fast || this.g.dir.hurried ? 60 : ms / this.g.dir.pace;
  }
}

/** So large something may be to fit into so much room: 1 as it is, less if it is too long. */
const fitsInto = (room: number, { offsetWidth }: HTMLElement): number =>
  Math.min(1, room / Math.max(1, offsetWidth));
