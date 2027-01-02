/**
 * Your hand. It takes a lamp off the string, carries it along, and lets go: over a socket, or over Watt's drawer.
 * The lamps that are in its way move on by one and make room. You see it before you let go.
 * Mouse and finger can drag, or press once to take and once to let go. Keys and pads take with OK, move, and let go with OK.
 */
import { clamp, Spring } from '../../engine/ease.ts';
import type { Key } from '../../engine/input.ts';
import type { Pt } from '../../engine/stage.ts';
import type { Lamp } from '../../rules/model.ts';
import { sellingPrice } from '../../rules/shop.ts';
import { orderWith } from '../../rules/sockets.ts';
import type { Counter } from './counter.ts';
import { LampView } from './lampview.ts';
import { DRAWER } from './till.ts';

/** A press becomes a drag after this many pixels. */
const DRAG = 9;
/** Above this height a lamp in your hand looks for a socket. */
const STRING_ENDS = 340;
/** With keys a lamp in your hand hangs this far below its socket, or above the drawer. */
const LIFTED = 40;
/** There it hangs a little to the left, so that you can read what Watt pays. */
const BESIDE_RECEIPT = 62;

interface Held {
  lamp: Lamp;
  view: LampView;
  /** Where it hung before, and the whole string as it was then. */
  home: number;
  before: readonly (Lamp | null)[];
  /** From the pointer to the hook. */
  grip: Pt;
  isOverTill: boolean;
}

export class Hand {
  private held: Held | null = null;
  /** You have pressed a lamp and may be about to drag it. */
  private pressed: { socket: number; at: Pt } | null = null;
  /** The browser reports a click after a drag. That one means nothing. */
  private hasDragged = false;
  private readonly x = new Spring(0, 0, 620, 0.85);
  private readonly y = new Spring(0, 0, 620, 0.85);
  private readonly swing = new Spring(0, 0, 70, 0.22);
  readonly stopListening: () => void;

  constructor(private readonly counter: Counter) {
    const { g, mine } = counter;
    this.stopListening = g.listen({
      move: (p) => this.move(p),
      down: (p) => this.pressAgain(p),
      up: () => this.release(),
    });
    mine.sockets.forEach((button, socket) => {
      button.addEventListener('pointerdown', (e) => {
        if (counter.whichLamp) return; // you only point at it
        this.pressed = { socket, at: g.stage.map(e.clientX, e.clientY) };
        this.hasDragged = false;
        // It does not see what is pressed on a button, and would not tell us about the end of the drag.
        g.input.down = true;
      });
    });
  }

  get isFull(): boolean {
    return !!this.held;
  }

  /** Where the lamp in your hand would hang if you let go. */
  get socket(): number | null {
    return this.held && this.counter.run.sockets.indexOf(this.held.lamp);
  }

  /** A click on a lamp, or OK with keys. */
  press(socket: number): void {
    if (!this.hasDragged) this.take(socket);
  }

  /** Unscrews a lamp. The till opens, because it could be sold. */
  private take(socket: number): void {
    const { g, mine, till, run, table, flights } = this.counter;
    const lamp = run.sockets[socket];
    if (this.held || !lamp || mine.isInTheAir(lamp)) return;
    const [x, y] = mine.hookOf(socket);
    const { p } = g.input;
    const view = new LampView(this.counter.pictures, lamp.id);
    const grip = { x: x - p.x, y: y - p.y };
    this.held = { lamp, view, home: socket, before: [...run.sockets], grip, isOverTill: false };
    this.x.snap(x);
    this.y.snap(y);
    this.y.to = y + LIFTED;
    this.swing.kick(2);
    mine.lift(lamp);
    mine.read(socket); // whoever sells a lamp wants to know what it does
    flights.el.append(view.el);
    till.open();
    till.offer(sellingPrice(lamp.id));
    table.sounds.takeLamp();
    this.counter.busy(true);
  }

  // ------------------------------------------------------------------ mouse and finger

  private move(p: Pt): void {
    const { pressed } = this;
    if (pressed && !this.held && Math.hypot(p.x - pressed.at.x, p.y - pressed.at.y) > DRAG) {
      this.take(pressed.socket);
    }
    if (this.held) this.carryTo(p);
  }

  private carryTo(p: Pt): void {
    const { mine, till } = this.counter;
    const held = this.held!;
    this.x.to = p.x + held.grip.x;
    this.y.to = p.y + held.grip.y;
    held.isOverTill = till.isUnder(p);
    till.warm(held.isOverTill);
    if (p.y < STRING_ENDS) this.moveTo(mine.nearest(p));
  }

  /** The end of a drag. */
  private release(): void {
    this.hasDragged = !!this.pressed && !!this.held;
    this.pressed = null;
    if (this.hasDragged) this.letGo();
  }

  /** You had only clicked on the lamp, so it still hangs on the mouse. Now it goes where you press. */
  private pressAgain(p: Pt): boolean {
    if (!this.held) return false;
    this.carryTo(p);
    this.letGo();
    return true;
  }

  // ------------------------------------------------------------------ keys and pad

  /** Keeps every key for itself as long as it holds something. */
  key(key: Key): boolean {
    const { held } = this;
    this.hasDragged = false;
    if (!held) return false;
    const socket = this.counter.run.sockets.indexOf(held.lamp);
    if (key === 'left' || key === 'right') this.step(socket + (key === 'left' ? -1 : 1));
    else if (key === 'down' || key === 'up') this.overTill(key === 'down');
    else if (key === 'ok') this.letGo();
    else if (key === 'back' || key === 'menu') this.giveBack();
    else return false;
    return true;
  }

  private step(socket: number): void {
    const { mine, g } = this.counter;
    if (this.held!.isOverTill) return this.overTill(false);
    if (!mine.sockets[socket]) return void g.snd.sfx('ui_move', { vol: 0.25, rate: 0.6 });
    this.moveTo(socket);
    this.hangBelow(socket);
  }

  private overTill(isOver: boolean): void {
    const { till, run } = this.counter;
    const held = this.held!;
    held.isOverTill = isOver;
    till.warm(isOver);
    if (!isOver) return this.hangBelow(run.sockets.indexOf(held.lamp));
    this.x.to = DRAWER[0] - BESIDE_RECEIPT;
    this.y.to = DRAWER[1] - held.view.drop - 60;
  }

  private hangBelow(socket: number): void {
    const [x, y] = this.counter.mine.hookOf(socket);
    this.x.to = x;
    this.y.to = y + LIFTED;
  }

  private giveBack(): void {
    this.held!.isOverTill = false;
    this.moveTo(this.held!.home);
    this.letGo();
  }

  // ------------------------------------------------------------------ both

  /** Whoever hangs there makes room. Everybody who did so for another socket before goes back home. */
  private moveTo(target: number): void {
    const { counter } = this;
    const { lamp, home, before } = this.held!;
    const { sockets } = counter.run;
    if (sockets.indexOf(lamp) === target) return;
    const order = orderWith(before, home, target).map((was) =>
      was === null ? null : sockets.indexOf(before[was]),
    );
    counter.perform({ do: 'arrange', order });
    counter.focus(counter.mine.sockets[target]);
  }

  private letGo(): void {
    const { mine, till, run, flights } = this.counter;
    const { lamp, view, isOverTill } = this.held!;
    const from = { place: [this.x.x, this.y.x] as const, size: mine.size };
    const socket = run.sockets.indexOf(lamp);
    this.held = null;
    till.shut();
    this.counter.busy(false);
    if (isOverTill) {
      view.el.remove();
      this.counter.perform({ do: 'sell', socket }, from);
      return;
    }
    void flights.toSocket(view, from, () => mine.homeOf(lamp)).then(() => mine.land(lamp));
  }

  update(dt: number): void {
    if (!this.held) return;
    const before = this.x.x;
    const [x, y] = [this.x.step(dt), this.y.step(dt)];
    const speed = (x - before) / Math.max(dt, 0.001);
    this.swing.to = clamp(speed * -0.0005, -0.6, 0.6);
    this.held.view.hang(x, y, this.counter.mine.size * 1.12, this.swing.step(dt));
  }
}
