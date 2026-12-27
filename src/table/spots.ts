/** Her cards and the lamps are painted on the stage. Invisible buttons lie over them, so that keys and pads can walk there too. */
import { h } from '../engine/dom.ts';
import type { CardTable } from './cardtable.ts';
import type { Looking } from './looking.ts';
import { SOCKET_PLACES } from './strand.ts';

type Press = (nth: number) => void;

/** One for every card in her fan. */
export function spotsOnCards({ fan }: CardTable, eyes: Looking, press: Press): HTMLElement[] {
  return Array.from({ length: fan.size }, (_, card) => {
    const button = spot(
      fan.spot(card),
      () => press(card),
      () => eyes.atCard(card),
    );
    button.dataset.perch = 'low'; // The moth of the keys would sit on the paper that hangs on the card.
    return button;
  });
}

/** One for every socket. In an empty one there is nothing to look at. */
export function spotsOnLamps({ strand, run }: CardTable, eyes: Looking, press: Press): HTMLElement[] {
  return SOCKET_PLACES.map((_, socket) => {
    const button = spot(
      strand.at(socket),
      () => press(socket),
      () => eyes.atLamp(socket),
    );
    button.inert = !run.sockets[socket];
    return button;
  });
}

function spot([x, y]: readonly [number, number], press: () => void, look: () => void): HTMLElement {
  const button = h('button.tb-spot', {
    'data-painted': '',
    style: { left: `${x}px`, top: `${y}px` },
    onclick: press,
  });
  button.addEventListener('pick', look);
  return button;
}
