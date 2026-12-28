/** The sum in large letters on the table, below her hands: at the switch every lamp that makes it more hits it like a hammer. */
import { h } from '../../engine/dom.ts';
import { lerp, outQuad } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';
import { paintRays, paintStar } from '../burstart.ts';
import { inEveryWatt } from '../numbers.ts';

/** So long the digits run up after a hit. The next one may come sooner. */
const RUN_UP_MS = 150;
const HIT_MS = 230;
/** Between her sleeves there is so much room for it, in stage pixels. */
const ROOM = 700;
/** The rays of a gigantic one. */
const RAYS_MS = 1100;

export class BigSum {
  readonly el: HTMLElement;
  /** Behind everything else that lies on the table. */
  readonly rays = h('div.tb-rays.off');
  private readonly number = h('b');
  private readonly unit = h('u');
  private readonly star = h('div.star');
  private isPainted = false;
  private watts = 0;
  /** Grows with every hit, so that an older hit knows that it is over. */
  private hits = 0;

  constructor(private readonly g: Game) {
    this.el = h('div.tb-sum.off', null, this.star, h('p', null, this.number, this.unit));
  }

  /** From now on it is so much. `strength`: 0 to 1. The sum jumps, and stays as large as it is strong. */
  hit(watts: number, strength: number, isEnough: boolean): void {
    this.paint();
    const from = this.watts;
    const nth = ++this.hits;
    this.watts = watts;
    this.el.classList.remove('off');
    this.el.classList.toggle('enough', isEnough);
    this.write(watts);
    const fits = Math.min(1, ROOM / this.el.offsetWidth);
    this.jump(fits * lerp(0.52, 1, strength), nth % 2 ? 1 : -1);
    if (!from) return;
    void this.g.dir.tween(
      RUN_UP_MS,
      (k) => nth === this.hits && this.write(Math.round(lerp(from, watts, k))),
      outQuad,
    );
  }

  private jump(size: number, side: number): void {
    const { style } = this.el;
    style.scale = `${size}`;
    this.el.animate(
      [
        { scale: size * 1.42, rotate: `${side * 5}deg` },
        { scale: size * 0.96, rotate: `${side * -1.5}deg`, offset: 0.55 },
        { scale: size, rotate: '0deg' },
      ],
      { duration: HIT_MS / this.g.dir.pace, easing: 'ease-out' },
    );
  }

  private write(watts: number): void {
    [this.number.textContent, this.unit.textContent] = inEveryWatt(watts);
  }

  /** All lamps have answered, and it is enough. */
  burst(): void {
    this.el.classList.add('burst');
  }

  /** So much light that it comes in from all sides. */
  shine(): void {
    this.rays.classList.remove('off');
    const fading = this.rays.animate([{ opacity: 1 }, { opacity: 0.9, offset: 0.55 }, { opacity: 0 }], {
      duration: RAYS_MS / this.g.dir.pace,
    });
    fading.onfinish = () => this.rays.classList.add('off');
  }

  /** It leaves the table. Answers what it was. */
  clear(): string {
    this.hits++;
    this.el.className = 'tb-sum off';
    const text = inEveryWatt(this.watts).join(' ');
    this.watts = 0;
    return text;
  }

  /** Not before somebody needs it. */
  private paint(): void {
    if (this.isPainted) return;
    this.isPainted = true;
    this.star.append(paintStar(3), paintStar(11));
    this.rays.append(paintRays(5), paintRays(23));
  }
}
