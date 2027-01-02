/** What she thinks of the lines of the bill. She has an opinion as soon as one of them comes up to her eyes. */
import type { Pose } from '../../content/types.ts';
import type { Game } from '../../game.ts';
import type { World } from '../world.ts';

interface Comment {
  pose: Pose;
  /** Her voice, and how loud. */
  hum?: readonly [mood: string, volume: number];
  gaze?: { x: number; y: number };
  blush?: number;
  /** Something else that happens in this moment. */
  also?: (world: World) => void;
  /** So long it takes her to calm down again. */
  seconds?: number;
}
const SECONDS = 2.6;

const COMMENTS: Record<string, Comment> = {
  lumi: {
    pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' },
    hum: ['proud', 0.5],
    also: ({ lumi }) => lumi.pop(),
  },
  mouth: { pose: { eyes: 'sly', mouth: 'laugh', ant: 'calm' }, hum: ['giggle', 0.5] },
  lamp: {
    pose: { eyes: 'happy', mouth: 'smile', ant: 'up' },
    gaze: { x: 1, y: -1 },
    blush: 0.7,
  },
  watt: { pose: { eyes: 'away', mouth: 'smile', wings: 'fold' } },
  broom: {
    pose: { eyes: 'wide', mouth: 'open', ant: 'twitch' },
    also: ({ lumi }) => lumi.jump(0.5),
  },
  fridge: { pose: { eyes: 'closed', mouth: 'open', ant: 'up' }, hum: ['sing', 0.5], seconds: 3.4 },
  toast: { pose: { eyes: 'closed', mouth: 'smile', ant: 'up' }, blush: 0.4 },
  hole: {
    pose: { eyes: 'away', mouth: 'smile', ant: 'flat', wings: 'fold' },
    hum: ['hmm', 0.5],
    seconds: 3.2,
  },
  wall: { pose: { eyes: 'sly', mouth: 'grin', ant: 'right' } },
  harm: { pose: { eyes: 'happy', mouth: 'grin' }, blush: 0.5, seconds: 2 },
  door: { pose: {}, also: ({ lumi }) => lumi.nod(0.6) },
  umbrella: { pose: { eyes: 'away', ant: 'flat', mouth: 'smile' } },
  you: {
    pose: { eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' },
    hum: ['yes', 0.6],
    gaze: { x: 0, y: 0 },
    blush: 0.8,
    also: ({ lumi }) => lumi.pop(),
    seconds: 4,
  },
  thanks: {
    pose: { eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm' },
    gaze: { x: 0, y: 0 },
    seconds: 9,
  },
};

/** The morning after KNOCK KNOCK: the lamp that they talk about is off. */
const IN_THE_MORNING: Record<string, Comment> = { ...COMMENTS, lamp: { pose: { eyes: 'happy' } } };

export class Comments {
  private readonly comments: Record<string, Comment>;
  private secondsLeft = 0;

  constructor(
    private readonly g: Game,
    /** How she sits there while nothing concerns her. */
    private readonly atRest: Pose,
    isMorning: boolean,
  ) {
    this.comments = isMorning ? IN_THE_MORNING : COMMENTS;
  }

  /** This line is in front of her now. */
  on(id: string): void {
    const comment = this.comments[id];
    if (!comment) return;
    const { world, snd } = this.g;
    const { pose, hum, gaze, blush, also, seconds = SECONDS } = comment;
    world.lumi.pose({ hands: this.atRest.hands, ...pose });
    world.lumi.gaze = gaze ?? null;
    if (blush) world.lumi.blush = blush;
    if (hum) snd.hum(hum[0], { vol: hum[1] });
    also?.(world);
    this.secondsLeft = seconds;
  }

  update(dt: number): void {
    if (this.secondsLeft <= 0) return;
    this.secondsLeft -= dt;
    if (this.secondsLeft <= 0) this.calmDown();
  }

  private calmDown(): void {
    const { lumi } = this.g.world;
    lumi.gaze = null;
    lumi.blush = 0;
    lumi.pose(this.atRest);
  }
}
