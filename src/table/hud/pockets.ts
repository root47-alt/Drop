/** Your trick pockets, your dust and your spare fuse. */
import { iconUrl, type Icon } from '../../art/icons.ts';
import { clear, h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { POCKETS } from '../../rules/shop.ts';
import { trickKind, type TrickId } from '../../rules/tricks.ts';

/** Until its painting is there, a trick borrows an icon of the old game. */
const ICONS: Record<TrickId, Icon> = {
  flashlight: 'flashlight',
  photo: 'photo',
  sugar: 'sugar',
  letter: 'letter',
  gloves: 'lifted',
  magnifier: 'question',
  plugs: 'plug',
  lipstick: 'lips',
  cord: 'bow',
  box: 'shop',
  coffee: 'heart',
  alarm: 'moon',
};

export class Pockets {
  readonly el = h('div.tb-pockets');
  private readonly dust = h('b');
  private readonly purse: HTMLElement;
  private readonly slots = h('div.tb-tricks');
  private readonly fuse = h('i.tb-fuse');
  onTrick: (trick: TrickId) => void = () => {};

  constructor(private readonly g: Game) {
    this.purse = h(
      'div.tb-dust',
      null,
      h('i', { style: { backgroundImage: iconUrl('dust', 96, '#ffc861') } }),
      this.dust,
    );
    this.el.append(this.purse, this.fuse, this.slots);
  }

  show(run: Run): void {
    this.dust.textContent = String(run.dust);
    this.fuse.classList.toggle('gone', run.fuses === 0);
    clear(this.slots);
    for (let pocket = 0; pocket < POCKETS; pocket++) {
      const trick = run.tricks[pocket];
      this.slots.append(trick ? this.trick(trick) : h('span.tb-trick.empty'));
    }
  }

  private trick(id: TrickId): HTMLElement {
    const { name, text } = trickKind(id);
    return h('button.tb-trick', {
      title: `${this.g.tr(name)}: ${this.g.tr(text)}`,
      'data-trick': id,
      style: { backgroundImage: iconUrl(ICONS[id], 160) },
      onclick: () => this.onTrick(id),
    });
  }

  /** Only these can be used now. */
  allow(usable: ReadonlySet<TrickId>): void {
    for (const button of this.slots.querySelectorAll<HTMLButtonElement>('button')) {
      button.disabled = !usable.has(button.dataset.trick as TrickId);
    }
  }
}
