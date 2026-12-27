/**
 * Your string at Watt's counter. You can read every lamp, take it in your hand, hang it somewhere else or drop it into his drawer.
 * The lamps are painted by strand.ts. Here are only the places to press, and the one lamp that is off its socket.
 */
import { SHOP } from '../../content/shop.ts';
import { TABLE } from '../../content/table.ts';
import { h } from '../../engine/dom.ts';
import { apply, type RGB } from '../../engine/gfx.ts';
import type { Pt } from '../../engine/stage.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import type { Lamp } from '../../rules/model.ts';
import { sellingPrice } from '../../rules/shop.ts';
import type { CardTable } from '../cardtable.ts';
import { SOCKET_PLACES } from '../strand.ts';
import type { Flying, Place } from './flights.ts';
import { friendsOf, lampsOf } from './matches.ts';
import { closeUp, lampWords } from './paper.ts';
import './mystring.css';

/** The string is drawn a little nearer than the room. */
const NEAR = 1.06;
/** They fly when a new lamp has contact, and rain down as those of a welder do. */
const SPARKS = 26;
const LIKE_A_WELDER = { v: 560, g: 620, s: 0.11, life: 0.7 };
/** From one lamp that greets to the next. */
const GREETING_MS = 95;
/** Where the paper about a lamp hangs. */
const BELOW_STRING = 262;
/** You have moved a lamp once, so you know that it can be done. */
const HAS_MOVED = 'shop.moved';

export class MyString {
  readonly el = h('div.sp-mine');
  /** One button for every socket, over the painted lamp. */
  readonly sockets: readonly HTMLElement[];
  private paper: HTMLElement | null = null;
  /** Lamps in somebody's hand, or still flying. Their sockets look empty. */
  private readonly inTheAir = new Set<Lamp>();

  constructor(
    private readonly table: CardTable,
    press: (socket: number) => void,
  ) {
    this.sockets = table.run.sockets.map((_, socket) => {
      const [x, y] = this.hookOf(socket);
      const style = { left: `${x}px`, top: `${y}px` };
      return h('button.sp-socket', { style, onclick: () => press(socket) }, h('span.sp-worth'));
    });
    this.el.append(...this.sockets);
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

  /** Brings the picture up to date with the run. Her kisses of last night are wiped off. */
  show(): void {
    const { run, strand, g } = this.table;
    strand.show(run);
    for (const hanging of strand.hangings) hanging.kissed = false;
    const isFull = !run.sockets.includes(null);
    run.sockets.forEach((lamp, socket) => {
      const button = this.sockets[socket];
      const isAway = !!lamp && this.inTheAir.has(lamp);
      if (isAway) strand.hangings[socket].lamp = null;
      button.setAttribute('aria-label', lamp ? g.tr(lampKind(lamp.id).name) : '');
      button.toggleAttribute('inert', !lamp);
      const worth = lamp && isFull && !isAway ? [`+${sellingPrice(lamp.id)}`, h('i.sp-jar')] : [];
      button.firstElementChild!.replaceChildren(...worth);
    });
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
    void this.greet(lamp.id, socket);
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

  /** Two lamps have changed places. They glide there and keep their light. */
  glide(one: number, other: number): void {
    const { hangings } = this.table.strand;
    const [a, b] = [hangings[one], hangings[other]];
    const way = SOCKET_PLACES[other][0] - SOCKET_PLACES[one][0];
    [a.glow.x, b.glow.x] = [b.glow.x, a.glow.x];
    [a.swing.x, b.swing.x] = [b.swing.x, a.swing.x];
    [a.aside.x, b.aside.x] = [b.aside.x + way, a.aside.x - way];
    a.swing.kick(Math.sign(way) * 0.9);
    b.swing.kick(Math.sign(way) * -0.9);
    this.show();
    this.table.sounds.makeRoom(other);
    this.table.g.first(HAS_MOVED);
  }

  /** The paper below a lamp says what it does, and what Watt would give for it. */
  read(socket: number | null): void {
    const { run, strand, g } = this.table;
    const lamp = socket === null ? null : run.sockets[socket];
    this.paper?.remove();
    this.paper = null;
    strand.hangings.forEach((hanging, i) => (hanging.hot = lamp && i === socket ? 1 : 0));
    if (socket === null || !lamp) return;
    this.paper = closeUp(
      [this.hookOf(socket)[0], BELOW_STRING],
      [
        ...lampWords(g, lamp.id),
        lamp.grown > 0 && h('p.sp-grown', null, g.tr(TABLE.grown, { n: lamp.grown })),
        !g.data.taught.includes(HAS_MOVED) && h('p.sp-order', null, g.tr(SHOP.order)),
        h('b.sp-sell', null, `${g.tr(SHOP.wattPays)} ${sellingPrice(lamp.id)}`, h('i.sp-jar')),
      ],
    );
    this.el.append(this.paper);
  }

  /** Lamps that would like the one you are looking at. */
  highlight(sockets: readonly number[]): void {
    this.table.strand.hangings.forEach((hanging, i) => (hanging.hot = sockets.includes(i) ? 1 : 0));
  }
}
