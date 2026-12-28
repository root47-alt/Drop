/** Her part of the result page: in the dark with your lamps, or asleep on your table. */
import type { Bark, Pose } from '../../content/types.ts';
import { SHE_JUST_WON, SHE_WAKES_UP, SHE_WON, WON_WITH_TARIFF } from '../../content/results.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { FALL_MS } from '../moments/flop.ts';
import { nextMumble } from '../voice/sleeptalk.ts';
import type { Dimmer } from './dimmer.ts';
import type { FrameSounds } from './sounds.ts';

export interface HerStage {
  table: CardTable;
  /** The page itself. */
  root: HTMLElement;
  /** The light of the room. */
  room: Dimmer;
  sounds: FrameSounds;
  /** You have pressed a button, so she must not begin anything new. */
  readonly hasChosen: boolean;
}

/** How much light is left in the room when she has won, and when she sleeps. */
const LIGHT = { lost: 0.4, won: 0.75 };
/** With this much of it in her head, she has won by a hair. */
const CLOSE_CALL = 0.75;
const AWAKE_FOR = 5200;

/** Your lamps are out. In a little moonlight she sits there and grins. */
export async function lightsOut(stage: HerStage): Promise<void> {
  const { table, root, room, sounds } = stage;
  const { g, strand, run, voice } = table;
  const { lumi } = g.world;
  lumi.dizzy = lumi.blush = 0;
  if (strand.power) await lampsDie(stage);
  else await lampsStayOut(stage);
  lumi.pose({ eyes: 'sly', mouth: 'grin', ant: 'up', wings: 'open', body: 'sit', hands: 'chin' });
  g.world.rim = 2.5;
  sounds.sheHasWon();
  await changeLight(g, room, LIGHT.lost, 600);
  const line = lineOfTheWinner(g, run);
  if (line) voice.gloats(root, line);
  await g.wait(700);
}

/** The last fuse has blown at the table. It is dark already, and only her eyes are left. */
async function lampsStayOut({ table, room }: HerStage): Promise<void> {
  const { g, strand } = table;
  room.level = 0;
  for (const socket of strand.litSockets) strand.putOut(socket);
  await g.wait(300); // Until the last one has cooled down, or they would all flash when the power is back.
  table.power(1);
}

/** You have given up, and she claps for every lamp that goes out. */
async function lampsDie({ table: { g, strand, sounds } }: HerStage): Promise<void> {
  g.world.lumi.pose({ eyes: 'happy', mouth: 'laugh', ant: 'up', wings: 'open', body: 'sit', hands: 'cheer' });
  for (const [nth, socket] of strand.litSockets.entries()) {
    strand.putOut(socket);
    sounds.lampDies(nth);
    await g.wait(120);
  }
}

function lineOfTheWinner(g: Game, run: Run): Bark | null {
  // Whoever gives up after a night that was won still has all of its light in her head.
  const share = run.head / run.limit;
  const wasClose = share > CLOSE_CALL && share < 1;
  return wasClose ? g.bag('result.close', SHE_JUST_WON) : g.bag('result.lost', SHE_WON);
}

/** The week is over: she sleeps, talks in her sleep, and the lamps stay on. */
export async function sheSleeps({ table, room, sounds }: HerStage): Promise<void> {
  const { g, sleeper } = table;
  if (!g.world.asleep) sleeper.fallAsleep();
  g.world.lumi.pose({ wings: 'fold' }); // For open wings the room would move aside as soon as she mumbles.
  sounds.sheSleeps();
  g.world.dust(30);
  await changeLight(g, room, LIGHT.won, 600);
  sleeper.stir();
  g.ui.put('writing', nextMumble(g));
  await g.wait(700);
}

/** She sits up, has an excuse for everything, and down she goes again. The first win with every tariff has its own. */
export async function sheStirs(stage: HerStage, isFirstWin: boolean): Promise<void> {
  const { g, run, mood, sleeper } = stage.table;
  const line = isFirstWin ? WON_WITH_TARIFF[run.tariff - 1] : g.bag('result.awake', SHE_WAKES_UP);
  if (!line) return;
  await g.wait(1600);
  if (stage.hasChosen) return;
  sheSits(stage, { ...line.pose, hands: 'chin' }); // Her bubble hangs in front of the table, and her hands stay above it.
  say(g, line);
  await g.wait(AWAKE_FOR);
  if (stage.hasChosen) return;
  g.ui.hush();
  mood.flop();
  stage.root.classList.remove('she-is-up');
  await g.wait(FALL_MS);
  sleeper.fallAsleep();
  stage.sounds.fallsAsleep();
}

/** You want to stay up? Then she is wide awake. */
export async function sheSitsUp(stage: HerStage): Promise<void> {
  const { room, table } = stage;
  table.g.ui.hush();
  sheSits(stage, { eyes: 'wide', mouth: 'open', ant: 'up', wings: 'open', hands: 'arms' });
  await table.g.dir.tween(700, (part) => {
    room.level = Math.max(room.level, part);
  });
}

/** From one moment to the next she is no longer asleep. A paper that hangs in her way is pushed up. */
function sheSits({ table: { g, sleeper }, root, sounds }: HerStage, pose: Pose): void {
  const { lumi } = g.world;
  root.classList.add('she-is-up');
  sleeper.wakeUp();
  lumi.pose({ ...pose, body: 'sit' });
  lumi.jump(1);
  sounds.sheWakesUp();
}

function changeLight(g: Game, room: Dimmer, to: number, milliseconds: number): Promise<void> {
  const from = room.level;
  return g.dir.tween(milliseconds, (part) => {
    room.level = from + (to - from) * part;
  });
}

/** Her painted mouth has a bubble. Her honest notes are written by hand, and then even her wings calm down. */
function say(g: Game, line: Bark | null): void {
  if (line?.say) g.ui.put('speech', line.say);
  if (!line?.write) return;
  g.world.lumi.pose({ wings: 'calm' }); // For open wings the whole picture would move aside.
  g.ui.put('writing', line.write);
}
