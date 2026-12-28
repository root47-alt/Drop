/**
 * Her cards, your pictures and the lamps are painted on the stage, and most of what lies around them is no button.
 * Invisible buttons lie over all of it, so that keys and pads can walk there too.
 */
import { h } from '../engine/dom.ts';
import type { Pt } from '../engine/stage.ts';
import type { PictureId } from '../rules/pictures.ts';
import { SOCKET_PLACES } from './cable.ts';
import type { CardTable } from './cardtable.ts';
import { areaOf, thingsOn, type Thing, type Way } from './explaining.ts';
import type { Box } from './hud/middleof.ts';

/** What happens when one of them is chosen, left, or pressed. */
export interface Handlers {
  onCard: (card: number) => void;
  onLamp: (socket: number) => void;
  onPicture: (picture: PictureId) => void;
  onThing: (thing: Thing) => void;
  onLeave: () => void;
  onPressCard: (card: number) => void;
  onPressLamp: (socket: number) => void;
  /** Something that only says what it is. */
  onPressInVain: () => void;
}

/** On a card or a lamp the button is small, and lies in the middle. */
const smallBox = ([x, y]: readonly [number, number]): Box => {
  const half = 30;
  return { left: x - half, top: y - half, right: x + half, bottom: y + half };
};

export class Spots {
  /** One for every card in her fan. In a duel she holds only the Blackout, and there is nothing to choose from. */
  readonly cards: HTMLElement[];
  /** One for every socket. In an empty one there is nothing to look at. */
  readonly lamps: HTMLElement[];
  /** One for each of your own pictures. */
  readonly pictures: HTMLElement[];
  /** What says what it is, by the way that leads there. */
  readonly around: Record<Way, HTMLElement[]>;

  constructor(
    private readonly table: CardTable,
    private readonly handlers: Handlers,
  ) {
    const { fan, run } = table;
    const cards = run.phase === 'card' ? fan.size : 0;
    this.cards = Array.from({ length: cards }, (_, card) => this.overCard(card));
    this.lamps = SOCKET_PLACES.map((_, socket) => this.overLamp(socket));
    this.pictures = table.partners.places.map(({ picture, at }) => this.overPicture(picture, at));
    const things = thingsOn(table);
    const onThe = (way: Way): HTMLElement[] =>
      things.filter((thing) => thing.way === way).map((thing) => this.overThing(thing));
    this.around = { up: onThe('up'), left: onThe('left'), right: onThe('right') };
  }

  /** In no special order. */
  get all(): HTMLElement[] {
    return [...this.cards, ...this.lamps, ...this.explaining];
  }

  /** Those that can only say what they are. */
  get explaining(): HTMLElement[] {
    return [...this.pictures, ...Object.values(this.around).flat()];
  }

  private overCard(card: number): HTMLElement {
    const { onCard, onPressCard } = this.handlers;
    const place = smallBox(this.table.fan.spot(card));
    const button = this.spot(place, onPressCard.bind(null, card), onCard.bind(null, card));
    button.dataset.perch = 'none'; // A lifted card is seen without the moth of the keys, and she would sit on its signs.
    return button;
  }

  private overLamp(socket: number): HTMLElement {
    const { onLamp, onPressLamp } = this.handlers;
    const place = smallBox(this.table.strand.at(socket));
    const button = this.spot(place, onPressLamp.bind(null, socket), onLamp.bind(null, socket));
    button.inert = !this.table.run.sockets[socket];
    return button;
  }

  private overPicture(picture: PictureId, at: readonly [number, number]): HTMLElement {
    const { onPicture, onPressInVain } = this.handlers;
    const button = this.spot(smallBox(at), onPressInVain, () => onPicture(picture));
    button.dataset.perch = 'none';
    return button;
  }

  private overThing(thing: Thing): HTMLElement {
    const { onThing, onPressInVain } = this.handlers;
    const button = this.spot(areaOf(this.table.g, thing.at), onPressInVain, () => onThing(thing));
    button.dataset.perch = thing.at instanceof HTMLElement ? 'none' : 'low'; // On the page it glows, painted it cannot.
    return button;
  }

  private spot({ left, top, right, bottom }: Box, press: () => void, look: () => void): HTMLElement {
    const button = h('button.tb-spot', {
      'data-painted': '',
      style: {
        inset: `${top}px auto auto ${left}px`,
        width: `${right - left}px`,
        height: `${bottom - top}px`,
      },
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
