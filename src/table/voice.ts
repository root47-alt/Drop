/**
 * What she says while you play. The lines are written in src/content/barks.ts.
 * Nothing ever waits for her: a line stands beside her head while the game goes on.
 */
import type { Bark, Pose } from '../content/types.ts';
import { nightText, type NightText } from '../content/nights.ts';
import { SHOP } from '../content/shop.ts';
import type { T } from '../engine/i18n.ts';
import { TILDE } from '../engine/words.ts';
import type { Event, Run } from '../rules/model.ts';
import type { CardTable } from './cardtable.ts';
import { recordBefore } from './explosion.ts';
import type { Step } from './steps.ts';
import { isVisitDue } from './visit.ts';
import { Bubble } from './voice/bubble.ts';
import { Choosing, type Planned } from './voice/choosing.ts';
import { Hands } from './voice/hands.ts';
import { roomFor, withRoomForWords, type Pointing, type Room } from './voice/room.ts';
import { talkInHerSleep } from './voice/sleeptalk.ts';
import './voice.css';

/** Seconds after a line in which only something big makes her speak again. */
const BREATH = 4;
/** So long she can keep quiet while you think, and so often she tells you in one night. */
const PATIENCE = 14;
const NUDGES = 2;
/** What you can play with instead of choosing a card: with her, with your lamps, and with the switch while it is locked. */
type Toy = 'poked' | 'flicked' | 'locked';
/** Once is an accident. The third time she has something to say about it. */
const TEMPER = 3;

/** After a lost run the bill lies on the left side of the page. */
const BESIDE_THE_BILL: Room = { side: 'right', isTight: false };

/** When these begin she falls silent: numbers are going to count up, or the lights go out. */
const SILENT: ReadonlySet<Event['type']> = new Set(['pair', 'blackout', 'switch', 'jackpot', 'to her head']);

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
  /** She has stayed awake and comes for the same night once more. */
  private again: boolean;
  /** A scene brings her in before this night begins, and in there she says hello (visit.ts). */
  private hasAnEntrance = false;
  private thinking = 0;
  private nudges = NUDGES;
  /** So often you have played with something since your last card, or since she said something about it. */
  private played = 0;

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
    this.played = 0;
    const isOutOfBreath = g.dir.now - this.lastSpoke < BREATH;
    // Whoever is about to learn something does not need small talk.
    const isQuiet = isOutOfBreath || !!lessons.next;
    // What you buy has no steps: nothing of it is shown on the table.
    const record = steps.length ? recordBefore(g.data.profile, steps[0].run) : Infinity;
    this.planned = this.choosing.next(steps, this.greeting(), isQuiet, record);
    if (this.isAbout('still sober')) this.again = true;
  }

  /** The first thing she says tonight, if a night begins now and no scene has done it for her. */
  private greeting(): T | null {
    const night = this.steps.find(({ event }) => event.type === 'night')?.run;
    this.hasAnEntrance = !!night && isVisitDue(this.table, night.night);
    return night && !this.hasAnEntrance ? nightText({ ...night, again: this.again }).hello : null;
  }

  /** A night begins. How her day was, and whether it is the same night once more, because she has stayed awake. */
  startNight(run: Run): { again: boolean; story: T[]; sound?: NightText['sound'] } {
    const { again } = this;
    this.again = false;
    this.nudges = NUDGES;
    this.hands.welcome(this.hasAnEntrance);
    const { training, arrival, sound } = nightText({ ...run, again });
    // Before the very first night there was no paper at Watt's that has told about her training.
    const isBeginning = run.night === 0 && !again;
    return isBeginning ? { again, story: [SHOP.trainedWith, training] } : { again, story: [arrival], sound };
  }

  private isAbout(type: Event['type']): boolean {
    return this.steps.some(({ event }) => event.type === type);
  }

  /** Right before a step is shown, and once more after the last one. */
  async before(index: number): Promise<void> {
    this.index = index;
    const event = this.steps[index]?.event;
    if (event && SILENT.has(event.type)) this.hush();
    if (event) this.hands.before(event);
    const isHerTurn = this.planned?.at === index;
    // First she takes her lamp. Then she is asked to speak (moments/sober.ts).
    if (isHerTurn && event?.type !== 'still sober') this.speak(this.planned!.bark);
    if (event?.type === 'she flops') {
      // Famous last words. She does not get any further.
      if (isHerTurn) await this.bubble.untilSaid();
      this.hush();
    }
    if (!event && !this.table.isPlaying) await this.saysGoodNight();
  }

  /** The show of a step has come to the place where she has something to say, and waits for her. */
  async sayIt(): Promise<void> {
    if (this.planned) this.speak(this.planned.bark);
    await this.bubble.untilRead();
  }

  /** Nobody is playing any more, so for once there is time. */
  private async saysGoodNight(): Promise<void> {
    await this.bubble.untilRead();
    if (this.isAbout('still sober')) await this.table.lessons.tell('fuse');
    const flop = this.steps.map(({ event }) => event).find((event) => event.type === 'she flops');
    if (!flop) return;
    this.table.g.dir.hold();
    const { lessons } = this.table;
    lessons.explain('sleep');
    await talkInHerSleep(this.table, flop);
    lessons.finish();
  }

  private speak({ say, write, pose = {} }: Bark): void {
    const { g, mood, sounds } = this.table;
    const face = withRoomForWords(pose);
    const text = say ?? write;
    if (!text) return;
    const line = g.tr(text);
    const tongue = say ? 'say' : 'write';
    const hands = g.world.lumi.hands === 'cards' ? undefined : face.hands;
    const room = roomFor(tongue, { ...this.pointing(), hands, paper: this.paper });
    this.bubble.show({ text: line, tongue, room, dizzy: mood.level }, () =>
      mood.relax(g.spot === 'table' ? this.pointing().cards.map(({ part }) => part) : []),
    );
    this.lastSpoke = g.dir.now;
    mood.wear(face);
    if (say) sounds.hum(TILDE.test(line) ? 'coo' : (HUM[face.eyes ?? 'half'] ?? 'talk'), 0.6);
    else g.snd.sfx('page', { vol: 0.35, rate: 1.2 });
  }

  /** She has won the whole run, and talks on in the dark. Her face stays as it is: her eyes are the only light there. */
  gloats(page: HTMLElement, { say, write }: Bark): void {
    const text = this.table.g.tr((say ?? write)!);
    this.bubble.show(
      { text, tongue: say ? 'say' : 'write', room: BESIDE_THE_BILL, dizzy: 0 },
      () => {},
      page,
    );
  }

  /** The side of the table where a paper lies just now: about a lamp or a trick (tips.ts), or a lesson that you may still be reading. */
  private get paper(): Pointing['paper'] {
    const { hud, lessons } = this.table;
    const paper = hud.el.querySelector('.tb-tip');
    return paper ? (paper.matches('.left') ? 'left' : 'right') : lessons.side;
  }

  /** What her parts are pointing at, or will point at in a moment. */
  private pointing(): Pointing {
    const { g, fan, run } = this.table;
    if (g.spot === 'table') {
      const { claims, wordClaims } = run.table;
      const words = run.phase === 'word' ? wordClaims.map(({ word }) => word) : [];
      return { cards: claims, fan: fan.size, words };
    }
    const pointing: Pointing = { cards: [], fan: fan.size, words: [] };
    for (const { event } of this.steps.slice(this.index)) {
      if (event.type === 'points') return { ...pointing, cards: event.claims };
      if (event.type === 'words') return { ...pointing, words: event.claims.map(({ word }) => word) };
    }
    // You have paid a part of her: the two words still stand there, with one tag more.
    if (run.phase === 'word') return { ...pointing, words: run.table.wordClaims.map(({ word }) => word) };
    return pointing;
  }

  private watchYouThink(dt: number): void {
    const { g, lessons } = this.table;
    if (g.spot !== 'table' || lessons.isOpen) {
      this.thinking = 0;
      return;
    }
    this.thinking += dt;
    if (this.thinking < PATIENCE || !this.nudges || this.bubble.isUp) return;
    this.thinking = 0;
    this.nudges--;
    this.speaksMeanwhile('thinking');
  }

  /** The light of a whole round leaves the table, and she sees it coming. `gain`: in parts of what she can take. */
  feels(gain: number): void {
    this.hands.feel(gain);
  }

  /** You are playing with something. */
  notices(toy: Toy): void {
    const { lessons, run } = this.table;
    const isBusy = this.bubble.isUp || lessons.isOpen || run.phase !== 'card';
    if (isBusy || ++this.played < TEMPER) return;
    this.played = 0;
    this.thinking = 0;
    this.speaksMeanwhile(toy);
  }

  private speaksMeanwhile(topic: Toy | 'thinking'): void {
    const bark = this.choosing.meanwhile(topic, this.table.run);
    if (bark) this.speak(bark);
  }

  /** Papers are going to hang where her words stand. First you may read them, and a click hurries. */
  async makesRoom(): Promise<void> {
    await this.bubble.untilRead();
    this.hush();
  }

  hush(): void {
    this.bubble.fold();
  }

  /** Her last word is there, and one can get the joke. */
  untilSaid(): Promise<void> {
    return this.bubble.untilSaid();
  }

  /** She has finished, and her words are gone. */
  untilQuiet(): Promise<void> {
    return this.table.g.dir.until(() => !this.bubble.isUp);
  }
}
