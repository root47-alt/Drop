/** The long bill on its way up through the picture. */
import type { BillLine } from '../../content/credits.ts';
import type { Game } from '../../game.ts';
import { hangBill, kissOfPayment, type Bill } from './bill.ts';

/** It begins below the picture. */
const START = 1130;
/** A long one stops when its end is this far above the lower edge, a short one a little below the upper edge. */
const ROOM_BELOW = 210;
const HIGHEST_END = 120;
const PICTURE_HIGH = 1080;
/** As soon as a line has come up this far, somebody can have read it. */
const IN_SIGHT = 730;

/** With a finger on it the paper runs this many times faster. */
const HELD = 8;
/** Pixels per second that a key adds, and how quickly they wear off. */
const PUSH = 2400;
const BRAKE = 4200;
/** For somebody who holds the key that skips. */
const FAST = 24;

export class RunningPaper {
  isHeld = false;
  private bill: Bill;
  private y = START;
  private end: number;
  private speed = 0;
  private push = 0;
  private isPaid = false;
  private readonly seen = new Set<string>();

  constructor(
    private readonly g: Game,
    private readonly host: HTMLElement,
    private readonly lines: readonly BillLine[],
    /** So long it needs if nobody pushes it. */
    private readonly seconds: number,
  ) {
    this.bill = hangBill(g, host, lines);
    this.end = this.findEnd();
  }

  get isThrough(): boolean {
    return this.y <= this.end;
  }

  pushOn(): void {
    this.push = PUSH;
  }

  /** Lets it run on. Returns the ids of the lines that have come into sight just now. */
  run(dt: number): string[] {
    const usual = ((START - this.end) / this.seconds) * (this.isHeld ? HELD : 1) * this.hurry;
    this.push = Math.max(0, this.push - dt * BRAKE);
    this.speed += (usual + this.push - this.speed) * Math.min(1, dt * 7);
    this.y = Math.max(this.end, this.y - this.speed * dt);
    this.move();
    const fresh = this.bill.rows.filter(({ id, y }) => !this.seen.has(id) && this.y + y < IN_SIGHT);
    for (const { id } of fresh) this.seen.add(id);
    return fresh.map(({ id }) => id);
  }

  /** How many times faster than usual the player wants everything. */
  get hurry(): number {
    return (this.g.ui.fast ? FAST : 1) * this.g.dir.speed;
  }

  /** Another language needs another paper. It goes on where the old one was. */
  printAgain(): void {
    const { el, height } = this.bill;
    this.bill = hangBill(this.g, this.host, this.lines);
    el.remove();
    if (this.y < 0) this.y *= this.bill.height / height;
    this.end = this.findEnd();
    this.move();
    if (this.isPaid) this.kissTheTotal();
  }

  /** Returns the kiss. */
  pay(): HTMLElement {
    this.isPaid = true;
    return this.kissTheTotal();
  }

  private kissTheTotal(): HTMLElement {
    const kiss = kissOfPayment();
    this.bill.rows.find(({ id }) => id === 'harm')?.el.append(kiss);
    return kiss;
  }

  private findEnd(): number {
    return Math.min(HIGHEST_END, PICTURE_HIGH - ROOM_BELOW - this.bill.height);
  }

  private move(): void {
    this.bill.el.style.transform = `translateY(${this.y}px)`;
  }
}
