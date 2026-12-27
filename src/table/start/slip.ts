/** The paper of the start page: what hangs on the chosen string, and what the chosen tariff adds. */
import { START } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { DEEDS } from '../../rules/deeds.ts';
import { stringKind, type StringId } from '../../rules/strings.ts';
import { TARIFFS } from '../../rules/tariffs.ts';
import { PaperSlip } from '../frame/paperslip.ts';

export class Slip extends PaperSlip {
  constructor(private readonly g: Game) {
    super();
  }

  show(start: StringId, tariff: number): void {
    const { g } = this;
    const { name, text } = stringKind(start);
    const heading = h('h3', null, g.tr(START.tariff, { n: tariff }));
    if (tariff > 1) heading.append(h('small', null, g.tr(START.andBefore)));
    this.write(
      h('h2', null, g.tr(name)),
      h('p', null, g.tr(text)),
      h('hr'),
      heading,
      h('p', null, g.tr(TARIFFS[tariff - 1])),
    );
  }

  /** It is not here yet. Instead of the tariff stands the deed that opens it. */
  showLocked(start: StringId): void {
    const { g } = this;
    const { name, text, deed } = stringKind(start);
    const isDone = g.data.profile.deeds.includes(deed!);
    this.write(
      h('h2', null, g.tr(name)),
      h('p', null, g.tr(text)),
      h('hr'),
      h('h3', null, g.tr(isDone ? START.onItsWay : START.stringLocked)),
      h('p.fr-red', null, g.tr(isDone ? START.comesSoon : DEEDS[deed!].text)),
    );
  }

  /** Somebody tried a tariff that is not open yet. */
  showLockedTariff(tariff: number): void {
    const text = this.g.tr(START.tariffLocked, { n: tariff - 1 });
    this.page.lastElementChild!.replaceWith(h('p.fr-red', null, text));
    this.nod();
  }
}
