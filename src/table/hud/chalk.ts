/** Dotted chalk lines from a part of her to the card it points at. They fade by themselves. */
import type { Game } from '../../game.ts';
import { isOnHerFace, type Place } from '../ways.ts';

const NS = 'http://www.w3.org/2000/svg';
const STEPS = 30;

export class ChalkLines {
  readonly el = document.createElementNS(NS, 'svg');

  constructor(private readonly g: Game) {
    this.el.setAttribute('class', 'tb-chalk');
    this.el.setAttribute('viewBox', '0 0 1920 1080');
  }

  draw(from: Place, to: Place): void {
    const bend: Place = [(from[0] + to[0]) / 2 + (to[1] - from[1]) * 0.16, (from[1] + to[1]) / 2];
    const line = document.createElementNS(NS, 'path');
    line.setAttribute('d', besideHerFace(from, bend, to));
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

const between = (a: Place, b: Place, part: number): Place => [
  a[0] + (b[0] - a[0]) * part,
  a[1] + (b[1] - a[1]) * part,
];

/** Her mouth and her eyes are on her face, and no dots of chalk belong there: the line begins where her face ends. */
function besideHerFace(from: Place, bend: Place, to: Place): string {
  const at = (part: number): Place => between(between(from, bend, part), between(bend, to, part), part);
  const parts = Array.from({ length: STEPS }, (_, step) => step / STEPS);
  const start = parts.find((part) => !isOnHerFace(...at(part))) ?? 1;
  return `M${at(start)} Q${between(bend, to, start)} ${to}`;
}
