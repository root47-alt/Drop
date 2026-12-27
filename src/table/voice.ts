/**
 * What she says while you play. The lines are written in src/content/barks.ts.
 * Nothing ever waits for her: a line stands beside her head while the game goes on.
 */
import type { Bark, Pose } from '../content/types.ts';
import { nightText } from '../content/nights.ts';
import { TILDE } from '../engine/words.ts';
import type { Claim, Event, Part, Run } from '../rules/model.ts';
import type { CardTable } from './cardtable.ts';
import type { Step } from './steps.ts';
import { Bubble, type Side } from './voice/bubble.ts';
import { Choosing, type Planned } from './voice/choosing.ts';
import { Hands } from './voice/hands.ts';
import { showNightCard } from './voice/nightcard.ts';
import { talkInHerSleep } from './voice/sleeptalk.ts';
import './voice.css';
import './voice/nightcard.css';
import './voice/sleeptalk.css';

/** Seconds after a line in which only something big makes her speak again. */
const BREATH = 4;
/** So long she can keep quiet while you think, and so often she tells you in one night. */
const PATIENCE = 14;
const NUDGES = 2;

/** When these begin, numbers are going to count up, and she falls silent. */
const COUNTING: ReadonlySet<Event['type']> = new Set(['pair', 'switch', 'jackpot', 'to her head']);

/** The sound of her voice goes with her eyes (public/audio/manifest.json, hum). */
const HUM: Partial<Record<NonNullable<Pose['eyes']>, string>> = {
  happy: 'happy',
  sly: 'sly',
  wide: 'gasp',
  sad: 'sad',
  closed: 'sleepy',
  away: 'hmm',
  cross: 'sulk',
  half: 'curious',
};

export class Voice {
  private readonly bubble: Bubble;
  private readonly choosing: Choosing;
  private readonly hands: Hands;
  private steps: readonly Step[] = [];
  private index = 0;
  private planned: Planned | null = null;
  private lastSpoke = -Infinity;
  /** She has stayed sober and comes for the same night once more. */
  private again: boolean;
  private thinking = 0;
  private nudges = NUDGES;

  constructor(private readonly table: CardTable) {
    const { g, hud, mood, run } = table;
    this.bubble = new Bubble(g, hud.el, () => mood.mouthOf('mouth', 0));
    this.choosing = new Choosing(g.data.bags);
    this.hands = new Hands(table);
    this.again = run.again;
    g.ticks.add((dt) => this.watchYouThink(dt));
  }

  /** All steps of a choice are known before the first one is shown, so she can pick the best of them. */
  prepare(steps: readonly Step[]): void {
    const { g, lessons } = this.table;
    this.steps = steps;
    const isOutOfBreath = g.dir.now - this.lastSpoke < BREATH;
    // Whoever is about to learn something does not need small talk.
    this.planned = this.choosing.next(steps, this.again, isOutOfBreath || !!lessons.next);
    if (this.isAbout('still sober')) this.again = true;
  }

  /** A night begins: which one it is, and how her day was. */
  async announce(run: Run): Promise<void> {
    const { g, hud } = this.table;
    const { again } = this;
    this.again = false;
    this.nudges = NUDGES;
    g.dir.hold();
    const { training, arrival } = nightText({ ...run, again });
    // Watt's paper has told about her training already, but not before the very first night.
    const story = run.night ? arrival : training;
    await showNightCard(g, hud.el, { night: run.night, again, limit: run.limit, story });
  }

  private isAbout(type: Event['type']): boolean {
    return this.steps.some(({ event }) => event.type === type);
  }

  /** Right before a step is shown, and once more after the last one. */
  async before(index: number): Promise<void> {
    this.index = index;
    const event = this.steps[index]?.event;
    if (event && COUNTING.has(event.type)) this.hush();
    if (event) this.hands.before(event);
    const isHerTurn = this.planned?.at === index;
    if (isHerTurn) this.speak(this.planned!.bark);
    if (event?.type === 'she flops') {
      // Famous last words. She does not get any further.
      if (isHerTurn) await this.bubble.untilSaid();
      this.hush();
    }
    if (!event && !this.table.isPlaying) await this.saysGoodNight();
  }

  /** Nobody is playing any more, so for once there is time. After the last night the result page lets her talk. */
  private async saysGoodNight(): Promise<void> {
    const { g, hud } = this.table;
    await this.bubble.untilRead();
    if (!this.isAbout('she flops') || this.isAbout('won')) return;
    g.dir.hold();
    await talkInHerSleep(g, hud.el);
  }

  private speak({ say, write, pose }: Bark): void {
    const { g, mood } = this.table;
    const text = say ?? write;
    if (!text) return;
    const line = g.tr(text);
    this.bubble.show(
      { text: line, tongue: say ? 'say' : 'write', side: this.freeSide(!!say), dizzy: mood.level },
      () => mood.relax(this.pointing()),
    );
    this.lastSpoke = g.dir.now;
    mood.wear(pose ?? {});
    if (say) g.snd.hum(TILDE.test(line) ? 'coo' : (HUM[pose?.eyes ?? 'half'] ?? 'talk'), { vol: 0.8 });
    else g.snd.sfx('page', { vol: 0.35, rate: 1.2 });
  }

  /** She speaks on the right and writes on the left, unless her wing or an antenna is pointing there. */
  private freeSide(isSpoken: boolean): Side {
    const middle = (this.table.fan.size - 1) / 2;
    const beside = this.claims().filter(({ part }) => part === 'wings' || part === 'antennae');
    const right = beside.filter(({ card }) => card > middle).length;
    const left = beside.length - right;
    if (right !== left) return right > left ? 'left' : 'right';
    return isSpoken ? 'right' : 'left';
  }

  /** What her parts are pointing at, or will point at in a moment. */
  private claims(): readonly Omit<Claim, 'lie'>[] {
    const { g, run } = this.table;
    if (g.spot === 'table') return run.table.claims;
    const next = this.steps.slice(this.index).find(({ event }) => event.type === 'points')?.event;
    return next?.type === 'points' ? next.claims : [];
  }

  private pointing(): Part[] {
    return this.table.g.spot === 'table' ? this.claims().map(({ part }) => part) : [];
  }

  private watchYouThink(dt: number): void {
    const { g, run, lessons } = this.table;
    if (g.spot !== 'table' || lessons.isOpen) {
      this.thinking = 0;
      return;
    }
    this.thinking += dt;
    if (this.thinking < PATIENCE || !this.nudges || this.bubble.isUp) return;
    this.thinking = 0;
    this.nudges--;
    const bark = this.choosing.thinking(run);
    if (bark) this.speak(bark);
  }

  hush(): void {
    this.bubble.fold();
  }

  /** She has finished, and her words are gone. */
  untilQuiet(): Promise<void> {
    return this.table.g.dir.until(() => !this.bubble.isUp);
  }
}
