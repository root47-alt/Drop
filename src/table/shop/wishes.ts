/** You press something on the counter. If you can have it, you get it. If not, Watt says why. */
import { lampKind } from '../../rules/lamps.ts';
import { canCarryMore, FUSE_PRICE, rerollPrice } from '../../rules/shop.ts';
import { stickerKind } from '../../rules/stickers.ts';
import { trickKind } from '../../rules/tricks.ts';
import type { Counter } from './counter.ts';
import type { GoodName } from './goods.ts';
import type { Refusal } from './watt.ts';

/** Nobody can see something new and want it in less time. */
export const A_LOOK_MS = 350;

export class Wishes {
  /** The other note, or four new lamps, have only just come under the mouse. */
  private isAllNew = false;

  constructor(private readonly counter: Counter) {}

  /** The second half of a double click would take the note back, or pay for lamps that you have not seen. */
  private async lookFirst(): Promise<void> {
    this.isAllNew = true;
    await this.counter.g.dir.wait(A_LOOK_MS);
    this.isAllNew = false;
  }

  /** A lamp from Watt's cable, for the first free socket. */
  lamp(offer: number): void {
    const { counter } = this;
    const { run } = counter;
    const id = run.shop!.lamps[offer];
    if (!id || counter.onlyLooks(counter.offers.all[offer].el)) return;
    const socket = run.sockets.indexOf(null);
    const { price } = lampKind(id);
    if (this.canHave(price, socket < 0 && 'no socket')) counter.perform({ do: 'buy lamp', offer, socket });
  }

  /** Her other note for tomorrow. It costs nothing, and you can have the first one back. */
  note(note: number): void {
    const { counter } = this;
    const { notes } = counter.tomorrow;
    if (this.isAllNew || counter.onlyLooks(notes.all[note])) return;
    counter.perform({ do: 'choose note', note });
    counter.focus(notes.other!);
    void this.lookFirst();
  }

  good(name: GoodName): void {
    const { counter } = this;
    if (!counter.onlyLooks(counter.goods.all[name].el)) this[name]();
  }

  private trick(): void {
    const { counter } = this;
    const { trick } = counter.run.shop!;
    if (!trick) return;
    const { price } = trickKind(trick);
    if (this.canHave(price, !canCarryMore(counter.run) && 'no pocket')) counter.perform({ do: 'buy trick' });
  }

  private sticker(): void {
    const { sticker } = this.counter.run.shop!;
    if (sticker && this.canHave(stickerKind(sticker).price)) void this.choosePicture();
  }

  private fuse(): void {
    if (this.canHave(FUSE_PRICE)) this.counter.perform({ do: 'buy fuse' });
  }

  private others(): void {
    if (this.isAllNew || !this.canHave(rerollPrice(this.counter.run))) return;
    this.counter.perform({ do: 'reroll' });
    void this.lookFirst();
  }

  private async choosePicture(): Promise<void> {
    const { counter } = this;
    const picture = await counter.openAlbum().ask();
    if (picture === null) counter.closeAlbum();
    else counter.perform({ do: 'buy sticker', picture });
  }

  /** Watt complains about the same thing as the price tag: first about the dust, then about the place for it. */
  private canHave(price: number, noPlace: Refusal | false = false): boolean {
    const problem = this.counter.run.dust < price ? 'no dust' : noPlace;
    if (problem) this.refuse(problem);
    return !problem;
  }

  private refuse(because: Refusal): void {
    this.counter.shakeHead();
    this.counter.watt.refuses(because);
  }
}
