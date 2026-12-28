/** Small questions about the string of lamps. */
import type { LampId } from './lamps.ts';
import type { Lamp, Run } from './model.ts';
import { isTonight } from './houserules.ts';

/** The lamp in this socket, if it burns and works tonight. */
export function workingLamp(run: Run, socket: number): Lamp | null {
  const lamp = run.sockets[socket];
  if (!lamp || lamp.dark) return null;
  return socket === touchedSocket(run) ? null : lamp;
}

/** Where she keeps her finger tonight: on your first lamp, wherever it hangs. */
export const touchedSocket = (run: Run): number | null =>
  isTonight(run, 'stickyFinger') ? run.sockets.findIndex((lamp) => lamp) : null;

/** Two lamps have nothing to do on their own: they do what their neighbour does, on the left or on the right. */
const NEIGHBOUR: Partial<Record<LampId, -1 | 1>> = { fairy: -1, mirror: 1 };

export const copiesItsNeighbour = (id: LampId): boolean => id in NEIGHBOUR;

/** The lamp whose work is done in this socket. Two that copy each other do nothing. */
export function actingLamp(run: Run, socket: number): Lamp | null {
  let at = socket;
  for (let steps = 0; steps < run.sockets.length; steps++) {
    const lamp = workingLamp(run, at);
    const step = lamp && NEIGHBOUR[lamp.id];
    if (!step) return lamp;
    at += step;
  }
  return null;
}

/** There is a kiss on the lamp in this socket: hers, for this round, or one under glass. */
export const isKissed = (run: Run, socket: number): boolean =>
  run.table.kissed.includes(socket) || !!run.sockets[socket]?.underGlass;

/** So many sockets do the work of this lamp: its own one, and a mirror or fairy lights beside it. */
export const timesLit = (run: Run, id: LampId): number =>
  run.sockets.filter((_, socket) => actingLamp(run, socket)?.id === id).length;

export const isLit = (run: Run, id: LampId): boolean => timesLit(run, id) > 0;

export const darkSockets = (run: Run): number => run.sockets.filter((lamp) => !lamp || lamp.dark).length;

export const litSockets = (run: Run): number[] =>
  run.sockets.flatMap((lamp, socket) => (lamp && !lamp.dark ? [socket] : []));
