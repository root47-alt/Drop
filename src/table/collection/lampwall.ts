/** All lamps there are, on cables: the lit ones are yours, the dark ones you have only seen, and of the others there is just a black shape. */
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { LAMP_IDS, lampKind, type LampId } from '../../rules/lamps.ts';
import { cable, hangsAt } from '../frame/garland.ts';
import { hangingLamp, swing, type LampLook } from '../frame/hanglamp.ts';
import { stateOf, type Board, type Exhibit, type State } from './exhibit.ts';
import type { Showcase } from './showcase.ts';
import { linesAbout } from './wares.ts';
import './lampwall.css';

const WALL = { left: 26, top: 136, width: 1080, height: 852, sag: 20 };
/** The largest lamps are about so large, in the size of the table. */
const LARGEST = { width: 128, height: 176 };
/** Between a cable and its lamps. */
const CORD = 14;
/** In front of her they are larger than over the table. */
const LARGE = { size: 1.62, cable: 420 };

const LOOKS: Record<State, LampLook> = { yours: 'lit', seen: 'off', unknown: 'shape' };

export class LampWall implements Board {
  readonly el = h('div.co-lamps');
  readonly first: HTMLElement;

  constructor(
    private readonly g: Game,
    private readonly showcase: Showcase,
  ) {
    const { cables, size } = bestFor(LAMP_IDS.length);
    const buttons = shareOut(LAMP_IDS, cables).flatMap((lamps, nth) => {
      const top = WALL.top + (nth * WALL.height) / cables;
      const row = h('div.co-cable', { style: `left:${WALL.left}px;top:${top}px` });
      const hung = lamps.map((id, place) => this.hang(id, (place + 0.5) / lamps.length, size));
      row.append(h('span', { html: cable(WALL.width, WALL.sag) }), ...hung);
      this.el.append(row);
      return hung;
    });
    const yours = LAMP_IDS.findIndex((id) => this.stateOf(id) === 'yours');
    this.first = buttons[Math.max(0, yours)];
  }

  private stateOf = (id: LampId): State => stateOf(this.g.data.profile.lamps, id);

  /** `part`: how far along its cable it hangs, from 0 to 1. */
  private hang(id: LampId, part: number, size: number): HTMLElement {
    const lamp = hangingLamp(id, { look: LOOKS[this.stateOf(id)], size, cable: CORD });
    const button = h('button.co-lamp', { style: `--size:${size}` }, lamp);
    button.style.left = `${part * WALL.width}px`;
    button.style.top = `${hangsAt(part, WALL.sag) + CORD}px`;
    button.addEventListener('pick', () => this.showcase.show(this.exhibit(id)));
    button.addEventListener('click', () => {
      swing(lamp);
      this.showcase.touch();
    });
    return button;
  }

  private exhibit(id: LampId): Exhibit {
    const state = this.stateOf(id);
    const lamp = hangingLamp(id, { look: LOOKS[state], ...LARGE });
    lamp.classList.add('co-large');
    return { state, things: [lamp], lines: linesAbout(this.g, lampKind(id), state) };
  }
}

/** So many cables that the lamps get as large as possible. */
function bestFor(count: number): { cables: number; size: number } {
  const options = [3, 4, 5, 6, 7, 8].map((cables) => {
    const [width, height] = [WALL.width / Math.ceil(count / cables), WALL.height / cables - CORD - 10];
    return { cables, size: Math.min(width / LARGEST.width, height / LARGEST.height) };
  });
  return options.reduce((best, each) => (each.size > best.size ? each : best));
}

/** Cuts a list into rows of nearly the same length. */
function shareOut<A>(list: readonly A[], rows: number): A[][] {
  const start = (row: number): number => Math.round((row * list.length) / rows);
  return Array.from({ length: rows }, (_, row) => list.slice(start(row), start(row + 1)));
}
