/** Your trick pockets, your dust and your spare fuse. */
import { clear, h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { POCKETS } from '../../rules/shop.ts';
import { trickKind, type TrickId } from '../../rules/tricks.ts';
import { cap } from '../../ui/parts.ts';
import { spareFuse } from '../shop/drawings.ts';
import { trickUrl } from '../trickart.ts';
import { middleOf } from './middleof.ts';

/** The spare fuse comes nearer, takes all the light at once, and is black. */
const BURNING_OUT: Keyframe[] = [
  { scale: 1, filter: 'none', easing: 'ease-out' },
  { scale: 1.9, filter: 'brightness(1.1) drop-shadow(0 0 14px #ff8a2b)', offset: 0.3 },
  { scale: 1.9, filter: 'brightness(1.8) drop-shadow(0 0 28px #ffd23d)', offset: 0.42 },
  { scale: 1.9, filter: 'brightness(0.2)', offset: 0.5 },
  { scale: 1.9, filter: 'brightness(0.2)', offset: 0.8, easing: 'ease-in' },
  { scale: 1.6, translate: '0 60px', opacity: 0, filter: 'brightness(0.2)' },
];
const BURNING_OUT_MS = 1100;
/** So long after it began, the fuse is black. */
export const FUSE_IS_BLACK_MS = 0.46 * BURNING_OUT_MS;

export class Pockets {
  readonly el = h('div.tb-pockets');
  private readonly dust = h('b');
  readonly purse: HTMLElement;
  private readonly slots = h('div.tb-tricks');
  /** With keys the moth sits on top of it, or she would hide the number of your dust. */
  readonly fuse = h('i.tb-fuse', { html: spareFuse(), 'data-perch': 'middle' });
  private usable: ReadonlySet<TrickId> = new Set();
  /** You press a trick, look at it, or look away again. */
  onUse: (trick: TrickId) => void = () => {};
  onLook: (trick: TrickId, pocket: HTMLElement) => void = () => {};
  onLeave: () => void = () => {};

  constructor(private readonly g: Game) {
    this.purse = h('div.tb-dust', null, h('i'), this.dust);
    this.el.append(this.purse, this.fuse, cap('trick'), this.slots);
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

  /** Your spare fuse has saved the run. What is left is its empty place. */
  async burnFuse(): Promise<void> {
    this.fuse.animate(BURNING_OUT, { duration: BURNING_OUT_MS / this.g.dir.pace });
    await this.g.wait(BURNING_OUT_MS);
    this.fuse.classList.add('gone');
  }

  /** Where dust lands, on the stage. */
  get dustAt(): [number, number] {
    return middleOf(this.g, this.purse);
  }

  /** Where this trick waits, on the stage. */
  placeOf(trick: TrickId): [number, number] {
    return middleOf(this.g, this.buttonOf(trick) ?? this.slots);
  }

  private trick(id: TrickId): HTMLElement {
    const pocket = h(`button.tb-trick${this.usable.has(id) ? '' : '.idle'}`, {
      'aria-label': this.g.tr(trickKind(id).name),
      'data-trick': id,
      'data-perch': 'none', // it has a frame of its own
      style: { backgroundImage: `url(${trickUrl(id)})` },
      onclick: () => this.onUse(id),
    });
    pocket.addEventListener('pick', () => this.onLook(id, pocket));
    pocket.addEventListener('leave', () => this.onLeave());
    return pocket;
  }

  get buttons(): HTMLButtonElement[] {
    return [...this.slots.querySelectorAll<HTMLButtonElement>('button')];
  }

  /** The pockets with nothing in them. */
  get empty(): HTMLElement[] {
    return [...this.slots.querySelectorAll<HTMLElement>('.empty')];
  }

  /** Only these can be used now. The others can still be looked at. */
  allow(usable: ReadonlySet<TrickId>): void {
    this.usable = usable;
    for (const button of this.buttons) {
      button.classList.toggle('idle', !usable.has(button.dataset.trick as TrickId));
    }
  }

  /** This trick does not help now. */
  shake(trick: TrickId): void {
    this.buttonOf(trick)?.animate([{ rotate: '-7deg' }, { rotate: '7deg' }, { rotate: '0deg' }], 200);
  }

  buttonOf(trick: TrickId): HTMLButtonElement | undefined {
    return this.buttons.find((button) => button.dataset.trick === trick);
  }

  /** This trick is out of the pocket and waits for something to be pointed at. */
  aim(trick: TrickId | null): void {
    for (const button of this.buttons) button.classList.toggle('aimed', button.dataset.trick === trick);
  }
}
