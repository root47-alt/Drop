/** Things that fly over the counter. Nobody has to wait for them: you can buy the next lamp while the last one is still in the air. */
import { h } from '../../engine/dom.ts';
import { inCubic, lerp, outCubic } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';
import { grainOfDust } from './drawings.ts';
import type { LampView } from './lampview.ts';

export type Place = readonly [x: number, y: number];

/** A thing in the air: where it is, and how large. */
export interface Flying {
  place: Place;
  size: number;
}

const FLIGHT_MS = 300;
/** A bulb is screwed in from below, and two turns are enough. */
const SCREWING_MS = 170;
const SCREW_TURNS = Math.PI * 4;
const BELOW = 16;
/** All the dust has left the purse after this time, however much it is. */
const DUST_MS = 240;

export class Flights {
  readonly el = h('div.sp-flights');

  constructor(private readonly g: Game) {}

  /** A lamp flies up to its socket and turns into it. The socket may still move: `home` tells where it is now. */
  async toSocket(lamp: LampView, from: Flying, home: () => Flying, arrive = (): void => {}): Promise<void> {
    this.el.append(lamp.el);
    const [x0, y0] = from.place;
    const [x1, y1] = home().place;
    const ms = Math.min(FLIGHT_MS, 60 + Math.hypot(x1 - x0, y1 - y0) * 0.6);
    await this.g.dir.tween(ms, (k) => {
      const { place, size } = home();
      const swing = 0.5 * Math.sin(k * 9) * (1 - k);
      const y = lerp(y0, place[1] + BELOW, outCubic(k));
      lamp.hang(lerp(x0, place[0], k), y, lerp(from.size, size, k), swing);
    });
    arrive();
    await this.g.dir.tween(SCREWING_MS, (k) => {
      const { place, size } = home();
      lamp.hang(place[0], place[1] + BELOW * (1 - k), size, 0, SCREW_TURNS * k);
    });
    lamp.el.remove();
  }

  /** A lamp falls into the drawer. */
  async toDrawer(lamp: LampView, from: Flying, drawer: Place): Promise<void> {
    this.el.append(lamp.el);
    await this.fly(from, { place: drawer, size: 0.3 }, ([x, y], size, k) => lamp.hang(x, y, size, 1.4 * k));
    lamp.el.remove();
  }

  /** Any other thing, for example a trick on its way to your pocket. */
  async carry(thing: HTMLElement, from: Place, to: Place, size: number, sizeNow = 1): Promise<void> {
    this.el.append(thing);
    await this.fly({ place: from, size: sizeNow }, { place: to, size }, ([x, y], now, k) => {
      thing.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${k * 360}deg) scale(${now})`;
    });
    thing.remove();
  }

  /** Dust runs from one place to another, one grain after the other. `land` is called for every grain. */
  async dust(grains: number, from: Place, to: Place, land = (): void => {}): Promise<void> {
    const gap = Math.min(45, DUST_MS / grains);
    const one = async (i: number): Promise<void> => {
      await this.g.dir.wait(i * gap);
      await this.carry(grain(), from, to, 0.8);
      land();
    };
    await Promise.all(Array.from({ length: grains }, (_, i) => one(i)));
  }

  /** In a bow: a thing that goes up hurries at first, a thing that falls hurries at the end. */
  private fly(
    from: Flying,
    to: Flying,
    show: (place: Place, size: number, k: number) => void,
  ): Promise<void> {
    const [x0, y0] = from.place;
    const [x1, y1] = to.place;
    const ease = y1 < y0 ? outCubic : inCubic;
    return this.g.dir.tween(FLIGHT_MS, (k) => {
      show([lerp(x0, x1, k), lerp(y0, y1, ease(k))], lerp(from.size, to.size, k), k);
    });
  }
}

const GRAIN = { backgroundImage: grainOfDust() };
const grain = (): HTMLElement => h('i.sp-grain', { style: GRAIN });
