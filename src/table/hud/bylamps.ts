/** "x9" or "+4 A", and the lamps that do it. It stands in front of the sum, so that 4 V x 2 A = 72 W is no riddle. */
import { h, show } from '../../engine/dom.ts';
import type { LampId } from '../../rules/lamps.ts';
import { lampUrl } from '../lampart.ts';
import { amount } from '../numbers.ts';
import type { Gain } from '../truesum.ts';

export class ByLamps {
  readonly el = h('span.tb-bylamps.off');

  show(lamps: readonly LampId[], gain: Gain | null): void {
    const sign = gain ? [h(`b.${gain.more}`, null, signOf(gain))] : [];
    const pictures = lamps.map((id) => h('i', { style: { backgroundImage: `url(${lampUrl(id)})` } }));
    show(this.el, lamps.length > 0);
    this.el.replaceChildren(...sign, ...pictures);
  }

  clear(): void {
    this.show([], null);
  }
}

/** The same words as on the papers of the lamps. */
function signOf({ more, by }: Gain): string {
  if (more === 'times') return `x${amount(by)}`;
  return `+${amount(by)} ${more === 'volts' ? 'V' : 'A'}`;
}
