/** Her part of the result page: in the dark with your lamps, or asleep on your table. */
import type { Bark, Pose } from '../../content/types.ts';
import { MUMBLES } from '../../content/mumbles.ts';
import { SHE_JUST_WON, SHE_WAKES_UP, SHE_WON, WON_WITH_TARIFF } from '../../content/results.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { hearMumble } from '../../rules/books.ts';
import type { CardTable } from '../cardtable.ts';
import type { Dimmer } from './dimmer.ts';
import type { FrameSounds } from './sounds.ts';

export interface HerStage {
  table: CardTable;
  /** The light of the room. */
  room: Dimmer;
  sounds: FrameSounds;
}

/** How dark the room gets when she has won, and when she sleeps. */
const DARKNESS = { lost: 0.6, won: 0.25 };
/** With this much of it in her head, she has won by a hair. */
const CLOSE_CALL = 0.75;
const AWAKE_FOR = 5200;
const FALL_MS = 170;

/** One lamp after the other goes out, until only her eyes are left. */
export async function lightsOut({ table, room, sounds }: HerStage): Promise<void> {
  const { g, strand, run } = table;
  const { lumi } = g.world;
  lumi.dizzy = lumi.blush = 0;
  lumi.pose({ eyes: 'happy', mouth: 'laugh', ant: 'up', wings: 'open', body: 'sit', hands: 'cheer' });
  const lit = strand.hangings.filter(({ lamp, lit }) => lamp && lit);
  for (const [nth, hanging] of lit.entries()) {
    hanging.lit = false;
    sounds.lampDies(nth);
    await g.wait(120);
  }
  await darken(g, room, DARKNESS.lost, 500);
  lumi.pose({ eyes: 'sly', mouth: 'grin', hands: 'chin' });
  g.world.rim = 2.5;
  sounds.sheHasWon();
  say(g, lineOfTheWinner(g, run));
  await g.wait(700);
}

function lineOfTheWinner(g: Game, run: Run): Bark | null {
  const wasClose = run.head / run.limit > CLOSE_CALL;
  return wasClose ? g.bag('result.close', SHE_JUST_WON) : g.bag('result.lost', SHE_WON);
}

/** The week is over: she sleeps, talks in her sleep, and the lamps stay on. */
export async function sheSleeps({ table, room, sounds }: HerStage): Promise<void> {
  const { g, sleeper } = table;
  if (!g.world.asleep) sleeper.fallAsleep();
  g.world.lumi.pose({ wings: 'fold' }); // For open wings the room would move aside as soon as she mumbles.
  sounds.sheSleeps();
  g.world.dust(30);
  await darken(g, room, DARKNESS.won, 600);
  const mumble = g.bag('result.mumble', MUMBLES);
  if (mumble) {
    sleeper.stir();
    g.ui.put('writing', mumble.write);
    g.data.profile = hearMumble(g.data.profile, mumble.id);
    g.store();
  }
  await g.wait(700);
}

/** She sits up, has an excuse for everything, and down she goes again. The first win with every tariff has its own. */
export async function sheStirs(stage: HerStage, isFirstWin: boolean): Promise<void> {
  const { g, run, mood, sleeper } = stage.table;
  const line = isFirstWin ? WON_WITH_TARIFF[run.tariff - 1] : g.bag('result.awake', SHE_WAKES_UP);
  if (!line) return;
  await g.wait(1600);
  sheSits(stage, line.pose);
  say(g, line);
  await g.wait(AWAKE_FOR);
  g.ui.hush();
  mood.flop();
  await g.wait(FALL_MS);
  sleeper.fallAsleep();
  stage.sounds.fallsAsleep();
}

/** You want to stay up? Then she is wide awake. */
export async function sheSitsUp(stage: HerStage): Promise<void> {
  const { room, table } = stage;
  table.g.ui.hush();
  sheSits(stage, { eyes: 'wide', mouth: 'open', ant: 'up', wings: 'open' });
  await table.g.dir.tween(700, (part) => {
    room.level = Math.max(room.level, part);
  });
}

/** From one moment to the next she is no longer asleep. */
function sheSits({ table: { g, sleeper }, sounds }: HerStage, face: Pose = {}): void {
  const { lumi } = g.world;
  sleeper.wakeUp();
  lumi.pose({ ...face, body: 'sit', hands: 'arms' });
  lumi.jump(1);
  sounds.sheWakesUp();
}

function darken(g: Game, room: Dimmer, darkness: number, milliseconds: number): Promise<void> {
  return g.dir.tween(milliseconds, (part) => {
    room.level = 1 - darkness * part;
  });
}

/** Her painted mouth has a bubble, her honest notes are written by hand. */
function say(g: Game, line: Bark | null): void {
  if (line?.say) g.ui.put('speech', line.say);
  else if (line?.write) g.ui.put('writing', line.write);
}
