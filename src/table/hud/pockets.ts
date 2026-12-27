/** Your trick pockets, your dust and your spare fuse. */
import { clear, h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { POCKETS } from '../../rules/shop.ts';
import { trickKind, type TrickId } from '../../rules/tricks.ts';
import { spareFuse } from '../shop/drawings.ts';
import { trickUrl } from '../trickart.ts';

export class Pockets {
  readonly el = h('div.tb-pockets');
  private readonly dust = h('b');
  private readonly purse: HTMLElement;
  private readonly slots = h('div.tb-tricks');
  /** With keys the moth sits on its right shoulder, or she would hide the number of your dust. */
  readonly fuse = h('i.tb-fuse', { html: spareFuse(), 'data-perch': 'right' });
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
    return this.middleOf(this.pocketOf(trick) ?? this.slots);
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
      style: { backgroundImage: `url(${trickUrl(id)})` },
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

  /** This trick does not help now. */
  shake(trick: TrickId): void {
    this.pocketOf(trick)?.animate([{ rotate: '-7deg' }, { rotate: '7deg' }, { rotate: '0deg' }], 200);
  }

  private pocketOf(trick: TrickId): HTMLButtonElement | undefined {
    return this.buttons.find((button) => button.dataset.trick === trick);
  }

  /** This trick is out of the pocket and waits for something to be pointed at. */
  aim(trick: TrickId | null): void {
    for (const button of this.buttons) button.classList.toggle('aimed', button.dataset.trick === trick);
  }
}
