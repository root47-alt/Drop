/** You press something on the counter. If you can have it, you get it. If not, Watt says why. */
import { kissPrice, socketsForGlass } from '../../rules/kisses.ts';
import { lampKind } from '../../rules/lamps.ts';
import { canCarryMore, fusePrice, rerollPrice, socketFor } from '../../rules/shop.ts';
import { stickerKind } from '../../rules/stickers.ts';
import { trickKind } from '../../rules/tricks.ts';
import type { Counter } from './counter.ts';
import type { GoodName } from './goods.ts';
import type { Refusal } from './watt.ts';
import { WhichLamp } from './whichlamp.ts';

export class Wishes {
  constructor(private readonly counter: Counter) {}

  /** A press that was meant for something else, a finger that only wants to look, or your pictures lie over the counter. */
  private isNoWish(thing: HTMLElement): boolean {
    const { album, grace } = this.counter;
    return !!album || !grace.counts() || this.counter.onlyLooks(thing);
  }

  /** A lamp from Watt's cable. */
  lamp(offer: number): void {
    const { counter } = this;
    const { run } = counter;
    const id = run.shop!.lamps[offer];
    if (!id || this.isNoWish(counter.offers.all[offer].el)) return;
    const socket = socketFor(run, id);
    const isPossible = this.canHave(lampKind(id).price, socket === null && 'no socket');
    if (isPossible && socket !== null) counter.perform({ do: 'buy lamp', offer, socket });
  }

  /** One of her two notes for tomorrow. It costs nothing, and you can have the other one back. */
  note(note: number): void {
    const { counter } = this;
    const { notes } = counter.tomorrow;
    if (note === counter.run.shop!.chosenNote || this.isNoWish(notes.all[note])) return;
    counter.perform({ do: 'choose note', note });
  }

  good(name: GoodName): void {
    const { counter } = this;
    if (!this.isNoWish(counter.goods.all[name].el)) this[name]();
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
    if (this.canHave(fusePrice(this.counter.run))) this.counter.perform({ do: 'buy fuse' });
  }

  private kiss(): void {
    const { run } = this.counter;
    if (this.canHave(kissPrice(run), !socketsForGlass(run).length && 'no lamp')) void this.chooseLamp();
  }

  private others(): void {
    if (this.canHave(rerollPrice(this.counter.run))) this.counter.perform({ do: 'reroll' });
  }

  private async choosePicture(): Promise<void> {
    const { counter } = this;
    const picture = await counter.openAlbum().ask();
    if (picture === null) counter.closeAlbum();
    else counter.perform({ do: 'buy sticker', picture });
  }

  private async chooseLamp(): Promise<void> {
    const { counter } = this;
    const which = new WhichLamp(counter);
    const socket = await which.ask();
    if (socket !== null) counter.perform({ do: 'buy kiss', socket }, which.kiss.flying);
    counter.focus(socket === null ? counter.goods.all.kiss.el : counter.mine.sockets[socket]);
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
