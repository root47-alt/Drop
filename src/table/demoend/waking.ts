/** The last moment of the demo: your lamps go out, she snores in the dark, and then one lamp goes on. She is awake. */
import type { Pose } from '../../content/types.ts';
import { lerp } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';
import { lift } from '../../scenes/fade.ts';
import type { CardTable } from '../cardtable.ts';
import type { Dimmer } from '../frame/dimmer.ts';
import type { LastSounds } from './sounds.ts';

export interface LastMoment {
  table: CardTable;
  /** The light of the room. */
  room: Dimmer;
  sounds: LastSounds;
}

/** So much of what the lamps give is left in the room. */
const DARK = 0.1;
const ONE_LAMP = 0.85;
/** A little light behind her, as long as there is only one lamp. */
const RIM = 1.1;
/** She sits there and has been looking at you for a while. */
export const AWAKE: Pose = {
  eyes: 'calm',
  mouth: 'smile',
  ant: 'up',
  wings: 'open',
  body: 'sit',
  hands: 'chin',
};
const STRAIGHT_AT_YOU = { x: 0, y: 0 };

const LAMP_BY_LAMP_MS = 160;
/** She snores once more. Then she has stopped, and nothing happens. */
const SNORE_MS = 1100;
const SILENCE_MS = 700;
/** So long you have her for yourself. */
const FACE_TO_FACE_MS = 1300;

/** From both ends of the string to the lamps beside her head. After that one hears only her. */
export async function itGetsDark({ table, room, sounds }: LastMoment): Promise<void> {
  const { g, strand, sleeper } = table;
  if (!g.world.asleep) sleeper.fallAsleep();
  if (g.world.black) await lift(g); // you come back from the title, and there she lies
  sounds.sheSleepsOn();
  const lamps = fromHerOutwards(table).reverse();
  const nightfall = dim(g, room, DARK, LAMP_BY_LAMP_MS * lamps.length);
  for (const [nth, socket] of lamps.entries()) {
    strand.putOut(socket);
    sounds.lampGoesOut(nth);
    await g.wait(LAMP_BY_LAMP_MS);
  }
  await nightfall;
  await g.wait(SNORE_MS);
}

/** From one moment to the next she is no longer asleep. */
export async function oneLampGoesOn({ table, room, sounds }: LastMoment): Promise<void> {
  const { g, sleeper } = table;
  const { lumi } = g.world;
  sounds.sheStopsSnoring();
  await g.wait(SILENCE_MS);
  sleeper.wakeUp();
  lumi.dizzy = lumi.blush = 0;
  lumi.gaze = STRAIGHT_AT_YOU;
  lumi.pose(AWAKE);
  lumi.snap();
  g.world.rim = RIM;
  room.level = ONE_LAMP;
  const [first] = fromHerOutwards(table);
  if (first !== undefined) lightUp(table, first);
  sounds.oneLamp();
  await g.wait(FACE_TO_FACE_MS);
}

/** And the rest of your string, from her to both ends. */
export async function theOthersFollow({ table, room, sounds }: LastMoment): Promise<void> {
  const { g } = table;
  const [, ...others] = fromHerOutwards(table);
  sounds.theBandComesIn();
  void dim(g, room, 1, LAMP_BY_LAMP_MS * others.length);
  for (const [nth, socket] of others.entries()) {
    lightUp(table, socket);
    sounds.shinesOnTheWall(nth + 1);
    await g.wait(LAMP_BY_LAMP_MS);
  }
}

/** Your lamps, and the two beside her head come first. */
function fromHerOutwards({ run }: CardTable): number[] {
  const middle = (run.sockets.length - 1) / 2;
  const lamps = run.sockets.flatMap((lamp, socket) => (lamp ? [socket] : []));
  return lamps.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));
}

function lightUp({ strand }: CardTable, socket: number): void {
  strand.hangings[socket].lit = true;
  strand.flare(socket);
}

function dim(g: Game, room: Dimmer, to: number, milliseconds: number): Promise<void> {
  const from = room.level;
  return g.dir.tween(milliseconds, (part) => {
    room.level = lerp(from, to, part);
  });
}
