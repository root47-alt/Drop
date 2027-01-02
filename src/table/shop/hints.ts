/** What you look at answers. A lamp for sale shows where it would hang, and which of your lamps would like it. */
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import type { Counter } from './counter.ts';
import type { Place } from './flights.ts';
import { LampView } from './lampview.ts';
import { friendsOf, lampsOf } from './matches.ts';

/** The words above the first socket may not lie on the button for the pause. */
const BESIDE_THE_PAUSE = 330;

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
    const { hand, offers, mine, pockets } = this.counter;
    const offer = offers.all.find((one) => one.el === this.lookedAt);
    const socket = hand.socket ?? mine.sockets.indexOf(this.lookedAt!);
    this.el.replaceChildren();
    this.counter.table.hud.chalk.clear();
    mine.read(socket < 0 ? null : socket);
    if (offer?.id) this.showItsFriends(offer.id, offer.hook);
    if (pockets.things.includes(this.lookedAt!)) this.el.append(pockets.read(this.lookedAt!));
  }

  /** Chalk leads from a lamp for sale to those of yours that it works with. */
  private showItsFriends(id: LampId, [x, y]: Place): void {
    const { run, mine, table } = this.counter;
    const free = run.sockets.indexOf(null);
    const socket = free < 0 ? null : free;
    const friends = friendsOf(id, lampsOf(run), socket);
    mine.highlight(friends);
    for (const friend of friends) table.hud.chalk.draw([x, y + 40], table.strand.at(friend));
    if (socket !== null) this.hangItsGhost(id, socket);
    if (friends.length) this.countItsFriends(friends.length, socket ?? run.sockets.length - 1);
  }

  /** It hangs in the first free socket. */
  private hangItsGhost(id: LampId, socket: number): void {
    const { run, mine, pictures } = this.counter;
    const [x, y] = mine.hookOf(socket);
    const ghost = new LampView(pictures, id);
    ghost.el.classList.toggle('too-dear', run.dust < lampKind(id).price);
    ghost.hang(x, y, mine.size);
    this.el.append(ghost.el);
  }

  /** What the chalk means, in words: chalk fades. They stand above this socket. */
  private countItsFriends(count: number, socket: number): void {
    const { g, mine } = this.counter;
    const [x, y] = mine.hookOf(socket);
    const place = { left: `max(${BESIDE_THE_PAUSE}px, ${x}px)`, top: `${y}px` };
    this.el.append(h('b.sp-works-with', { style: place }, g.tr(SHOP.worksWith, { n: count })));
  }
}
