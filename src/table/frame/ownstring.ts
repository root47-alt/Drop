/** Your lamps over the table after a run: they are painted on the stage, so every one of them gets an invisible button. */
import { COLLECTION } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import { note } from '../../ui/parts.ts';
import type { CardTable } from '../cardtable.ts';
import { moonFor, stick } from './moon.ts';
import type { FrameSounds } from './sounds.ts';

/** The stamp on the bill is heavy: whatever comes at the same moment is neither seen nor heard. */
const AFTER_THE_STAMP_MS = 320;
const NEXT_MOON_MS = 110;

export class OwnString {
  readonly el = h('div');
  /** One for every lamp, by its socket. */
  private readonly places = new Map<number, HTMLElement>();
  private tip: HTMLElement | null = null;

  constructor(
    private readonly table: CardTable,
    private readonly sounds: FrameSounds,
  ) {
    for (const [socket, lamp] of table.run.sockets.entries())
      if (lamp) this.places.set(socket, this.button(socket));
    this.el.append(...this.buttons);
    this.follow();
    table.g.ticks.add(this.follow);
  }

  close(): void {
    this.table.g.ticks.delete(this.follow);
  }

  get buttons(): HTMLElement[] {
    return [...this.places.values()];
  }

  /** The run is won: these lamps get a moon, one after the other. */
  async giveMoons(lamps: readonly LampId[]): Promise<void> {
    if (!lamps.length) return;
    const { table, sounds } = this;
    const { g, run, strand } = table;
    await g.wait(AFTER_THE_STAMP_MS);
    let nth = 0;
    for (const [socket, button] of this.places) {
      if (!lamps.includes(run.sockets[socket]!.id)) continue;
      const moon = moonFor(run.tariff);
      button.append(moon);
      stick(moon);
      strand.flare(socket);
      sounds.shinesOnTheWall(nth++);
      await g.wait(NEXT_MOON_MS);
    }
  }

  /** The whole picture moves when she writes or falls on the table. What hangs on the lamps goes with them. */
  private readonly follow = (): void => {
    for (const [socket, { style }] of this.places) {
      const [x, y] = this.table.strand.at(socket).map(Math.round);
      style.left = `${x}px`;
      style.top = `${y}px`;
    }
  };

  private button(socket: number): HTMLElement {
    const button = h('button.rs-lamp');
    button.addEventListener('pick', () => this.tellOf(socket));
    button.addEventListener('click', () => this.flick(socket));
    return button;
  }

  private flick(socket: number): void {
    const { strand, run } = this.table;
    strand.flare(socket);
    this.sounds.flicksOwn(run.sockets[socket]!.id);
  }

  /** It lights up once more, and its paper tells what it did for you. */
  private tellOf(socket: number): void {
    const { g, strand, run } = this.table;
    const { name, text } = lampKind(run.sockets[socket]!.id);
    const [x, y] = strand.at(socket);
    const left = Math.min(1560, Math.max(24, x - 170));
    strand.hangings[socket].hot = 1;
    strand.flare(socket);
    this.tip = h(
      'div.rs-tip',
      { style: { left: `${left}px`, top: `${y + 74}px` } },
      h('b', null, g.tr(name)),
      h('p', null, g.tr(text)),
      run.phase === 'won' && h('p.asleep', null, g.tr(COLLECTION.sleptUnder, { n: run.tariff })),
    );
    this.el.append(this.tip);
    note(this.tip, { seed: socket + 2, drop: 7, line: 4 });
  }

  /** Something else is chosen now. */
  forget(): void {
    this.tip?.remove();
    this.tip = null;
    for (const hanging of this.table.strand.hangings) hanging.hot = 0;
  }
}
