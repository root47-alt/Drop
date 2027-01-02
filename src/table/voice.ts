/**
 * What she says while you play. The lines are written in src/content/barks.ts.
 * Nothing ever waits for her: a line stands beside her head while the game goes on.
 */
import type { Bark, Pose } from '../content/types.ts';
import { nightText, type NightText } from '../content/nights.ts';
import { GREETINGS, JUST_CARDS } from '../content/justcards.ts';
import { SHOP } from '../content/shop.ts';
import { TABLE } from '../content/table.ts';
import type { T } from '../engine/i18n.ts';
import { TILDE } from '../engine/words.ts';
import type { Event, Run } from '../rules/model.ts';
import { rankFrom } from '../rules/ranks.ts';
import type { CardTable } from './cardtable.ts';
import { recordBefore } from './explosion.ts';
import { wantsScenes } from './scenes.ts';
import type { Step } from './steps.ts';
import { isVisitDue } from './visit.ts';
import { Bubble } from './voice/bubble.ts';
import type { Side } from './voice/bubbleart.ts';
import { Choosing, type Planned } from './voice/choosing.ts';
import { Hands } from './voice/hands.ts';
import { Idling, type Idle } from './voice/idling.ts';
import { roomFor, withRoomForWords, type Pointing, type Room } from './voice/room.ts';
import { talkInHerSleep } from './voice/sleeptalk.ts';
import './voice.css';

/** Seconds after a line in which only something big makes her speak again. */
const BREATH = 4;
/** After a lost run the bill lies on the left side of the page. */

/** When these begin she falls silent: numbers are going to count up, the lights go out, or you have answered her. */
const SILENCING: ReadonlySet<Event['type']> = new Set([
  'pair',
  'blackout',
  'word',
  'switch',
  'jackpot',
  'to her head',
]);

/** When your letter speaks for you, you have said nothing, and she is still talking about the letter. */
const silencesHer = (event: Event): boolean =>
  SILENCING.has(event.type) && !(event.type === 'word' && event.word === null);

/** First she takes what there is to take. Then whoever shows it asks her to speak (moments/sober.ts, gift.ts, letter.ts). */
const isAskedToSpeak = (event: Event): boolean =>
  event.type === 'still sober' ||
  event.type === 'gift' ||
  (event.type === 'trick' && event.trick === 'letter');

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
  /** What she notices while you choose nothing. */
  readonly idling: Idling;
  private steps: readonly Step[] = [];
  private index = 0;
  private planned: Planned | null = null;
  private lastSpoke = -Infinity;
  /** She has stayed awake and comes for the same night once more. */
  private again: boolean;
  /** A scene brings her in before this night begins, and in there she says hello (visit.ts). */
  private hasAnEntrance = false;

  constructor(private readonly table: CardTable) {
    const { g, hud, mood, run } = table;
    this.bubble = new Bubble(g, hud.el, () => mood.mouthOf('mouth', 0));
    this.choosing = new Choosing(g.data.bags);
    this.hands = new Hands(table);
    this.again = run.again;
    const isSpeaking = (): boolean => this.bubble.isUp;
    this.idling = new Idling(table, isSpeaking, (about) => this.speaksMeanwhile(about));
  }

  /** All steps of a choice are known before the first one is shown, so she can pick the best of them. */
  prepare(steps: readonly Step[]): void {
    const { g, lessons } = this.table;
    this.steps = steps;
    this.idling.end();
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
    if (!night || this.hasAnEntrance) return null;
    if (!this.tellsHerStory) return this.table.g.bag('just cards.hello', GREETINGS) ?? null;
    return nightText({ ...night, again: this.again }).hello;
  }

  /** Whoever wants nothing but the cards hears nothing about her days, and nothing in her sleep. */
  private get tellsHerStory(): boolean {
    const { g, run } = this.table;
    return wantsScenes(run, g.data.settings);
  }

  /** A night begins. How her day was, and whether it is the same night once more, because she has stayed awake. */
  startNight(run: Run): { again: boolean; story: T[]; sound?: NightText['sound'] } {
    const { again } = this;
    this.again = false;
    this.idling.startNight();
    this.hands.welcome(run, this.hasAnEntrance);
    if (!this.tellsHerStory) return { again, story: again ? [] : whatYouLightUp(run) };
    const { training, arrival, sound } = nightText({ ...run, again });
    // Before the very first night there was no paper at Watt's that has told about her training.
    const isBeginning = run.night === 0 && !again;
    if (isBeginning) return { again, story: run.gentle ? [TABLE.theGoal] : [SHOP.trainedWith, training] };
    return { again, story: [arrival], sound };
  }

  private isAbout(type: Event['type']): boolean {
    return this.steps.some(({ event }) => event.type === type);
  }

  /** Right before a step is shown, and once more after the last one. */
  async before(index: number): Promise<void> {
    this.index = index;
    const event = this.steps[index]?.event;
    if (event && silencesHer(event)) this.hush();
    if (event) this.hands.before(event);
    const isHerTurn = this.planned?.at === index;
    if (isHerTurn && !(event && isAskedToSpeak(event))) this.speak(this.planned!.bark);
    if (event?.type === 'she flops') {
      // Famous last words. She does not get any further.
      if (isHerTurn) await this.bubble.untilSaid();
      this.hush();
    }
    if (!event && !this.table.isPlaying) await this.saysGoodNight();
  }

  /** The show of a step has come to the place where she has something to say, and waits until it is said, or even read. */
  async sayIt(until: 'said' | 'read' = 'read'): Promise<void> {
    if (this.planned?.at === this.index) this.speak(this.planned.bark);
    await (until === 'said' ? this.bubble.untilSaid() : this.bubble.untilRead());
  }

  /** Nobody is playing any more, so for once there is time. */
  private async saysGoodNight(): Promise<void> {
    await this.bubble.untilRead();
    if (this.isAbout('still sober')) await this.table.lessons.tell('fuse');
    const flop = this.steps.map(({ event }) => event).find((event) => event.type === 'she flops');
    if (!flop || !this.tellsHerStory) return;
    this.table.g.dir.hold();
    const { lessons } = this.table;
    lessons.explain('sleep');
    await talkInHerSleep(this.table, flop);
    lessons.finish();
    this.table.onChoice([]); // What she says in her sleep counts for a deed as well.
  }

  private speak(bark: Bark): void {
    const { g, mood, sounds } = this.table;
    const { say, write, pose = {} } = bark;
    const face = withRoomForWords(pose);
    const text = say ?? write;
    if (!text) return;
    const line = g.tr(text);
    const tongue = say ? 'say' : 'write';
    this.bubble.show({ text: line, tongue, room: this.roomOf(bark), dizzy: mood.level }, () =>
      mood.relax(g.spot === 'table' ? this.pointing().cards.map(({ part }) => part) : []),
    );
    this.lastSpoke = g.dir.now;
    mood.wear(face);
    if (say) sounds.hum(TILDE.test(line) ? 'coo' : (HUM[face.eyes ?? 'half'] ?? 'talk'), 0.6);
    else g.snd.sfx('page', { vol: 0.35, rate: 1.2 });
  }

  private roomOf({ say, pose = {} }: Bark): Room {
    const { hands } = this.table.g.world.lumi;
    return roomFor(say ? 'say' : 'write', {
      ...this.pointing(),
      hands: hands === 'cards' ? undefined : withRoomForWords(pose).hands,
      paper: this.paper,
    });
  }

  /** Where her words will stand as soon as everything has been counted. Null: she has nothing to say about it. */
  get nextSide(): Side | null {
    const { planned, index } = this;
    return planned && planned.at > index ? this.roomOf(planned.bark).side : null;
  }

  /** She talks on while the bill is printed, high enough that no paper has to wait for her. Her face stays as it is. */
  gloats(page: HTMLElement, bark: Bark): void {
    this.onThePage(page, bark, { place: 'above the papers', stays: false });
  }

  /** Her last word. It belongs to the page, and leaves with it. */
  hasTheLastWord(page: HTMLElement, bark: Bark): void {
    this.onThePage(page, bark, { place: 'beside her lips', stays: true });
  }

  private onThePage(
    page: HTMLElement,
    { say, write }: Bark,
    { place, stays }: Pick<Room, 'place'> & { stays: boolean },
  ): void {
    const text = this.table.g.tr((say ?? write)!);
    const tongue = say ? 'say' : 'write';
    this.bubble.show({ text, tongue, room: { side: 'right', place }, dizzy: 0, stays }, () => {}, page);
  }

  /** The side of the table where a paper lies just now: about the rule of the first night (moments/nightcard.ts), about a lamp or a trick (tips.ts), or a lesson that you may still be reading. */
  private get paper(): Pointing['paper'] {
    const { hud, lessons } = this.table;
    if (hud.el.querySelector('.tb-tonight')) return 'left';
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

  /** The light of a whole round leaves the table, and she sees it coming. `gain`: in parts of what she can take. */
  feels(gain: number): void {
    this.hands.feel(gain);
  }

  private speaksMeanwhile(about: Idle): void {
    const bark = this.choosing.meanwhile(about, this.table.run);
    if (bark) this.speak(bark);
  }

  /** You may read her words in peace, or hurry them with a click. Then they are gone. */
  async untilRead(): Promise<void> {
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

/** Without an end there has to be something else to play for: every second night your light is enough for something bigger. */
function whatYouLightUp({ justCards, night }: Run): T[] {
  const rank = justCards && rankFrom(night + 1);
  return rank ? [JUST_CARDS.tonight, rank.name] : [];
}
