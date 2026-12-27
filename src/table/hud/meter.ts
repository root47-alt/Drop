/** Volts, amps, and the switch that sends them to her head. */
import { clear, h, show } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { plural } from '../../engine/i18n.ts';
import type { Magic, Meter } from '../../rules/model.ts';
import type { Prospect } from '../../rules/odds.ts';
import type { TrickId } from '../../rules/tricks.ts';
import type { Grip } from '../../scenes/world.ts';
import { TABLE } from '../../content/table.ts';
import { amount } from '../numbers.ts';
import { MARKS } from './headgauge.ts';
import { middleOf } from './middleof.ts';
import { markPicture } from '../slipmarks.ts';
import { trickUrl } from '../trickart.ts';

/** The scene lies under a film of grain and shadow, the page does not: things that belong to both need to be this much darker here. */
const BESIDE_THE_SCENE = 0.88;

export class ChargeMeter {
  readonly el: HTMLElement;
  readonly lever: HTMLButtonElement;
  private readonly volts = h('b.volts');
  private readonly amps = h('b.amps');
  private readonly charge: HTMLElement;
  private readonly watts = h('b.watts');
  private readonly nextLie = h('b');
  private readonly row = h('div.tb-row', null, markPicture('lie', 34), this.nextLie, 'A');
  private readonly waiting = h('div.tb-waiting');
  /** Below the words on the switch: what it brings now and what it could bring, or how many pairs are missing. */
  private readonly prize = h('div.tb-prize');
  private shown: Meter = { volts: 0, amps: 1 };
  private readonly picture = h('img', { src: 'art/lumi/reach_flat.webp', alt: '' });
  /** Lies over everything here, in places of the whole stage. */
  readonly herHand = h('div.tb-herhand.off', null, this.picture);

  constructor(private readonly g: Game) {
    this.lever = h(
      'button.tb-switch',
      null,
      h('i'),
      h('span', null, g.tr(TABLE.switch)),
    ) as HTMLButtonElement;
    const unit = (sign: string): HTMLElement => h('u', null, sign);
    this.charge = h('div.tb-charge', null, this.volts, unit('V'), h('s', null, 'x'), this.amps, unit('A'));
    this.el = h(
      'div.tb-meter',
      null,
      this.charge,
      this.row,
      this.waiting,
      h('div.tb-watts', null, '= ', this.watts, ' W'),
      this.lever,
      this.prize,
    );
    // Until it is your turn for the first time.
    this.allow(false);
  }

  show(meter: Meter): void {
    this.set(this.volts, meter.volts, this.shown.volts);
    this.set(this.amps, meter.amps, this.shown.amps);
    this.watts.textContent = amount(meter.volts * meter.amps);
    this.shown = { ...meter };
  }

  /** What the next lie brings that you catch: one amp more for every lie in a row. */
  showRow(inARow: number): void {
    const text = `+${inARow + 1}`;
    if (this.nextLie.textContent === text) return;
    const grows = inARow > 0;
    this.nextLie.textContent = text;
    this.row.classList.toggle('hot', grows);
    this.row.style.setProperty('--size', `${Math.min(1.45, 1 + inARow * 0.09)}`);
    const from = grows ? 'scale(1.7) rotate(-9deg)' : 'translateY(26px) rotate(16deg)';
    this.row.animate([{ transform: from }, {}], { duration: 260, easing: 'cubic-bezier(.2,1.7,.4,1)' });
  }

  /** What you get if you stop now, and the next goal. `dustCounts`: after the last night nobody sells anything. */
  showProspect({ head, dust, next }: Prospect, limit: number, dustCounts: boolean): void {
    this.el.classList.toggle('enough', dust > 0);
    clear(this.prize);
    if (!dust) return;
    const now = MARKS.findLast((mark) => head >= mark * limit)!;
    this.prize.append(this.step(now, dust, dustCounts, 'now'));
    if (next) this.prize.append(this.step(next.times, next.dust, dustCounts, 'next'));
  }

  /** One step of the ladder: so many times over, so much dust. */
  private step(times: number, dust: number, dustCounts: boolean, look: 'now' | 'next'): HTMLElement {
    return h(
      `p.${look}`,
      null,
      times > 1 && h('b', null, `x${times}`),
      dustCounts && h('span', null, `+${dust}`),
      dustCounts && h('i.jar'),
    );
  }

  /** The switch cannot be used yet: so many pairs are missing. */
  showMissingPairs(count: number): void {
    this.el.classList.remove('enough');
    const { one, many } = TABLE.missingPairs;
    clear(this.prize);
    this.prize.append(h('p', null, plural(count, this.g.tr(one), this.g.tr(many))));
  }

  /** Everything runs out of it, into her head. */
  drain(): void {
    const { volts, amps } = this.shown;
    void this.g.dir.tween(420, (k) => {
      this.volts.textContent = amount(Math.round(volts * (1 - k)));
      this.watts.textContent = amount(Math.round(volts * amps * (1 - k)));
    });
    this.shown = { volts: 0, amps };
    this.el.classList.remove('enough');
    clear(this.prize);
  }

  private set(el: HTMLElement, value: number, before: number): void {
    el.textContent = amount(value);
    if (value <= before) return;
    const strength = Math.min(0.55, 0.2 + (value - before) / Math.max(8, value));
    el.animate([{ transform: `scale(${1 + strength}) rotate(-4deg)` }, { transform: 'none' }], {
      duration: 240,
      easing: 'cubic-bezier(.2,1.6,.4,1)',
    });
  }

  /** She may hold the switch (house rule `handOnSwitch`): the scene draws her arm, and this is where her hand goes. */
  readonly grip: Grip = {
    at: [1592, 902],
    show: (matrix, light) => {
      show(this.herHand, !!matrix);
      if (!matrix) return;
      this.herHand.style.setProperty('--light', (light * BESIDE_THE_SCENE).toFixed(2));
      this.picture.style.transform = `matrix(${matrix.map((v) => v.toFixed(4)).join()})`;
    },
  };

  /** Tricks that wait for their moment. */
  showTricks({ safe, umbrella, nextPairCounts, sweet, sweetCards }: Magic): void {
    clear(this.waiting);
    if (safe) this.waiting.append(this.badge('gloves', '½'));
    if (sweet) this.waiting.append(this.badge('sugar', String(sweetCards)));
    if (nextPairCounts > 1) this.waiting.append(this.badge('cord', `x${nextPairCounts}`));
    if (umbrella) this.waiting.append(h('i.umbrella'));
  }

  private badge(trick: TrickId, text: string): HTMLElement {
    return h('i', { style: { backgroundImage: `url(${trickUrl(trick)})` } }, text);
  }

  /** Can the switch be flipped right now? If not, somebody may still pull at it. */
  allow(on: boolean, onTooEarly: (() => void) | null = null): void {
    this.lever.disabled = !on;
    this.lever.onpointerdown = onTooEarly; // a locked button gets no click
  }

  /** It only rattles, and the number of missing pairs jumps at you. */
  rattle(): void {
    this.lever.animate([{ rotate: '-2deg' }, { rotate: '2deg' }, { rotate: '0deg' }], 180);
    this.prize.animate([{ scale: 1.3 }, { scale: 1 }], { duration: 260, easing: 'ease-out' });
  }

  /** The knife switch goes down with a clack, and up again. */
  async clack(): Promise<void> {
    this.lever.classList.add('down');
    this.g.world.shake(0.7);
    await this.g.wait(260);
    this.lever.classList.remove('down');
  }

  /** Where volts and amps land, on the stage. */
  get voltsAt(): [number, number] {
    return middleOf(this.g, this.volts);
  }

  get ampsAt(): [number, number] {
    return middleOf(this.g, this.amps);
  }

  /** Between the two numbers. */
  get middle(): [number, number] {
    return middleOf(this.g, this.charge);
  }
}
