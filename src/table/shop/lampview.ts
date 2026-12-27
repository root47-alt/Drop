/** A painted lamp as a piece of the page: it hangs on Watt's cable, flies, or follows your hand. (The lamps on your own string are drawn by strand.ts.) */
import { iconUrl, STAMP } from '../../art/icons.ts';
import { h } from '../../engine/dom.ts';
import type { LampId } from '../../rules/lamps.ts';
import { lampUrl, type LampPicture, type LampPictures } from '../lampart.ts';
import { partsOf } from './matches.ts';
import './lampview.css';

/** Several signs hang below each other, the first one a little higher than the hook. */
const SIGN_GAP = 46;
const FIRST_SIGN = -7;

export class LampView {
  readonly el: HTMLElement;
  readonly picture: LampPicture;

  constructor(
    pictures: LampPictures,
    readonly id: LampId,
  ) {
    const painted = pictures[id] ? id : 'gold';
    this.picture = pictures[painted]!;
    this.el = h(
      'i.sp-lamp',
      { style: inPixels(this.picture) },
      h('i.sp-halo'),
      h('i.sp-glass', { style: { backgroundImage: `url(${lampUrl(painted)})` } }),
      h('i.sp-shine'),
      ...signsOf(id, this.picture.ay),
    );
  }

  /** Hangs it up by its hook. `spin` turns it around itself, as when a bulb is screwed in. */
  hang(x: number, y: number, size = 1, swing = 0, spin = 0): void {
    const wide = size * Math.cos(spin);
    this.el.style.transform = `translate(${x}px, ${y}px) rotate(${swing}rad) scale(${wide}, ${size})`;
  }

  /** How far it reaches to the right of its hook. */
  get edge(): number {
    return this.picture.w - this.picture.ax;
  }

  /** How far below its hook the light sits. */
  get drop(): number {
    return this.picture.gy - this.picture.ay;
  }
}

/** The measures of the painting, with the hook at the zero point of the element. */
function inPixels({ w, h: high, ax, ay, gx, gy, gr, light }: LampPicture): Record<string, string> {
  return {
    width: `${w}px`,
    height: `${high}px`,
    left: `${-ax}px`,
    top: `${-ay}px`,
    transformOrigin: `${ax}px ${ay}px`,
    '--light': light.map((channel) => Math.round(channel * 255)).join(' '),
    '--gx': `${gx}px`,
    '--gy': `${gy}px`,
    '--gr': `${gr}px`,
  };
}

/** A coloured lamp carries the sign of the part that it tempts, like on the string. */
const signsOf = (id: LampId, hook: number): HTMLElement[] =>
  partsOf(id).map((part, nth) => {
    const top = hook + FIRST_SIGN + nth * SIGN_GAP;
    return h('i.sp-sign', { style: { top: `${top}px`, backgroundImage: iconUrl(part, 132, STAMP[part]) } });
  });
