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
  const asked = new Set<number>();
  for (let at = socket; !asked.has(at);) {
    const lamp = workingLamp(run, at);
    const step = lamp && NEIGHBOUR[lamp.id];
    if (!step) return lamp;
    asked.add(at);
    at += step;
  }
  return null;
}

/** There is a kiss on the lamp in this socket: hers, for this round, or one under glass. */
export const isKissed = (run: Run, socket: number): boolean =>
  run.table.kissed.includes(socket) || !!run.sockets[socket]?.underGlass;

export const isLit = (run: Run, id: LampId): boolean =>
  run.sockets.some((_, socket) => workingLamp(run, socket)?.id === id);

export const darkSockets = (run: Run): number => run.sockets.filter((lamp) => !lamp || lamp.dark).length;

export const litSockets = (run: Run): number[] =>
  run.sockets.flatMap((lamp, socket) => (lamp && !lamp.dark ? [socket] : []));
