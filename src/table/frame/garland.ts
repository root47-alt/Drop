/** A string you can start with, as a little picture: its lamps on a cable that sags between two nails. */
import { h } from '../../engine/dom.ts';
import { stringKind, type StringId } from '../../rules/strings.ts';
import { line, svg, spot } from '../../ui/scrawl.ts';
import { hangingLamp, setLook, swing, type LampLook } from './hanglamp.ts';
import './garland.css';

export interface GarlandOptions {
  look: LampLook;
  width: number;
  /** Size of the lamps: 1 is as large as over the table. */
  size: number;
  /** How far the cable hangs down in its middle. */
  sag?: number;
  /** The part of the cable where the lamps are, from 0 (left end) to 1. */
  from?: number;
  to?: number;
}

export class Garland {
  readonly el: HTMLElement;
  private readonly lamps: HTMLElement[];

  constructor(id: StringId, options: GarlandOptions) {
    const { look, width, size, sag = 26, from = 0, to = 1 } = options;
    const { lamps } = stringKind(id);
    this.lamps = lamps.map((lamp, nth) => {
      const part = from + ((nth + 0.5) / lamps.length) * (to - from);
      const el = hangingLamp(lamp, { look, size, cable: 4 });
      el.style.left = `${part * width}px`;
      el.style.top = `${hangsAt(part, sag) + 8}px`;
      return el;
    });
    this.el = h('span.fr-garland', { style: `width:${width}px` });
    this.el.append(h('span', { html: cable(width, sag) }), ...this.lamps);
  }

  setLook(look: LampLook): void {
    for (const lamp of this.lamps) setLook(lamp, look);
  }

  /** Only this one. */
  lightUp(nth: number): void {
    setLook(this.lamps[nth], 'lit');
    swing(this.lamps[nth], nth % 2 ? -7 : 7);
  }

  get size(): number {
    return this.lamps.length;
  }

  swing(): void {
    this.lamps.forEach((lamp, nth) => swing(lamp, nth % 2 ? -7 : 7));
  }

  /** Tells on which lamp the mouse lies, and -1 when it has left it. */
  onLook(tell: (nth: number) => void): void {
    this.el.classList.add('can-look');
    for (const [nth, lamp] of this.lamps.entries()) {
      lamp.addEventListener('pointerenter', () => tell(nth));
      lamp.addEventListener('pointerleave', () => tell(-1));
    }
  }
}

/** How far down a cable hangs at a part of its length, from 0 (left end) to 1. */
export const hangsAt = (part: number, sag: number): number => 4 * sag * part * (1 - part);

/** A cable between two nails. */
export function cable(width: number, sag: number): string {
  const along = (lift: number, thick: number): [number, number, number][] =>
    Array.from({ length: 9 }, (_, i) => [(i / 8) * width, hangsAt(i / 8, sag) + lift, thick]);
  const nail = (x: number): string => spot(x, 0, 9, '#17101f', 3) + spot(x - 2, -2, 4, '#8d78c8', 4);
  return svg(
    width,
    sag + 8,
    line(along(0, 8), '#17101f', 2) + line(along(-1.5, 2.4), '#6a55a4', 5) + nail(0) + nail(width),
    'style="overflow:visible"',
  );
}
