/** What cannot be done right now still answers, with a knock and a shake: nothing on the table is ever dead. */
import type { Part } from '../rules/model.ts';
import type { TrickId } from '../rules/tricks.ts';
import type { CardTable } from './cardtable.ts';

/** The switch needs more pairs. */
export function tooEarly({ sounds, hud, voice }: CardTable): void {
  sounds.notPossible();
  hud.meter.rattle();
  voice.idling.notices('locked');
}

/** This trick would not change anything now. */
export function noUse({ sounds, hud }: CardTable, trick: TrickId): void {
  sounds.notPossible();
  hud.pockets.shake(trick);
}

/** This part of her wants more dust than you have. The sign says how much. */
export function tooDear({ sounds, hud }: CardTable, part: Part): void {
  sounds.notPossible();
  hud.slips.shake(part);
  hud.sayAgain();
}

/** The trick in your hand does not work there. */
export function wrongTarget({ sounds, hud }: CardTable): void {
  sounds.notPossible();
  hud.sayAgain();
}

/** You cannot give this lamp away now, but you can flick it with your finger. */
export function flickLamp({ sounds, strand, run, voice }: CardTable, socket: number): void {
  if (!run.sockets[socket]) return;
  strand.flick(socket);
  sounds.flickLamp(socket);
  voice.idling.notices('flicked');
}
