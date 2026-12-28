/**
 * The right side of the collection. Whatever you choose hangs in front of her, and she looks at it.
 * What is yours lights her up. With a thing that nobody knows it gets dark, and only her eyes are left.
 */
import type { Drawn } from '../../art/drawnmouth.ts';
import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import { damp } from '../../engine/ease.ts';
import type { Mat } from '../../engine/gfx.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { Lights } from '../../scenes/world.ts';
import { swing } from '../frame/hanglamp.ts';
import { PaperSlip } from '../frame/paperslip.ts';
import { FrameSounds } from '../frame/sounds.ts';
import { mouthBetweenRuns, paintHerMouth } from '../hermouth.ts';
import type { Sleeper } from '../sleeper.ts';
import type { Strand } from '../strand.ts';
import type { Exhibit, State } from './exhibit.ts';
import './showcase.css';

/** The lamps of the room follow the thing that hangs in front of her. Gently, however fast you go through the wall. */
class RoomLight implements Lights {
  to = 1;
  private now = 1;

  constructor(private readonly lamps: Strand) {}

  get light(): number {
    return this.lamps.light;
  }

  update(dt: number): void {
    this.now = damp(this.now, this.to, 0.09, dt);
    this.lamps.power = this.now;
    this.lamps.update(dt);
  }

  draw(view: Mat): void {
    this.lamps.draw(view);
  }
}

/** There is paper on the table, so she leans on her elbows, and both hands stay in sight. */
const AWAKE: Pose = { ant: 'calm', wings: 'open', body: 'sit', hands: 'chin' };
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
/** Closer than this to her place she no longer passes under anything. In pixels of the stage. */
const ALMOST_THERE = 24;

export class Showcase {
  readonly el = h('div.co-show');
  private readonly hook = h('div.co-hook');
  private readonly slip = new PaperSlip();
  private readonly room: RoomLight;
  private readonly sounds: FrameSounds;
  private state: State | 'asleep' | 'trying on' | null = null;

  constructor(
    private readonly g: Game,
    private readonly sleeper: Sleeper,
    lamps: Strand,
  ) {
    this.room = new RoomLight(lamps);
    g.world.strand = this.room;
    this.sounds = new FrameSounds(g.snd);
    this.el.append(this.slip.el, this.hook);
    paintHerMouth(g, mouthBetweenRuns(g));
  }

  /** On the way from the title she moves aside for the wall. Whatever hangs already would pass over her eyes, so it waits above. */
  async waitForHer(): Promise<void> {
    const { dir, world } = this.g;
    const { x } = world.cam;
    this.hook.classList.add('above');
    await dir.until(() => Math.abs(x.to - x.x) < ALMOST_THERE);
    this.hook.classList.remove('above');
  }

  show({ state, things, lines, look, open }: Exhibit): void {
    this.hook.replaceChildren(...things);
    this.hook.classList.toggle('opens', !!open);
    this.hook.onclick = open ?? null;
    things.forEach((thing, nth) => {
      thing.style.left = `${(nth - (things.length - 1) / 2) * APART}px`;
      comeDown(thing);
    });
    if (lines) this.slip.write(...lines);
    this.sheReacts(state, look);
  }

  /** You flick against it: it swings, and she jumps a little. */
  touch(isLamp = false): void {
    this.sounds.flicks(isLamp);
    this.g.world.lumi.jump(0.25);
    for (const thing of this.hook.children) swing(thing as HTMLElement, 4);
  }

  private sheReacts(state: State, look?: Pose): void {
    const { lumi } = this.g.world;
    const { light, pose } = MOODS[state];
    if (this.state === 'asleep' || this.state === 'trying on') this.wakeHer();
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
    this.g.world.lumi.pose({ wings: 'fold' }); // For open wings the room would move aside with every sentence.
    this.sleeper.fallAsleep();
  }

  private wakeHer(): void {
    const { g, sleeper } = this;
    this.el.classList.remove('without-paper');
    g.ui.hush();
    paintHerMouth(g, mouthBetweenRuns(g));
    if (this.state !== 'asleep') return;
    sleeper.wakeUp();
    g.snd.ambience('room');
  }

  /** A mouth that you have drawn for her, or her own lipstick (null). She is proud of every single one. */
  tryOn(mouth: Drawn | null, lines: HTMLElement[]): void {
    const { g } = this;
    this.wakeHer();
    this.state = 'trying on';
    this.room.to = MOODS.yours.light;
    this.hook.replaceChildren();
    this.slip.write(...lines);
    g.world.lumi.gaze = { x: 0, y: 0 };
    g.world.lumi.pose({ ...AWAKE, eyes: 'happy', mouth: 'smile', ant: 'up' });
    paintHerMouth(g, mouth);
  }

  /** She shuts her eyes and waits for the lipstick. */
  waitForAnotherMouth(lines: HTMLElement[]): void {
    this.tryOn(null, lines);
    this.g.world.lumi.pose({ ...AWAKE, eyes: 'closed', mouth: 'none', ant: 'up' });
  }

  /** From now on it is hers. */
  keepOn(mouth: Drawn | null, lines: HTMLElement[]): void {
    this.tryOn(mouth, lines);
    this.sounds.lipstick();
    this.g.world.lumi.pose({
      ...AWAKE,
      eyes: 'happy',
      mouth: 'laugh',
      ant: 'up',
      wings: 'flap',
      hands: 'heart',
    });
  }
}

/** It is let down on its cord and swings for a moment: away from her first, and never as far as her eyes. */
function comeDown(thing: HTMLElement): void {
  const at = (turn: number, y = 0): Keyframe => ({ transform: `translateY(${y}px) rotate(${turn}deg)` });
  thing.animate([at(0, -70), at(3), at(-1.5), at(0.7), at(0)], {
    duration: 900,
    easing: 'cubic-bezier(.3,.9,.5,1)',
  });
}
