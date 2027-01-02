/**
 * The lamps that wait for the switch, and what they make of volts and amps. It stands in front of the sum, so that
 * 4 V x 2 A = 72 W is no riddle. Only what they change is written here: it grows with every card, like the sum itself.
 */
import { h, show } from '../../engine/dom.ts';
import type { LampId } from '../../rules/lamps.ts';
import type { Meter } from '../../rules/model.ts';
import { lampUrl } from '../lampart.ts';
import { split } from '../numbers.ts';

export class ByLamps {
  readonly el = h('span.tb-bylamps.off');

  /** `before`: what you have on the meter. `after`: what goes to her head. */
  show(lamps: readonly LampId[], before: Meter, after: Meter): void {
    const pictures = lamps.map((id) => h('i', { style: { backgroundImage: `url(${lampUrl(id)})` } }));
    const volts = after.volts === before.volts ? [] : [number(after.volts, 'V')];
    const amps = after.amps === before.amps ? [] : [number(after.amps, 'A')];
    const times = volts.length && amps.length ? ['x'] : [];
    show(this.el, lamps.length > 0);
    this.el.replaceChildren(...pictures, ...volts, ...times, ...amps);
  }

  clear(): void {
    show(this.el, false);
    this.el.replaceChildren();
  }
}

const number = (n: number, sign: 'V' | 'A'): HTMLElement =>
  h(`b.${sign === 'V' ? 'volts' : 'amps'}`, null, split(n, sign).join(' '));
