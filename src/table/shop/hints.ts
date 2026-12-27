/** What you look at answers. A lamp for sale shows where it would hang, and which of your lamps would like it. */
import { h } from '../../engine/dom.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import type { Counter } from './counter.ts';
import { LampView } from './lampview.ts';
import { friendsOf } from './matches.ts';

export class Hints {
  readonly el = h('div.sp-hints');
  private lookedAt: HTMLElement | null = null;

  constructor(private readonly counter: Counter) {}

  /** Called all the time with the thing that is chosen just now, or with nothing. */
  look(el: HTMLElement | null): void {
    if (el === this.lookedAt) return;
    this.lookedAt = el;
    this.refresh();
  }

  /** The same thing is still chosen, but something has changed around it. */
  refresh(): void {
    const { offers, mine, pockets } = this.counter;
    const offer = offers.all.find((one) => one.el === this.lookedAt);
    const socket = mine.sockets.indexOf(this.lookedAt!);
    this.el.replaceChildren();
    this.counter.table.hud.chalk.clear();
    mine.read(socket < 0 ? null : socket);
    if (offer?.id) this.showItsPlace(offer.id, offer.hook);
    if (this.lookedAt?.dataset.trick) this.el.append(pockets.read(this.lookedAt));
  }

  /** The ghost of the lamp hangs in the first free socket. Chalk leads from it to its friends. */
  private showItsPlace(id: LampId, [x, y]: readonly [number, number]): void {
    const { run, mine, pictures, table } = this.counter;
    const socket = run.sockets.indexOf(null);
    if (socket < 0 || run.dust < lampKind(id).price) return;
    const ghost = new LampView(pictures, id);
    ghost.hang(...mine.hookOf(socket), mine.size);
    this.el.append(ghost.el);
    const friends = friendsOf(id, run.sockets.map((lamp) => lamp?.id ?? null), socket); // prettier-ignore
    mine.highlight(friends);
    for (const friend of friends) table.hud.chalk.draw([x, y + 40], table.strand.at(friend));
  }
}
