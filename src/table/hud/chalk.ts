/** Dotted chalk lines from a part of her to the card it points at. They fade by themselves. */
import type { Game } from '../../game.ts';

type Place = readonly [x: number, y: number];
const NS = 'http://www.w3.org/2000/svg';

export class ChalkLines {
  readonly el = document.createElementNS(NS, 'svg');

  constructor(private readonly g: Game) {
    this.el.setAttribute('class', 'tb-chalk');
    this.el.setAttribute('viewBox', '0 0 1920 1080');
  }

  draw(from: Place, to: Place): void {
    const bend: Place = [(from[0] + to[0]) / 2 + (to[1] - from[1]) * 0.16, (from[1] + to[1]) / 2];
    const line = document.createElementNS(NS, 'path');
    line.setAttribute('d', `M${from} Q${bend} ${to}`);
    this.el.append(line);
    const ms = 1500 / this.g.dir.speed;
    line.animate(
      [
        { strokeDashoffset: 60, opacity: 0 },
        { strokeDashoffset: 0, opacity: 0.95, offset: 0.2 },
        { strokeDashoffset: -40, opacity: 0.95, offset: 0.65 },
        { strokeDashoffset: -60, opacity: 0 },
      ],
      { duration: ms, fill: 'forwards' },
    ).onfinish = () => line.remove();
  }

  clear(): void {
    this.el.replaceChildren();
  }
}
