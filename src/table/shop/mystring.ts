/**
 * Your string at Watt's counter. You can read every lamp, take it in your hand, hang it somewhere else or drop it into his drawer.
 * The lamps are painted by strand.ts. Here are only the places to press, and the one lamp that is off its socket.
 */
import { COUNTER } from '../../content/counter.ts';
import { h } from '../../engine/dom.ts';
import { apply, type RGB } from '../../engine/gfx.ts';
import type { Pt } from '../../engine/stage.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import type { Lamp, Order } from '../../rules/model.ts';
import { sellingPrice } from '../../rules/shop.ts';
import { uri } from '../../ui/scrawl.ts';
import { SOCKET_PLACES } from '../cable.ts';
import type { CardTable } from '../cardtable.ts';
import type { Flying, Place } from './flights.ts';
import { friendsOf, lampsOf } from './matches.ts';
import { HAS_MOVED, paperAbout } from './mylamp.ts';
import { firstNumber } from './paper.ts';
import { tagPaper } from './pricetag.ts';
import { onScrap } from './scrap.ts';
import './mystring.css';

/** The string is drawn a little nearer than the room. */
const NEAR = 1.06;
/** They fly when a new lamp has contact, and rain down as those of a welder do. */
const SPARKS = 26;
const LIKE_A_WELDER = { v: 560, g: 620, s: 0.11, life: 0.7 };
/** From one lamp that greets to the next. */
const GREETING_MS = 95;

export class MyString {
  readonly el = h('div.sp-mine');
  /** One button for every socket, over the painted lamp. */
  readonly sockets: readonly HTMLElement[];
  private paper: HTMLElement | null = null;
  /** Hangs below Watt's sign as long as every socket has its lamp. */
  private readonly makeRoom: HTMLElement;
  /** Lamps in somebody's hand, or still flying. Their sockets look empty. */
  private readonly inTheAir = new Set<Lamp>();
  /** A kiss under glass is still on its way to this lamp. */
  private waiting: Lamp | null = null;
  /** The sockets that you can choose from just now. All the other lamps are out until then. */
  private choice: readonly number[] | null = null;

  constructor(
    private readonly table: CardTable,
    press: (socket: number) => void,
  ) {
    this.sockets = table.run.sockets.map((_, socket) => {
      const [x, y] = this.hookOf(socket);
      const style = { left: `${x}px`, top: `${y}px` };
      return h('button.sp-socket', { style, onclick: () => press(socket), 'data-perch': 'middle' });
    });
    this.makeRoom = h('b.sp-make-room', null, table.g.tr(COUNTER.makeRoom));
    onScrap(this.makeRoom, 27);
    this.el.append(...this.sockets, this.makeRoom);
  }

  /** Where the lamp of this socket is hooked in, on the stage. */
  hookOf(socket: number): Place {
    return apply(this.view, ...SOCKET_PLACES[socket]);
  }

  /** How large the lamps on the string are, compared with their paintings. */
  get size(): number {
    return this.view[0];
  }

  /** Where this lamp belongs. Its socket may move along while it is still flying. */
  homeOf(lamp: Lamp): Flying {
    const socket = Math.max(0, this.table.run.sockets.indexOf(lamp));
    return { place: this.hookOf(socket), size: this.size };
  }

  private get view() {
    return this.table.g.world.view(NEAR);
  }

  /** The socket that is nearest to this place. */
  nearest({ x }: Pt): number {
    const distances = this.sockets.map((_, socket) => Math.abs(this.hookOf(socket)[0] - x));
    return distances.indexOf(Math.min(...distances));
  }

  /** Brings the picture up to date with the run. Her kisses of last night are wiped off, all but those under glass. On a full string every lamp shows what Watt would give for it. */
  show(): void {
    const { run, strand, g } = this.table;
    strand.show(run);
    strand.hangings.forEach((hanging, socket) => {
      const lamp = run.sockets[socket];
      hanging.kissed = !!lamp?.underGlass && lamp !== this.waiting;
      hanging.lit &&= this.choice?.includes(socket) ?? true;
    });
    const isFull = !run.sockets.includes(null) && !this.choice; // while you choose, nobody sells anything
    this.el.classList.toggle('full', isFull);
    run.sockets.forEach((lamp, socket) => {
      const button = this.sockets[socket];
      const isAway = !!lamp && this.inTheAir.has(lamp);
      if (isAway) strand.hangings[socket].lamp = null;
      button.setAttribute('aria-label', lamp ? g.tr(lampKind(lamp.id).name) : '');
      button.toggleAttribute('inert', !lamp);
      button.replaceChildren(...(lamp && isFull && !isAway ? [worthTag(sellingPrice(lamp.id))] : []));
    });
  }

  /** Only the lamps in these sockets shine, until you have chosen one of them. */
  offer(sockets: readonly number[] | null): void {
    this.choice = sockets;
    this.show();
  }

  /** A kiss under glass flies to this lamp and stays there. */
  async getKiss(socket: number, flight: () => Promise<void>): Promise<void> {
    const { run, strand, sounds } = this.table;
    this.waiting = run.sockets[socket];
    this.show();
    await flight();
    this.waiting = null;
    this.show();
    strand.flare(socket);
    sounds.greet(socket);
    this.rise(socket, h('b.times', null, 'x2'));
  }

  /** This lamp is off its socket until `land` brings it back. */
  lift(lamp: Lamp): void {
    this.inTheAir.add(lamp);
    this.show();
  }

  isInTheAir(lamp: Lamp): boolean {
    return this.inTheAir.has(lamp);
  }

  /** The lamp sits in its socket, lights up, and its neighbours swing. A new one throws sparks in its colour. */
  land(lamp: Lamp, colourOfSparks?: RGB): void {
    const { g, run, strand, sounds } = this.table;
    this.inTheAir.delete(lamp);
    this.show();
    const socket = run.sockets.indexOf(lamp);
    if (socket < 0) return;
    strand.hangings[socket].aside.snap(0);
    strand.flare(socket);
    sounds.lightUp(colourOfSparks && lamp.id);
    strand.hangings[socket - 1]?.swing.kick(-0.8);
    strand.hangings[socket + 1]?.swing.kick(0.8);
    if (!colourOfSparks) return;
    g.world.burst('dot', ...strand.at(socket), SPARKS, colourOfSparks, LIKE_A_WELDER);
    void this.greet(lamp.id, socket).then(() => this.answer(lamp));
  }

  /** It says once what it does: its number rises from the glass. */
  private answer(lamp: Lamp): void {
    const { g, run, strand } = this.table;
    const socket = run.sockets.indexOf(lamp);
    const number = firstNumber(g.tr(lampKind(lamp.id).text));
    if (socket < 0 || !number) return;
    strand.flare(socket);
    this.rise(socket, number);
  }

  private rise(socket: number, number: HTMLElement): void {
    const [x, y] = this.table.strand.at(socket);
    const answer = h('span.sp-answer', { style: { left: `${x}px`, top: `${y}px` } }, number);
    this.el.append(answer);
    answer.addEventListener('animationend', () => answer.remove());
  }

  /** The lamps that like the new one greet it, from left to right, as they will work at the table. The better it fits, the longer the melody. */
  private async greet(id: LampId, socket: number): Promise<void> {
    const { g, run, strand, sounds } = this.table;
    const friends = friendsOf(id, lampsOf(run), socket);
    if (!friends.length) return;
    for (const one of [...friends, socket].sort((a, b) => a - b)) {
      await g.dir.wait(GREETING_MS);
      const isStillThere = !!strand.hangings[one].lamp;
      if (!isStillThere) continue;
      strand.flare(one);
      sounds.greet(one);
    }
  }

  /** Some lamps hang in other sockets now. They glide there and keep their light. */
  glide(order: Order): void {
    const { hangings } = this.table.strand;
    const before = hangings.map(({ glow, swing, aside }) => ({
      glow: glow.x,
      swing: swing.x,
      aside: aside.x,
    }));
    order.forEach((from, to) => {
      if (from === null || from === to) return;
      const { glow, swing, aside } = hangings[to];
      const way = SOCKET_PLACES[to][0] - SOCKET_PLACES[from][0];
      glow.x = before[from].glow;
      swing.x = before[from].swing;
      aside.x = before[from].aside - way;
      swing.kick(Math.sign(way) * -0.9);
    });
    this.show();
    this.table.g.first(HAS_MOVED);
  }

  /** The paper about this lamp, and a brighter light for the ones that it works with. */
  read(socket: number | null): void {
    const { run } = this.table;
    const lamp = socket === null ? null : run.sockets[socket];
    this.paper?.remove();
    this.paper = null;
    if (socket === null || !lamp) return this.highlight([]);
    this.highlight([socket, ...friendsOf(lamp.id, lampsOf(run), socket)]);
    this.paper = paperAbout(this.table, socket, this.inTheAir.has(lamp));
    this.el.append(this.paper);
  }

  /** Lamps that would like the one you are looking at. */
  highlight(sockets: readonly number[]): void {
    this.table.strand.hangings.forEach((hanging, i) => (hanging.hot = sockets.includes(i) ? 1 : 0));
  }
}

/** What Watt would give for a lamp, on a small tag at its neck. */
function worthTag(price: number): HTMLElement {
  const [wide, high] = [72, 40];
  const style = {
    width: `${wide}px`,
    height: `${high}px`,
    backgroundImage: uri(wide, high, tagPaper(wide, high, price)),
  };
  return h('span.sp-worth', { style }, String(price), h('i.sp-jar'));
}
