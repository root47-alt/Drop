/** Lumi plays her part in a scene: she moves, and she hums along with what she says. */
import type { Eyes, Pose } from '../content/types.ts';
import type { T } from '../engine/i18n.ts';
import { TILDE } from '../engine/words.ts';
import type { Game } from '../game.ts';
import { cutin } from '../ui/cutin.ts';
import { lift } from './fade.ts';

/** Where she looks when it is not at you. Beyond 1 her lids cut the irises, so one sees at once where that is. */
const LOOK = { lamp: { x: -1.35, y: -1.2 }, window: { x: 1.4, y: -0.5 } } as const;

/** She cannot speak, so this is her voice. */
const HUM: Record<Eyes, string> = {
  calm: 'curious',
  happy: 'happy',
  half: 'happy',
  sly: 'sly',
  wide: 'gasp',
  sad: 'sad',
  closed: 'sleepy',
  away: 'hmm',
  cross: 'sulk',
  fluster: 'hiccup',
};

/** What is left out of the pose stays as it was. A pose that brings her into the room or out of it also brings the light back. */
export async function move(g: Game, pose: Pose, ms = 0): Promise<void> {
  const { world, snd } = g;
  const { lumi } = world;
  const wasGone = lumi.body === 'gone';
  const leaves = pose.body === 'gone' && !wasGone;
  if (leaves) cutin(g, null);
  if (pose.body) {
    world.outside = pose.body === 'gone';
    world.peek = world.outside && !!pose.eyes && pose.eyes !== 'closed';
    if (world.black) void lift(g);
  }
  if (pose.look) lumi.gaze = LOOK[pose.look];
  else if (pose.eyes) lumi.gaze = null;
  lumi.pose(pose);
  if (pose.body === 'gone' && world.peek) lumi.show = 1;
  if (pose.body === 'sit' && wasGone) {
    lumi.snapIn();
    snd.sfx('wing_flap', { vol: 0.7 });
  }
  if (pose.wings === 'flap') snd.sfx('wing_flap', { vol: 0.45 });
  if (pose.wings === 'open') snd.sfx('wing_open', { vol: 0.45 });
  if (pose.wings === 'fold') snd.sfx('wing_fold', { vol: 0.4 });
  if (pose.ant === 'twitch') snd.sfx('ant_twitch', { vol: 0.5 });
  if (ms) await g.wait(ms);
}

export function humAlong(g: Game, line: T, pose: Pose = {}): void {
  g.snd.hum(humFor(g, line, pose));
}

/** A line with a ~ is sung. */
function humFor(g: Game, line: T, { eyes, mouth }: Pose): string {
  if (TILDE.test(g.tr(line))) return 'coo';
  if (mouth === 'laugh') return 'giggle';
  if (mouth === 'grin' && eyes !== 'sly') return 'proud';
  return HUM[eyes ?? g.world.lumi.lastPose.eyes ?? 'calm'];
}
