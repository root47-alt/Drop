/** Volts, amps, and the switch that sends them to her head. */
import { TABLE } from '../../content/table.ts';
import { clear, h, show } from '../../engine/dom.ts';
import { lerp } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';
import type { LampId } from '../../rules/lamps.ts';
import type { Magic, Meter, Run } from '../../rules/model.ts';
import { wattsOf } from '../../rules/round.ts';
import type { TrickId } from '../../rules/tricks.ts';
import type { Grip } from '../../scenes/world.ts';
import { cap } from '../../ui/parts.ts';
import { lampUrl } from '../lampart.ts';
import { watts } from '../numbers.ts';
import { markPicture } from '../slipmarks.ts';
import { stickerUrl } from '../stickerart.ts';
import { trickUrl } from '../trickart.ts';
import { trueSum } from '../truesum.ts';
import { Figure } from './figure.ts';
import { boxOf, middleOf, type Box } from './middleof.ts';
import { Prize } from './prize.ts';

/** The scene lies under a film of grain and shadow, the page does not: things that belong to both need to be this much darker here. */
const BESIDE_THE_SCENE = 0.88;
/** So wide are the numbers at most. Millions become smaller. */
const ROOM = 412;

/** Something that has been used and waits for its moment. */
export type Waiting = TrickId | 'umbrella';

export class ChargeMeter {
  readonly el: HTMLElement;
  readonly lever: HTMLButtonElement;
  readonly charge: HTMLElement;
  /** What the next lie brings that you catch. */
  readonly row: HTMLElement;
  readonly prize: Prize;
  private readonly volts = new Figure('volts', 'V');
  private readonly amps = new Figure('amps', 'A');
  /** What the switch sends, together with what the lamps make of it in the last moment. */
  private readonly sum: HTMLElement;
  private readonly watts = new Figure('watts', 'W');
  private readonly byLamps = h('span.tb-bylamps');
  private readonly missing = h('div.tb-missing');
  private readonly numbers: HTMLElement;
  private readonly nextLie = h('b');
  private readonly waiting = h('div.tb-waiting');
  private shown: Meter = { volts: 0, amps: 1 };
  private readonly picture = h('img', { src: 'art/lumi/reach_flat.webp', alt: '' });
  /** Lies over everything here, in places of the whole stage. */
  readonly herHand = h('div.tb-herhand.off', null, this.picture);
  /** You flip the switch, look at it, or look away again. */
  onFlip: () => void = () => {};
  onLook: () => void = () => {};
  onLeave: () => void = () => {};

  constructor(private readonly g: Game) {
    this.prize = new Prize(g);
    this.lever = this.switch();
    this.charge = h('div.tb-charge', null, ...this.volts.els, h('s', null, 'x'), ...this.amps.els);
    this.sum = h('div.tb-watts', null, this.byLamps, h('span', null, '= ', ...this.watts.els));
    this.row = h('div.tb-row', null, markPicture('lie', 34), this.nextLie, 'A');
    this.numbers = h('div.tb-numbers', null, this.charge, this.sum, this.missing);
    this.el = h('div.tb-meter', null, this.numbers, this.row, this.waiting, this.lever, this.prize.el);
    // Until it is your turn for the first time.
    this.allow(false);
  }

  private switch(): HTMLButtonElement {
    const label = h('span', null, this.g.tr(TABLE.switch));
    const flip = { onclick: () => this.onFlip() };
    const lever = h('button.tb-switch', flip, h('i'), label, cap('light')) as HTMLButtonElement;
    lever.addEventListener('pick', () => this.onLook());
    lever.addEventListener('leave', () => this.onLeave());
    return lever;
  }

  /** The charge of a round that goes on. The sum is already what the switch would send. */
  show(run: Run): void {
    this.layDown(false);
    const sum = trueSum(run);
    this.count(run.table.meter, sum.watts);
    this.showLamps(
      sum.times,
      sum.sockets.flatMap((socket) => run.sockets[socket]?.id ?? []),
    );
    this.showMissing(run.limit - sum.head, run.round === run.rounds - 1);
  }

  /** Nothing in here counts for this round any more. */
  get isEmpty(): boolean {
    return this.el.classList.contains('laid');
  }

  /** Volts times amps and nothing else: the round has just begun, or the lamps are having their last word. */
  count(meter: Meter, sum = wattsOf(meter)): void {
    this.volts.show(meter.volts);
    this.amps.show(meter.amps);
    if (meter.volts > this.shown.volts) this.volts.jump(meter.volts - this.shown.volts);
    if (meter.amps > this.shown.amps) this.amps.jump(meter.amps - this.shown.amps);
    this.watts.show(sum);
    this.shown = { ...meter };
    this.showLamps(1, []);
    if (!meter.volts) this.forget();
  }

  /** "x9" and the lamps that do it stand in front of the sum, so that 4 V x 2 A = 72 W is no riddle. */
  private showLamps(times: number | null, lamps: readonly LampId[]): void {
    const pictures = lamps.map((id) => h('i', { style: { backgroundImage: `url(${lampUrl(id)})` } }));
    show(this.byLamps, lamps.length > 0);
    this.byLamps.replaceChildren(times ? `x${times}` : '', ...pictures);
    this.fit();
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

  /** So many watts are missing until she falls asleep. 0: it is enough. */
  private showMissing(missing: number, isLastRound: boolean): void {
    this.el.classList.toggle('enough', missing <= 0);
    this.missing.classList.toggle('last', isLastRound);
    const text = isLastRound ? TABLE.notEnough : TABLE.wattsMissing;
    this.missing.textContent = missing > 0 ? this.g.tr(text, { watts: watts(missing) }) : '';
  }

  /** The sum in here counts no longer: its watts lie on the table in large letters, or they are gone. */
  layDown(on: boolean): void {
    this.el.classList.toggle('laid', on);
  }

  /** You have saved it: the numbers hop for joy. */
  cheer(): void {
    this.numbers.animate(
      [
        { scale: 1, filter: 'brightness(1)' },
        { scale: 1.3, filter: 'brightness(1.5)', rotate: '-3deg', offset: 0.25 },
        { scale: 0.96, offset: 0.6 },
        { scale: 1, filter: 'brightness(1)' },
      ],
      { duration: 480 / this.g.dir.pace, easing: 'ease-out' },
    );
  }

  /** Everything runs out of it: into her head, or into the dark. The next round begins with nothing. */
  drain(): void {
    const { volts, amps } = this.shown;
    void this.g.dir.tween(420, (k) => {
      this.volts.show(Math.round(lerp(volts, 0, k)));
      this.amps.show(Math.round(lerp(amps, 1, k)));
    });
    this.shown = { volts: 0, amps: 1 };
    this.layDown(true);
    this.lever.classList.remove('down');
    this.forget();
  }

  /** Without any light, the words below the sum and beside the switch would still speak of the light before. */
  private forget(): void {
    this.el.classList.remove('enough');
    this.missing.textContent = '';
    this.prize.clear();
  }

  /** Millions need more room than there is. */
  private fit(): void {
    for (const line of [this.charge, this.sum]) {
      line.style.scale = `${Math.min(1, ROOM / Math.max(1, line.offsetWidth))}`;
    }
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

  /** Tricks and the sticker that wait for their moment. */
  showTricks({ safe, umbrella, nextPairCounts, sweet, sweetCards }: Magic): void {
    clear(this.waiting);
    if (safe) this.waiting.append(this.badge('gloves', '½'));
    if (sweet) this.waiting.append(this.badge('sugar', String(sweetCards)));
    if (nextPairCounts > 1) this.waiting.append(this.badge('cord', `x${nextPairCounts}`));
    if (umbrella) this.waiting.append(this.badge('umbrella'));
  }

  private badge(what: Waiting, text = ''): HTMLElement {
    const picture = what === 'umbrella' ? stickerUrl(what) : `url(${trickUrl(what)})`;
    return h('i', { 'data-what': what, style: { backgroundImage: picture } }, text);
  }

  get badges(): HTMLElement[] {
    return [...this.waiting.querySelectorAll('i')];
  }

  /** Can the switch be flipped right now? If not, somebody may still pull at it. */
  allow(on: boolean, onTooEarly: (() => void) | null = null): void {
    this.lever.disabled = !on;
    this.lever.onpointerdown = onTooEarly; // a locked button gets no click
  }

  /** It only rattles, and the number of missing pairs jumps at you. */
  rattle(): void {
    this.lever.animate([{ rotate: '-2deg' }, { rotate: '2deg' }, { rotate: '0deg' }], 180);
    this.prize.jump();
  }

  /** The knife switch goes down with a clack. It stays there, and as warm as the light that runs through it. */
  clack(): void {
    this.lever.classList.add('down');
    this.g.world.shake(0.7);
  }

  /** The room that the numbers take just now. A paper hangs beside it: it covers no number, and as little of her as possible. */
  get room(): Box {
    const lines = [this.charge, this.sum, this.missing].map((line) => boxOf(this.g, line));
    return { ...boxOf(this.g, this.el), left: Math.min(...lines.map(({ left }) => left)) };
  }

  /** Where volts and amps land, on the stage. */
  get voltsAt(): [number, number] {
    return middleOf(this.g, this.volts.number);
  }

  get ampsAt(): [number, number] {
    return middleOf(this.g, this.amps.number);
  }

  get wattsAt(): [number, number] {
    return middleOf(this.g, this.sum);
  }

  /** Between the two numbers. */
  get middle(): [number, number] {
    return middleOf(this.g, this.charge);
  }
}
