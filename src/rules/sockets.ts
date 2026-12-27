/** Small questions about the string of lamps. */
import type { LampId } from './lamps.ts';
import type { Lamp, Run } from './model.ts';
import { isTonight } from './houserules.ts';

/** The lamp in this socket, if it burns and works tonight. */
export function workingLamp(run: Run, socket: number): Lamp | null {
  const lamp = run.sockets[socket];
  if (!lamp || lamp.dark) return null;
  const underHerFinger = socket === 0 && isTonight(run, 'stickyFinger');
  return underHerFinger ? null : lamp;
}

/** Fairy lights do what the lamp on their left does. */
export function actingLamp(run: Run, socket: number): Lamp | null {
  let at = socket;
  while (at >= 0 && workingLamp(run, at)?.id === 'fairy') at--;
  return at >= 0 ? workingLamp(run, at) : null;
}

export const isLit = (run: Run, id: LampId): boolean =>
  run.sockets.some((_, socket) => workingLamp(run, socket)?.id === id);

export const darkSockets = (run: Run): number => run.sockets.filter((lamp) => !lamp || lamp.dark).length;

export const litSockets = (run: Run): number[] =>
  run.sockets.flatMap((lamp, socket) => (lamp && !lamp.dark ? [socket] : []));
