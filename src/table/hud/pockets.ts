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

export const trickUrl = (id: TrickId): string => iconUrl(ICONS[id], 160).slice(4, -1).replace(/"/g, '');

export class Pockets {
  readonly el = h('div.tb-pockets');
  private readonly dust = h('b');
  private readonly purse: HTMLElement;
  private readonly slots = h('div.tb-tricks');
  private readonly fuse = h('i.tb-fuse');
  /** You press a trick, or only look at it. */
  onUse: (trick: TrickId) => void = () => {};
  onLook: (trick: TrickId, pocket: HTMLElement) => void = () => {};

  constructor(private readonly g: Game) {
    this.purse = h('div.tb-dust', null, h('i'), this.dust);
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

  /** A little more dust, before the whole purse is counted again. */
  addDust(n: number): void {
    this.dust.textContent = String(Number(this.dust.textContent) + n);
    this.purse.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 200 });
  }

  /** Where dust lands, on the stage. */
  get dustAt(): [number, number] {
    return this.middleOf(this.purse);
  }

  /** Where this trick waits, on the stage. */
  placeOf(trick: TrickId): [number, number] {
    const pocket = this.buttons.find((button) => button.dataset.trick === trick);
    return this.middleOf(pocket ?? this.slots);
  }

  private middleOf(el: HTMLElement): [number, number] {
    const box = el.getBoundingClientRect();
    const { x, y } = this.g.stage.map(box.left + box.width / 2, box.top + box.height / 2);
    return [x, y];
  }

  private trick(id: TrickId): HTMLElement {
    const pocket = h('button.tb-trick', {
      'aria-label': this.g.tr(trickKind(id).name),
      'data-trick': id,
      style: { backgroundImage: iconUrl(ICONS[id], 160) },
      onclick: () => this.onUse(id),
    });
    pocket.addEventListener('pick', () => this.onLook(id, pocket));
    return pocket;
  }

  get buttons(): HTMLButtonElement[] {
    return [...this.slots.querySelectorAll<HTMLButtonElement>('button')];
  }

  /** Only these can be used now. The others can still be looked at. */
  allow(usable: ReadonlySet<TrickId>): void {
    for (const button of this.buttons) {
      button.classList.toggle('idle', !usable.has(button.dataset.trick as TrickId));
    }
  }

  /** This trick is out of the pocket and waits for something to be pointed at. */
  aim(trick: TrickId | null): void {
    for (const button of this.buttons) button.classList.toggle('aimed', button.dataset.trick === trick);
  }
}
