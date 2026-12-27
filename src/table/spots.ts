/** Her cards and the lamps are painted on the stage. Invisible buttons lie over them, so that keys and pads can walk there too. */
import { h } from '../engine/dom.ts';
import type { Pt } from '../engine/stage.ts';
import type { CardTable } from './cardtable.ts';
import { SOCKET_PLACES } from './strand.ts';

/** What happens when one of them is chosen, left, or pressed. */
export interface Handlers {
  onCard: (card: number) => void;
  onLamp: (socket: number) => void;
  onLeave: () => void;
  onPressCard: (card: number) => void;
  onPressLamp: (socket: number) => void;
}

export class Spots {
  /** One for every card in her fan. In a duel she holds only the Blackout, and there is nothing to choose from. */
  readonly cards: HTMLElement[];
  /** One for every socket. In an empty one there is nothing to look at. */
  readonly lamps: HTMLElement[];

  constructor(
    private readonly table: CardTable,
    private readonly handlers: Handlers,
  ) {
    const { fan, run } = table;
    const cards = run.phase === 'card' ? fan.size : 0;
    this.cards = Array.from({ length: cards }, (_, card) => this.overCard(card));
    this.lamps = SOCKET_PLACES.map((_, socket) => this.overLamp(socket));
  }

  private overCard(card: number): HTMLElement {
    const { onCard, onPressCard } = this.handlers;
    const place = this.table.fan.spot(card);
    const button = this.spot(place, onPressCard.bind(null, card), onCard.bind(null, card));
    button.dataset.perch = 'none'; // A lifted card is seen without the moth of the keys, and she would sit on its signs.
    return button;
  }

  private overLamp(socket: number): HTMLElement {
    const { onLamp, onPressLamp } = this.handlers;
    const place = this.table.strand.at(socket);
    const button = this.spot(place, onPressLamp.bind(null, socket), onLamp.bind(null, socket));
    button.inert = !this.table.run.sockets[socket];
    return button;
  }

  private spot([x, y]: readonly [number, number], press: () => void, look: () => void): HTMLElement {
    const button = h('button.tb-spot', {
      'data-painted': '',
      style: { left: `${x}px`, top: `${y}px` },
      onclick: press,
    });
    button.addEventListener('pick', look);
    button.addEventListener('leave', this.handlers.onLeave);
    return button;
  }

  /** The button of the card or the lamp that is painted here. */
  at(p: Pt): HTMLElement | null {
    const { fan, strand, run } = this.table;
    const card = this.cards.length ? fan.at(p) : null;
    if (card !== null) return this.cards[card];
    const socket = strand.hit(p);
    return run.sockets[socket] ? this.lamps[socket] : null;
  }
}
