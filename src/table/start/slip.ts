/** The paper in front of her: what hangs on the chosen string, and what the chosen tariff adds. */
import { START } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { DEEDS } from '../../rules/deeds.ts';
import { stringKind, type StringId } from '../../rules/strings.ts';
import { TARIFFS } from '../../rules/tariffs.ts';
import { note } from '../../ui/parts.ts';
import './slip.css';

const SHEET = { seed: 23, torn: 'b', holes: 'l', drop: 10, line: 5 } as const;

export class Slip {
  readonly el = h('div.ss');
  private readonly page = h('div.ss-page');

  constructor(private readonly g: Game) {
    this.el.append(this.page);
    requestAnimationFrame(() => note(this.el, SHEET));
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
      this.tariffText(tariff),
    );
  }

  /** Nobody has it yet. Instead of the tariff stands the deed that opens it. */
  showLocked(start: StringId): void {
    const { g } = this;
    const { name, text, deed } = stringKind(start);
    this.write(
      h('h2', null, g.tr(name)),
      h('p', null, g.tr(text)),
      h('hr'),
      h('h3', null, g.tr(START.stringLocked)),
      h('p.ss-deed', null, g.tr(DEEDS[deed!].text)),
    );
  }

  /** Somebody tried a tariff that is not open yet. */
  showLockedTariff(tariff: number): void {
    const { g } = this;
    const last = this.page.lastElementChild!;
    last.replaceWith(h('p.ss-locked', null, g.tr(START.tariffLocked, { n: tariff - 1 })));
    this.nod();
  }

  private tariffText = (tariff: number): HTMLElement => h('p', null, this.g.tr(TARIFFS[tariff - 1]));

  private write(...lines: HTMLElement[]): void {
    this.page.replaceChildren(...lines);
    this.nod();
  }

  /** A paper that was just touched. */
  private nod(): void {
    this.el.animate([{ transform: 'translateY(7px) rotate(-0.7deg)' }, { transform: 'none' }], {
      duration: 180,
      easing: 'cubic-bezier(.2,1.6,.4,1)',
    });
  }
}
