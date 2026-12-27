/** Your lamps over the table after a run: they are painted on the stage, so every one of them gets an invisible button. */
import { h } from '../../engine/dom.ts';
import { lampKind } from '../../rules/lamps.ts';
import type { CardTable } from '../cardtable.ts';
import { note } from '../../ui/parts.ts';

export class OwnString {
  readonly el = h('div');
  readonly buttons: HTMLElement[];
  private tip: HTMLElement | null = null;

  constructor(private readonly table: CardTable) {
    this.buttons = table.run.sockets.flatMap((lamp, socket) => (lamp ? [this.button(socket)] : []));
    this.el.append(...this.buttons);
  }

  private button(socket: number): HTMLElement {
    const [x, y] = this.table.strand.at(socket);
    const button = h('button.rs-lamp', { style: { left: `${x}px`, top: `${y}px` } });
    button.addEventListener('pick', () => this.tellOf(socket));
    return button;
  }

  /** It lights up once more, and its paper tells what it did for you. */
  private tellOf(socket: number): void {
    const { g, strand, run } = this.table;
    const { name, text } = lampKind(run.sockets[socket]!.id);
    const [x, y] = strand.at(socket);
    const left = Math.min(1560, Math.max(24, x - 170));
    this.forget();
    strand.hangings[socket].hot = 1;
    strand.flare(socket);
    this.tip = h(
      'div.rs-tip',
      { style: { left: `${left}px`, top: `${y + 74}px` } },
      h('b', null, g.tr(name)),
      h('p', null, g.tr(text)),
    );
    this.el.append(this.tip);
    note(this.tip, { seed: socket + 2, drop: 7, line: 4 });
  }

  /** Nothing is chosen here any more. */
  forget(): void {
    this.tip?.remove();
    this.tip = null;
    for (const hanging of this.table.strand.hangings) hanging.hot = 0;
  }
}
