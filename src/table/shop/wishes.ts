/** You press something on the counter. If you can have it, you get it. If not, Watt says why. */
import { NO_CREDIT_LINES, POCKETS_FULL_LINE, STRING_FULL_LINE } from '../../content/watt.ts';
import type { T } from '../../engine/i18n.ts';
import { lampKind } from '../../rules/lamps.ts';
import { canCarryMore, FUSE_PRICE, rerollPrice } from '../../rules/shop.ts';
import { stickerKind } from '../../rules/stickers.ts';
import { trickKind } from '../../rules/tricks.ts';
import type { Counter } from './counter.ts';
import type { GoodName } from './goods.ts';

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
    const socket = run.sockets.indexOf(null);
    if (!id || counter.onlyLooks(counter.offers.all[offer].el)) return;
    if (socket < 0) this.refuse(STRING_FULL_LINE);
    else if (this.canPay(lampKind(id).price)) counter.perform({ do: 'buy lamp', offer, socket });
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
    if (!canCarryMore(counter.run)) this.refuse(POCKETS_FULL_LINE);
    else if (this.canPay(trickKind(trick).price)) counter.perform({ do: 'buy trick' });
  }

  private sticker(): void {
    const { sticker } = this.counter.run.shop!;
    if (sticker && this.canPay(stickerKind(sticker).price)) void this.choosePicture();
  }

  private fuse(): void {
    if (this.canPay(FUSE_PRICE)) this.counter.perform({ do: 'buy fuse' });
  }

  private others(): void {
    if (this.isAllNew || !this.canPay(rerollPrice(this.counter.run))) return;
    this.counter.perform({ do: 'reroll' });
    void this.lookFirst();
  }

  private async choosePicture(): Promise<void> {
    const { counter } = this;
    const picture = await counter.openAlbum().ask();
    if (picture === null) counter.closeAlbum();
    else counter.perform({ do: 'buy sticker', picture });
  }

  private canPay(price: number): boolean {
    const isEnough = this.counter.run.dust >= price;
    if (!isEnough) this.refuse(this.counter.oneOf('credit', NO_CREDIT_LINES));
    return isEnough;
  }

  private refuse(line: T): void {
    this.counter.shakeHead();
    this.counter.say(line);
  }
}
