/** Little numbers and words that jump up somewhere and fly to where they count. */
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';

type Place = readonly [x: number, y: number];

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

  /** Flies from one place to another. Resolves when it lands. */
  async fly(text: string, from: Place, to: Place, look = '', ms = 420): Promise<void> {
    const el = this.make(text, look);
    const at = ([x, y]: Place): string => `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    const top: Place = [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - 70];
    el.animate(
      [
        { transform: `${at(from)} scale(.5)`, opacity: 0 },
        { transform: `${at(from)} scale(1.3)`, opacity: 1, offset: 0.22 },
        { transform: `${at(top)} scale(1.1)`, opacity: 1, offset: 0.62 },
        { transform: `${at(to)} scale(.7)`, opacity: 1 },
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
