/** Her face at the table: the more light in her head, the dizzier she gets. And what each part does while it speaks. */
import { pieceOfCord } from '../art/dangling.ts';
import type { Held } from '../art/lumi.ts';
import type { Pose } from '../content/types.ts';
import type { Gfx } from '../engine/gfx.ts';
import type { Game } from '../game.ts';
import { PARTS, type Part } from '../rules/model.ts';
import type { LampPicture } from './lampart.ts';

/** From cool to asleep on the table. `from` is the part of what she can take. */
interface Stage {
  from: number;
  dizzy: number;
  blush: number;
  pose: Pose;
}

const STAGES: readonly Stage[] = [
  {
    from: 0,
    dizzy: 0,
    blush: 0,
    pose: { eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm', body: 'sit' },
  },
  {
    from: 0.1,
    dizzy: 0.1,
    blush: 0.5,
    pose: { eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'calm', body: 'sit' },
  },
  {
    from: 0.3,
    dizzy: 0.4,
    blush: 0.8,
    pose: { eyes: 'half', mouth: 'grin', ant: 'calm', wings: 'open', body: 'sit' },
  },
  {
    from: 0.6,
    dizzy: 0.8,
    blush: 1,
    pose: { eyes: 'half', mouth: 'dizzy', ant: 'droop', wings: 'droop', body: 'sit' },
  },
  {
    from: 0.85,
    dizzy: 1,
    blush: 1,
    pose: { eyes: 'half', mouth: 'dizzy', ant: 'droop', wings: 'droop', body: 'lean' },
  },
];
/** Lamps are painted for the stage; in her hand they are measured in units of her drawing. */
const HELD_SIZE = 1;
/** A lamp that dangles by its cord from her hand. */
export const inHerFingers = (gfx: Gfx, { tex, w, h }: LampPicture): Held => ({
  ...{ tex, w: w * HELD_SIZE, h: h * HELD_SIZE, ax: 0.5, ay: 0.04 },
  cord: pieceOfCord(gfx),
});

/** She is cornered (nerves.ts) and does not know what to do with her mouth. */
const NERVOUS: Pose = { mouth: 'wobble' };
/** Where she looks instead of at you: at her lamps, at the wall over there. Never at a card. */
const ASIDE = [
  { x: -1.1, y: -1.2 },
  { x: 1.2, y: -0.9 },
  { x: 1.4, y: 0.1 },
] as const;
const GLANCE_MS = 420;

const ASLEEP: Pose = { eyes: 'closed', mouth: 'smile', ant: 'droop', wings: 'droop', body: 'flop' };

/** How a part of her looks while a house rule keeps it silent. */
const SILENT: Record<Part, Pose> = {
  eyes: { eyes: 'closed' },
  antennae: { ant: 'flat' },
  wings: { wings: 'fold' },
  mouth: {},
};

/** How dizzy so much light makes her, from 0 (cool) to 4 (hardly holding the cards). */
export const levelOf = (head: number, limit: number): number =>
  STAGES.findLastIndex(({ from }) => head / limit >= from);

export class Mood {
  private stage: Stage = STAGES[0];
  /** The face that goes with what she is saying or feeling just now. It wins over every other one. */
  private face: Pose = {};
  /** Tonight this part of her does not move, whatever she says or feels. */
  private frozen: Pose = {};
  /** She has nothing but lies left, and it shows. */
  isNervous = false;

  constructor(private readonly g: Game) {}

  private get lumi() {
    return this.g.world.lumi;
  }

  /** How dizzy she is, from 0 (cool) to 4 (hardly holding the cards). */
  get level(): number {
    return STAGES.indexOf(this.stage);
  }

  /** House rules: these parts of her say nothing all night, and one can see it. */
  silence(parts: readonly Part[]): void {
    this.frozen = Object.assign({}, ...parts.map((part) => SILENT[part]));
    this.rest();
  }

  /** As much light in her head as `head` of `limit`. */
  show(head: number, limit: number): void {
    this.stage = STAGES[levelOf(head, limit)];
    this.rest();
  }

  /** How she sits while nobody speaks. */
  rest(): void {
    const { lumi } = this;
    lumi.dizzy = this.stage.dizzy;
    lumi.blush = this.stage.blush;
    lumi.tilt(0);
    this.look(this.ordinary);
    this.light([]);
  }

  /** Her face while nothing happens. */
  private get ordinary(): Pose {
    return this.isNervous ? { ...this.stage.pose, ...NERVOUS } : this.stage.pose;
  }

  private look(pose: Pose): void {
    const { hands: wish, ...face } = { ...pose, ...this.face, ...this.frozen };
    const hands = this.handsFor(wish);
    this.lumi.pose(hands ? { ...face, hands } : face);
  }

  /** While she holds something, her hands go on holding it, whatever they would like to do. */
  private handsFor(wish: Pose['hands']): Pose['hands'] {
    const { hands, held } = this.lumi;
    if (hands === 'cards') return undefined;
    if (held) return 'dangle';
    // Without a lamp there is nothing that could dangle from them.
    return wish === 'dangle' ? undefined : wish;
  }

  /** She says something and makes a face. It stays until she has finished, whatever happens meanwhile. */
  wear(face: Pose): void {
    this.face = face;
    this.look({});
  }

  /** She has finished. The parts that point at a card go on pointing, the rest looks the way she feels. */
  relax(pointing: readonly Part[]): void {
    this.face = {};
    const { eyes, mouth, ant, wings } = this.ordinary;
    this.look({
      ...(!pointing.includes('eyes') && { eyes }),
      ...(!pointing.includes('mouth') && { mouth }),
      ...(!pointing.includes('antennae') && { ant }),
      ...(!pointing.includes('wings') && { wings }),
    });
  }

  /** These parts of her glow, because you look at the card they point at. */
  light(parts: readonly Part[]): void {
    for (const part of PARTS) this.lumi.hot[part] = parts.includes(part) ? 1 : 0;
  }

  /** Her eyes follow a place on the stage. Without one they follow your mouse. */
  watch(place: readonly [x: number, y: number] | null): void {
    this.lumi.gaze = place && { x: (place[0] - 960) / 330, y: Math.min(1, (place[1] - 430) / 260) };
  }

  /** For a moment she looks somewhere else. Never while you look at something: that would only seem to mean something. */
  async glanceAside(): Promise<void> {
    const { lumi } = this;
    if (lumi.gaze) return;
    const aside = ASIDE[Math.floor(Math.random() * ASIDE.length)];
    lumi.gaze = aside;
    await this.g.wait(GLANCE_MS);
    if (lumi.gaze === aside) lumi.gaze = null;
  }

  /** One part of her speaks: it moves and lights up for a moment. */
  speak(part: Part): void {
    const { lumi } = this;
    lumi.hot[part] = 1;
    switch (part) {
      case 'mouth':
        lumi.mouth('smirk');
        return;
      case 'eyes':
        lumi.eyes('wide');
        lumi.pop();
        return;
      case 'antennae':
        lumi.antennae('up');
        return;
      case 'wings':
        lumi.wings('open');
        lumi.flutter(0.5);
    }
  }

  /** She has been caught at a lie. */
  caught(): void {
    this.look({ eyes: 'fluster', mouth: 'wobble', ant: 'twitch' });
    this.lumi.jump(0.5);
  }

  /** She has just seen what the notebook says about her. */
  gulp(): void {
    this.look({ eyes: 'wide', mouth: 'wobble' });
    this.lumi.pop();
  }

  /** You drew the Blackout. */
  triumph(): void {
    this.look({ eyes: 'sly', mouth: 'grin', ant: 'up', wings: 'open' });
  }

  sulk(): void {
    this.look({ eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'fold' });
  }

  /** You have given her a light of your own. */
  touched(): void {
    this.look({ eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' });
  }

  /** So excited that nothing on her keeps still. Only the hands below your mouse do, or the card would slip away from it. */
  fidget(): void {
    if (!this.g.world.isFanStill) this.lumi.rock();
    this.lumi.shiver(0.8);
    this.lumi.flutter(0.4);
  }

  smileForAPhoto(): void {
    this.look({ eyes: 'happy', mouth: 'laugh', ant: 'up', wings: 'open' });
    this.lumi.pop();
  }

  /** All that light is on its way to her. */
  brace(): void {
    this.look({ eyes: 'wide', mouth: 'open', ant: 'up', wings: 'flap' });
    this.lumi.jump(0.6);
  }

  /** She cannot hold her head up any more. `to` is the side she leans to: -1 left, 1 right. */
  sway(to: number): void {
    this.lumi.dizzy = 1;
    this.lumi.pose({ eyes: 'half', mouth: 'dizzy', ant: 'droop', wings: 'droop', body: 'lean' });
    this.lumi.tilt(0.2 * to);
    this.lumi.sway(5 * to);
  }

  /** She shakes her head, and it is clear again. */
  sober(): void {
    this.stage = STAGES[0];
    this.rest();
    this.lumi.shake(1.6);
    this.look({ eyes: 'sly', mouth: 'smirk', ant: 'up', wings: 'open', body: 'sit' });
  }

  /** Her hand is already up when the lamp comes flying. */
  reach(): void {
    this.lumi.pose({ eyes: 'sly', mouth: 'smirk', ant: 'up', wings: 'open', hands: 'dangle' });
  }

  /** She has got a lamp for herself and lets it dangle from her fingers. */
  showOff(lamp: LampPicture): void {
    const { lumi } = this;
    lumi.held = inHerFingers(this.g.gfx, lamp);
    lumi.pose({ eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'flap', hands: 'dangle' });
  }

  /** Both hands go back to the cards. */
  letGo(): void {
    this.lumi.hands = 'cards';
    this.lumi.held = null;
    this.rest();
  }

  /** She has had enough: down on the table, asleep. */
  flop(): void {
    this.face = {};
    this.lumi.dizzy = 0;
    this.lumi.tilt(0);
    this.lumi.hands = 'arms';
    this.lumi.pose(ASLEEP);
    this.g.world.shake(1);
  }

  /** Where the voice of this part comes from, on the stage. */
  mouthOf(part: Part, towardX: number): [number, number] {
    const { lumi, g } = this;
    const at = (x: number, y: number): [number, number] => lumi.at(g.world.lumiCam, x, y);
    const left = towardX < 960;
    switch (part) {
      case 'mouth':
        return at(566, 470);
      case 'eyes':
        return left ? at(492, 400) : at(631, 396);
      case 'antennae':
        return left ? at(425, 92) : at(715, 88);
      case 'wings':
        return left ? at(250, 330) : at(890, 330);
    }
  }
}
