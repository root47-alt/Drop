/**
 * The right side of the collection. Whatever you choose hangs in front of her, and she looks at it.
 * What is yours lights her up. With a thing that nobody knows it gets dark, and only her eyes are left.
 */
import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import { damp } from '../../engine/ease.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { Drawn } from '../../game/run.ts';
import type { Lights } from '../../scenes/world.ts';
import { swing } from '../frame/hanglamp.ts';
import { PaperSlip } from '../frame/paperslip.ts';
import { FrameSounds } from '../frame/sounds.ts';
import type { Sleeper } from '../sleeper.ts';
import type { Exhibit, State } from './exhibit.ts';
import './showcase.css';

/** The light of the room, made by the thing that hangs in front of her. It changes gently, however fast you go through the lamps. */
class LightOfTheThing implements Lights {
  light = 0.5;
  to = 0.5;

  update(dt: number): void {
    this.light = damp(this.light, this.to, 0.09, dt);
  }

  draw(): void {}
}

const AWAKE: Pose = { ant: 'calm', wings: 'open', body: 'lean', hands: 'arms' };
const MOODS: Record<State, { light: number; pose: Pose }> = {
  yours: { light: 0.9, pose: { ...AWAKE, eyes: 'wide', mouth: 'smile', ant: 'up' } },
  seen: { light: 0.36, pose: { ...AWAKE, eyes: 'half', mouth: 'pout', ant: 'droop' } },
  unknown: { light: 0.04, pose: { ...AWAKE, eyes: 'sly', mouth: 'grin', ant: 'twitch' } },
};
const LIGHT_ASLEEP = 0.6;
/** Where she looks when something hangs there. */
const AT_THE_HOOK = { x: -0.95, y: -0.2 };
/** Between two things that hang next to each other. */
const APART = 176;

export class Showcase {
  readonly el = h('div.co-show');
  private readonly hook = h('div.co-hook');
  private readonly slip = new PaperSlip();
  private readonly room = new LightOfTheThing();
  private readonly sounds: FrameSounds;
  private state: State | 'asleep' | null = null;

  constructor(
    private readonly g: Game,
    private readonly sleeper: Sleeper,
  ) {
    g.world.strand = this.room;
    this.sounds = new FrameSounds(g.snd);
    this.el.append(this.slip.el, this.hook);
  }

  show({ state, things, lines, look }: Exhibit): void {
    this.hook.replaceChildren(...things);
    things.forEach((thing, nth) => {
      thing.style.left = `${(nth - (things.length - 1) / 2) * APART}px`;
      comeDown(thing, nth);
    });
    if (lines) this.slip.write(...lines);
    this.sheReacts(state, look);
  }

  /** You flick against it: it swings, and she jumps a little. */
  touch(isLamp = false): void {
    this.sounds.flicks(isLamp);
    this.g.world.lumi.jump(0.25);
    for (const thing of this.hook.children) swing(thing as HTMLElement, 7);
  }

  private sheReacts(state: State, look?: Pose): void {
    const { lumi } = this.g.world;
    const { light, pose } = MOODS[state];
    if (this.state === 'asleep' || lumi.drawn) this.wakeHer();
    this.state = state;
    this.room.to = light;
    lumi.gaze = state === 'unknown' ? null : AT_THE_HOOK;
    lumi.pose({ ...pose, ...look });
  }

  // ------------------------------------------------------------------ the page about her

  /** She sleeps on the table, and what she says is written on it in front of her. Null: she keeps it to herself. */
  talkInHerSleep(words: T | null): void {
    const { g, sleeper } = this;
    if (this.state !== 'asleep') this.putHerToSleep();
    if (!words) return g.ui.hush();
    sleeper.stir();
    g.ui.put('writing', words);
    g.snd.hum('sleepy', { vol: 0.5 });
  }

  private putHerToSleep(): void {
    this.state = 'asleep';
    this.room.to = LIGHT_ASLEEP;
    this.hook.replaceChildren();
    this.el.classList.add('without-paper');
    this.sleeper.fallAsleep();
  }

  private wakeHer(): void {
    const { g, sleeper } = this;
    this.el.classList.remove('without-paper');
    g.ui.hush();
    g.world.lumi.drawn = null;
    if (this.state !== 'asleep') return;
    sleeper.wakeUp();
    g.snd.ambience('room');
  }

  /** A mouth that somebody drew for her. She is proud of every single one. */
  wearMouth(mouth: Drawn): void {
    const { lumi } = this.g.world;
    this.wakeHer();
    this.state = null;
    this.room.to = 0.9;
    this.hook.replaceChildren();
    this.el.classList.add('without-paper');
    lumi.gaze = { x: 0, y: 0 };
    lumi.pose({ ...AWAKE, eyes: 'happy', mouth: 'smile', ant: 'up' });
    lumi.drawn = mouth;
    lumi.redraw();
  }
}

/** It is let down on its cord and swings for a moment. */
function comeDown(thing: HTMLElement, nth: number): void {
  const at = (turn: number, y = 0): Keyframe => ({ transform: `translateY(${y}px) rotate(${turn}deg)` });
  const side = nth % 2 ? -1 : 1;
  thing.animate([at(0, -70), at(3 * side), at(-2 * side), at(side), at(0)], {
    duration: 900,
    easing: 'cubic-bezier(.3,.9,.5,1)',
  });
}
