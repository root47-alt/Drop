/** Her part of the result page: in the dark with your lamps, or asleep on your table. */
import type { Bark } from '../../content/types.ts';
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
/** How she lies on your table: high enough to see her face, and clear of the bill. */
const ASLEEP = { x: 90, y: -140 };
const AWAKE_FOR = 5200;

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
  const { g, mood } = table;
  mood.flop();
  sounds.sheSleeps();
  g.world.dust(30);
  await darken(g, room, DARKNESS.won, 600);
  lieDown(g);
  const mumble = g.bag('result.mumble', MUMBLES);
  if (mumble) {
    g.ui.put('writing', mumble.write);
    g.data.profile = hearMumble(g.data.profile, mumble.id);
    g.store();
  }
  await g.wait(700);
}

/** She wakes up, has an excuse for everything, and falls asleep again. */
export async function sheStirs({ table: { g, run }, sounds }: HerStage, isFirstWin: boolean): Promise<void> {
  const { lumi } = g.world;
  const line = isFirstWin ? WON_WITH_TARIFF[run.tariff - 1] : g.bag('result.awake', SHE_WAKES_UP);
  if (!line) return;
  await g.wait(1600);
  lumi.pose({ ...line.pose, body: 'flop' });
  lumi.jump(0.5);
  sounds.sheWakesUp();
  say(g, line);
  await g.wait(AWAKE_FOR);
  lumi.pose({ eyes: 'closed', mouth: 'smile', ant: 'droop', wings: 'droop', body: 'flop' });
  g.ui.hush();
}

/** You want to stay up? Then she is wide awake. */
export async function sheSitsUp({ table: { g }, room, sounds }: HerStage): Promise<void> {
  const { lumi } = g.world;
  g.ui.hush();
  sitStraight(g);
  lumi.pose({ eyes: 'wide', mouth: 'open', ant: 'up', wings: 'open', body: 'sit', hands: 'arms' });
  lumi.jump(1);
  sounds.sheWakesUp();
  await g.dir.tween(700, (part) => {
    room.level = Math.max(room.level, part);
  });
}

export function sitStraight({ world: { lumi } }: Game): void {
  lumi.dizzy = lumi.aside.x.to = lumi.aside.y.to = 0;
}

function lieDown({ world: { lumi } }: Game): void {
  lumi.aside.x.to = ASLEEP.x;
  lumi.aside.y.to = ASLEEP.y;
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
