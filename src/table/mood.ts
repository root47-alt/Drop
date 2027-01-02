/** Her face and her hands at the table: the more light in her head, the dizzier she gets. And what each part does while it speaks. */
import { pieceOfCord } from '../art/dangling.ts';
import type { Held } from '../art/lumi.ts';
import type { Pose } from '../content/types.ts';
import type { Gfx, Tex } from '../engine/gfx.ts';
import type { Game } from '../game.ts';
import { PARTS, type Part } from '../rules/model.ts';
import { ASLEEP, NERVOUS, SILENT, STAGES, levelOf, type Stage } from './faces.ts';
import type { LampPicture } from './lampart.ts';

/** Lamps are painted for the stage; in her hand they are measured in units of her drawing. */
const HELD_SIZE = 1;
/** A lamp that dangles by its cord from her hand. With a `glow` it burns. */
export const inHerFingers = (gfx: Gfx, { tex, w, h, light }: LampPicture, glow?: Tex): Held => ({
  ...{ tex, w: w * HELD_SIZE, h: h * HELD_SIZE, ax: 0.5, ay: 0.04 },
  cord: pieceOfCord(gfx),
  light: glow && { glow, colour: light },
});

/** Where she looks instead of at you: at her lamps, at the wall over there. Never at a card. */
const ASIDE = [
  { x: -1.1, y: -1.2 },
  { x: 1.2, y: -0.9 },
  { x: 1.4, y: 0.1 },
] as const;
const GLANCE_MS = 420;
/** With a lamp in her hand: she has helped herself, or you have given it to her. */
const PROUD: Pose = { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'flap', hands: 'dangle' };
const TOUCHED: Pose = { eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'flap', hands: 'dangle', blush: 1 };
/** Your letter between her fingers: nobody has ever written to her. */
const WRITTEN_TO: Pose = {
  eyes: 'fluster',
  mouth: 'wobble',
  ant: 'up',
  wings: 'flap',
  hands: 'dangle',
  blush: 1,
};
/** A finger in each ear: whatever you would like to say, she does not hear it. */
const SINGING: Pose = { eyes: 'closed', mouth: 'open', ant: 'flat', wings: 'open', hands: 'ears' };
/** In the dark her eyes are nearly all one sees of her. So she does not shut them, not even for a laugh. */
const IN_THE_DARK: Partial<Record<NonNullable<Pose['eyes']>, Pose['eyes']>> = { happy: 'sly', closed: 'sly' };

export class Mood {
  private stage: Stage = STAGES[0];
  /** The face that goes with what she is saying or feeling just now. It wins over every other one. */
  private face: Pose = {};
  /** Tonight this part of her does not move, whatever she says or feels. */
  private frozen: Pose = {};
  /** She has nothing but lies left, and it shows. */
  isNervous = false;
  /** The power is gone. */
  isInTheDark = false;
  /** What she has just got dangles from her fingers. */
  private isShowingOff = false;
  /** With a finger in each ear. She puts them back as soon as she has finished talking. */
  private isSinging = false;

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
    if (this.isSinging) return SINGING;
    return this.isNervous ? { ...this.stage.pose, ...NERVOUS } : this.stage.pose;
  }

  private look(pose: Pose): void {
    const { hands: wish, ...face } = { ...this.withOpenEyes({ ...pose, ...this.face }), ...this.frozen };
    const hands = this.handsFor(wish);
    this.lumi.pose(hands ? { ...face, hands } : face);
  }

  private withOpenEyes(pose: Pose): Pose {
    const open = this.isInTheDark && pose.eyes && IN_THE_DARK[pose.eyes];
    return open ? { ...pose, eyes: open } : pose;
  }

  /** While she shows off what she has got, her hands go on holding it, whatever they would like to do. */
  private handsFor(wish: Pose['hands']): Pose['hands'] {
    if (this.lumi.hands === 'cards') return undefined;
    if (this.isShowingOff) return 'dangle';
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
    const { eyes, mouth, ant, wings, hands } = this.ordinary;
    this.look({
      ...(!pointing.includes('eyes') && { eyes }),
      ...(!pointing.includes('mouth') && { mouth }),
      ...(!pointing.includes('antennae') && { ant }),
      ...(!pointing.includes('wings') && { wings }),
      ...(hands && { hands }),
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

  /** She sings until she has had enough of it, and only stops for what she has to say herself. */
  sing(on: boolean): void {
    this.isSinging = on;
    this.rest();
    if (on) this.lumi.rock();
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

  /** Somebody gives her something! She cannot take her eyes off it, until she rests again. */
  marvel(at: readonly [x: number, y: number]): void {
    this.look({ eyes: 'wide', mouth: 'open', ant: 'up', wings: 'flap' });
    this.lumi.flutter(1);
    this.watch(at);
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
    this.lumi.held = null;
    this.lumi.pose({ eyes: 'sly', mouth: 'smirk', ant: 'up', wings: 'open', hands: 'dangle' });
  }

  /** You give her something. Nobody ever does that. */
  isSurprised(): void {
    this.isSinging = false;
    this.lumi.held = null;
    this.lumi.pose({ eyes: 'wide', mouth: 'open', ant: 'up', wings: 'open', hands: 'dangle' });
  }

  /** She has got a lamp for herself and lets it dangle from her fingers. */
  showOff(lamp: LampPicture, how: 'a present' | 'taken'): void {
    const { lumi } = this;
    this.isShowingOff = true;
    const isBurning = how === 'a present';
    lumi.held = inHerFingers(this.g.gfx, lamp, isBurning ? this.g.world.art.glow : undefined);
    lumi.pose(this.withOpenEyes(isBurning ? TOUCHED : PROUD));
  }

  /** She has got a letter and cannot take her eyes off it. */
  reads(letter: Held, at: readonly [x: number, y: number]): void {
    this.isShowingOff = true;
    this.lumi.held = letter;
    this.lumi.pose(WRITTEN_TO);
    this.watch(at);
  }

  /** Both hands go back to the cards. What she holds leaves the picture together with the hand. */
  letGo(): void {
    this.isShowingOff = false;
    this.watch(null);
    this.lumi.hands = 'cards';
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
