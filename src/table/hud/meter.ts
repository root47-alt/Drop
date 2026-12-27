/** Volts, amps, and the switch that sends them to her head. */
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Meter } from '../../rules/model.ts';
import { TABLE } from '../../content/table.ts';
import { amount } from '../numbers.ts';

export class ChargeMeter {
  readonly el: HTMLElement;
  readonly lever: HTMLButtonElement;
  private readonly volts = h('b.volts');
  private readonly amps = h('b.amps');
  private readonly watts = h('b.watts');
  private shown: Meter = { volts: 0, amps: 1 };

  constructor(private readonly g: Game) {
    this.lever = h(
      'button.tb-switch',
      null,
      h('i'),
      h('span', null, g.tr(TABLE.switch)),
    ) as HTMLButtonElement;
    this.el = h(
      'div.tb-meter',
      null,
      h(
        'div.tb-charge',
        null,
        this.volts,
        h('u', null, 'V'),
        h('s', null, 'x'),
        this.amps,
        h('u', null, 'A'),
      ),
      h('div.tb-watts', null, '= ', this.watts, ' W'),
      this.lever,
    );
  }

  show(meter: Meter): void {
    this.set(this.volts, meter.volts, this.shown.volts);
    this.set(this.amps, meter.amps, this.shown.amps);
    this.watts.textContent = amount(meter.volts * meter.amps);
    this.shown = { ...meter };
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

  /** Can the switch be flipped right now? */
  allow(on: boolean): void {
    this.lever.disabled = !on;
  }

  /** The knife switch goes down with a clack, and up again. */
  async clack(): Promise<void> {
    this.lever.classList.add('down');
    this.g.snd.sfx('power_up', { vol: 0.9 });
    this.g.world.shake(0.7);
    await this.g.wait(260);
    this.lever.classList.remove('down');
  }

  /** Where volts and amps land, on the stage. */
  get voltsAt(): [number, number] {
    return this.middleOf(this.volts);
  }

  get ampsAt(): [number, number] {
    return this.middleOf(this.amps);
  }

  private middleOf(el: HTMLElement): [number, number] {
    const box = el.getBoundingClientRect();
    const { x, y } = this.g.stage.map(box.left + box.width / 2, box.top + box.height / 2);
    return [x, y];
  }
}
