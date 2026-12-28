/** Dotted chalk lines from a part of her to the card it points at. They fade by themselves. */
import { lerp } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';
import { isOnHerFace, type Place } from '../ways.ts';

const NS = 'http://www.w3.org/2000/svg';

export class ChalkLines {
  readonly el = document.createElementNS(NS, 'svg');

  constructor(private readonly g: Game) {
    this.el.setAttribute('class', 'tb-chalk');
    this.el.setAttribute('viewBox', '0 0 1920 1080');
  }

  draw(part: Place, target: Place): void {
    const { from, bend, to } = besideHerFace(part, target);
    const line = document.createElementNS(NS, 'path');
    line.setAttribute('d', `M${from} Q${bend} ${to}`);
    this.el.append(line);
    const ms = 1500 / this.g.dir.pace;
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

// ------------------------------------------------------------------ the way of a line

/** A line that leans towards its bend, as one draws it by hand. */
interface Bow {
  from: Place;
  bend: Place;
  to: Place;
}

const HER_MIDDLE = 960;
/** So wide can a bow become, step by step. */
const WIDEST = 16;
/** Along a line, 0 is its beginning and 1 its end. */
const ALONG = Array.from({ length: 41 }, (_, step) => step / 40);

/** Her mouth and her eyes are on her face, and no dots of chalk belong there. */
export function besideHerFace(from: Place, to: Place): Bow {
  for (let width = 0; width < WIDEST; width++) {
    const line = withoutHerFace(bow(from, to, width));
    if (!crossesHerFace(line)) return line;
  }
  return withoutHerFace(bow(from, to, WIDEST));
}

/** The wider it is, the further it leans away from her, and the lower it comes in below her chin. */
function bow(from: Place, to: Place, width: number): Bow {
  const outwards = from[0] < HER_MIDDLE ? -1 : 1;
  const [x, y] = between(from, to, 0.5);
  const lean = (to[1] - from[1]) * 0.1 + width * 40;
  return { from, bend: [x + outwards * lean, lerp(y, to[1], Math.min(1, width * 0.08))], to };
}

/** What her mouth or her eyes say begins where her face ends. */
function withoutHerFace(line: Bow): Bow {
  const start = ALONG.find((part) => !isOnHerFace(...pointOn(line, part))) ?? 1;
  return { from: pointOn(line, start), bend: between(line.bend, line.to, start), to: line.to };
}

const crossesHerFace = (line: Bow): boolean => ALONG.some((part) => isOnHerFace(...pointOn(line, part)));

export const pointOn = ({ from, bend, to }: Bow, part: number): Place =>
  between(between(from, bend, part), between(bend, to, part), part);

const between = (a: Place, b: Place, part: number): Place => [lerp(a[0], b[0], part), lerp(a[1], b[1], part)];
