/** What she is up to when the light comes back on the title. */
import type { Pose } from '../../content/types.ts';
import type { Game } from '../../game.ts';
import { Sleeper } from '../../table/sleeper.ts';
import { SEAT } from './seat.ts';

export interface Surprise {
  id: string;
  pose: Pose;
  /** Another look at the room: x, y and how near. */
  look?: readonly [number, number, number];
  /** She hangs from the ceiling. */
  hangs?: boolean;
  /** She is outside, behind the window. */
  isOutside?: boolean;
  /** On the table, with her head on her arms. */
  sleeps?: boolean;
  /** The tag of the cord would lie on her face or her arm. So she has taken it down. */
  hidesTheTag?: boolean;
}

/** They come out of a bag: nothing repeats until everything was seen. */
export const SURPRISES: readonly Surprise[] = [
  {
    id: 'hang',
    pose: { eyes: 'happy', ant: 'droop', wings: 'fold', body: 'sit', mouth: 'smile' },
    hangs: true,
  },
  {
    id: 'near',
    pose: { eyes: 'wide', ant: 'up', wings: 'open', body: 'sit', mouth: 'pout' },
    look: [-162, -92, 2.35],
    hidesTheTag: true,
  },
  {
    id: 'sleep',
    pose: { eyes: 'closed', ant: 'droop', wings: 'fold', body: 'sit', mouth: 'smile' },
    sleeps: true,
    hidesTheTag: true,
  },
  {
    id: 'low',
    pose: { eyes: 'sly', ant: 'up', wings: 'fold', body: 'low', mouth: 'none' },
  },
  {
    id: 'window',
    pose: { eyes: 'wide', ant: 'up', wings: 'open', body: 'sit', mouth: 'smile' },
    isOutside: true,
    look: [-372, -86, 1.62],
  },
  {
    id: 'hide',
    pose: {
      eyes: 'closed',
      ant: 'flat',
      wings: 'fold',
      body: 'sit',
      mouth: 'grin',
      hands: 'hide',
    },
  },
  {
    id: 'hush',
    pose: { eyes: 'sly', ant: 'up', wings: 'calm', body: 'lean', mouth: 'smirk', hands: 'hush' },
  },
  {
    id: 'kiss',
    pose: { eyes: 'closed', ant: 'up', wings: 'open', body: 'lean', mouth: 'kiss', hands: 'kiss' },
  },
  {
    id: 'heart',
    pose: { eyes: 'happy', ant: 'up', wings: 'open', body: 'sit', mouth: 'grin', hands: 'heart' },
  },
  {
    id: 'cheer',
    pose: { eyes: 'happy', ant: 'up', wings: 'open', body: 'sit', mouth: 'laugh', hands: 'cheer' },
    look: [-560, 40, 0.86],
    hidesTheTag: true,
  },
];

/** `&silly=kiss` in the address asks for a certain one. */
export const nextSurprise = (g: Game): Surprise =>
  SURPRISES.find(({ id }) => id === g.q.get('silly')) ?? g.bag('title.silly', SURPRISES)!;

/** Gets her ready for it. What comes back shows her doing it, and that in turn gives back how she stops. */
export async function prepareSurprise(g: Game, surprise: Surprise): Promise<() => () => void> {
  const sleeper = surprise.sleeps ? await Sleeper.load(g) : null;
  return () => show(g, surprise, sleeper);
}

function show(g: Game, surprise: Surprise, sleeper: Sleeper | null): () => void {
  const { world, snd } = g;
  const { lumi } = world;
  const [x, y, near] = surprise.look ?? [SEAT.x, SEAT.y, SEAT.near];
  lumi.pose(surprise.pose);
  lumi.hang = surprise.hangs ? 1 : 0;
  world.outside = world.peek = !!surprise.isOutside;
  lumi.snap();
  world.look(x, y, near, true);
  if (surprise.isOutside) void knocksAtTheWindow(g);
  if (sleeper) snd.hum('sleepy');
  sleeper?.fallAsleep();
  return () => {
    lumi.hang = 0;
    world.outside = world.peek = false;
    sleeper?.wakeUp();
    if (sleeper) snd.ambience('room');
  };
}

async function knocksAtTheWindow(g: Game): Promise<void> {
  await g.wait(500);
  if (!g.world.outside) return;
  g.snd.sfx('knock');
  g.world.shake(0.15);
}
