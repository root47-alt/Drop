/** The card table: her fan, your pictures, the lamps and the numbers. It shows a run and hands your choices to it. */
import type { Game } from '../game.ts';
import { canTalk } from '../rules/claims.ts';
import type { Choice, Run } from '../rules/model.ts';
import { askForChoice } from './asking.ts';
import { CirclingLights } from './circling.ts';
import { Fan } from './fan.ts';
import { GoFaster } from './hud/faster.ts';
import { Hud } from './hud/hud.ts';
import { loadLamps } from './lampart.ts';
import { Lessons } from './lessons.ts';
import { stopsHerEars } from './moments/ears.ts';
import { Mood } from './mood.ts';
import { Pace } from './pace.ts';
import { Partners } from './partners.ts';
import { Release } from './release.ts';
import { showStep } from './show.ts';
import { Signs } from './signs.ts';
import { Sleeper } from './sleeper.ts';
import { TableSounds } from './sounds.ts';
import { playInSteps, type Step } from './steps.ts';
import { Strand } from './strand.ts';
import { TagPictures } from './tags.ts';
import { HeadTube } from './tube.ts';
import { Voice } from './voice.ts';
import type { Place } from './ways.ts';
import { WordBubbles } from './wordbubbles.ts';

/** She sits a little further away than in the short scenes, so that the string and the tube have room. */
const CAMERA = { x: 0, y: -18, zoom: 0.95 } as const;
/** Above her hair in the picture of her sleep (sleeper.ts). */
const OVER_HER_SLEEPING_HEAD: Place = [868, 232];

export class CardTable {
  readonly fan: Fan;
  readonly hud: Hud;
  readonly partners: Partners;
  readonly mood: Mood;
  readonly sounds: TableSounds;
  readonly voice: Voice;
  readonly lessons: Lessons;
  readonly words: WordBubbles;
  readonly signs: Signs;
  readonly pace = new Pace();
  /** Your trick has just been used on this card. Keys and pads go on from there. */
  trickOn: number | null = null;
  readonly release = new Release(this);
  readonly goFaster: GoFaster;
  /** Who decides: you, or a robot that tests the table. */
  choose: (table: CardTable) => Promise<Choice> = askForChoice;
  /** Whoever keeps the books of the player hears of every choice, once it has been shown. */
  onChoice: (steps: readonly Step[]) => void = () => {};

  private constructor(
    readonly g: Game,
    readonly run: Run,
    readonly strand: Strand,
    private readonly tube: HeadTube,
    readonly circling: CirclingLights,
    readonly sleeper: Sleeper,
  ) {
    this.sounds = new TableSounds(g.snd, run);
    const tags = new TagPictures(g.gfx);
    this.fan = new Fan(g, tags, this.sounds);
    this.words = new WordBubbles(g, tags);
    this.hud = new Hud(g, tube);
    this.hud.el.append(this.words.el);
    this.partners = new Partners(g, this.hud.labels, this.sounds);
    this.mood = new Mood(g);
    this.signs = new Signs(this);
    this.voice = new Voice(this);
    this.lessons = new Lessons(this);
    this.goFaster = new GoFaster(g, this.hud.el);
  }

  static async open(g: Game, run: Run): Promise<CardTable> {
    const [pictures, sleeper] = await Promise.all([loadLamps(g.gfx), Sleeper.load(g)]);
    const strand = new Strand(g.gfx, g.world.art, pictures);
    const tube = new HeadTube(g.gfx);
    const circling = lightsOverHerHead(g, strand);
    hangUp(g, strand, tube, circling);
    g.world.chair = CAMERA;
    g.world.sitBack(true);
    const table = new CardTable(g, run, strand, tube, circling, sleeper);
    if (import.meta.env.DEV) Object.assign(window, { __table: table });
    return table;
  }

  /** The whole table as the run is now, without any show. */
  restore(): void {
    const { run, strand, fan, partners, hud, mood, sleeper } = this;
    sleeper.wakeUp();
    strand.show(run);
    hud.show(run);
    hud.el.classList.remove('gone');
    hud.layOut();
    mood.show(run.head, run.limit);
    this.g.world.lumi.hands = 'cards';
    fan.lay(run.table.fan);
    partners.lay(run);
    if (run.phase === 'word') this.restoreWords();
    else if (run.phase === 'card') this.restoreTags();
    this.signs.show(run);
    if (this.isPlaying) this.sounds.play(mood.level); // in Watt's back room there is a radio
  }

  /** The run is over: only she and her lamps are left. The papers come back with the next night. */
  showOnlyHer(): void {
    this.strand.show(this.run);
    this.signs.rest();
    this.hud.el.classList.add('gone');
  }

  /** Switches the power of the whole room: 1 on, 0 off. */
  power(power: number): void {
    this.strand.power = power;
    this.tube.power = power;
    this.mood.isInTheDark = power < 0.5;
    this.hud.el.classList.toggle('dark', this.mood.isInTheDark);
  }

  /** A lamp burns in her hand. That is light enough to see her face, even if the power is out. */
  lightInHerHand(isBurning: boolean): void {
    this.strand.inHerHand = isBurning ? 1 : 0;
    this.mood.isInTheDark = !isBurning && this.strand.power < 0.5;
  }

  /** The parts of her that point have done so already. */
  private restoreTags(): void {
    const { run, fan, hud } = this;
    const { claims, slips } = run.table;
    fan.makeRoom(claims);
    for (const claim of claims) fan.tags.hang(claim, slips[claim.part]);
    hud.askForACard(run);
  }

  /** The Blackout lies in the middle and you have not said anything yet. */
  private restoreWords(): void {
    const { fan, partners, words, run } = this;
    const { fan: cards, wordClaims, slips } = run.table;
    fan.holdBlackout(cards.findIndex((card) => !card.picture));
    partners.duck(true);
    this.sounds.stillInTheDark();
    if (!canTalk(run)) return stopsHerEars(this); // Only a letter can speak for you.
    words.open();
    for (const claim of wordClaims) words.tag(claim, slips[claim.part]);
  }

  get isPlaying(): boolean {
    return this.run.phase === 'card' || this.run.phase === 'word';
  }

  /** Plays until she flops, or until she has stayed sober. */
  async playNight(): Promise<void> {
    while (this.isPlaying) {
      this.g.dir.hold();
      void this.lessons.open();
      const choice = await this.choose(this);
      this.lessons.close();
      await this.perform(choice);
    }
  }

  async perform(choice: Choice): Promise<void> {
    const steps = playInSteps(this.run, choice);
    this.g.data.table = structuredClone(this.run);
    this.g.store();
    await this.showSteps(steps);
    this.onChoice(steps);
  }

  async showSteps(steps: readonly Step[]): Promise<void> {
    const { g, hud, voice, lessons, release, goFaster } = this;
    const stopListening = g.listen({
      down: () => this.hurry(),
      key: (key) => key === 'ok' && this.hurry(),
    });
    if (this.isPlayed && isLong(steps)) void goFaster.offer();
    lessons.prepare(steps);
    voice.prepare(steps);
    release.prepare(steps);
    for (const [index, step] of steps.entries()) {
      await lessons.before(step);
      await voice.before(index);
      await showStep(this, step);
    }
    await voice.before(steps.length);
    await hud.meter.untilCounted();
    goFaster.putAway();
    stopListening();
  }

  /** By a person, not by a robot. */
  private get isPlayed(): boolean {
    return this.choose === askForChoice;
  }

  /** A click during a show ends it. Only when the light of a whole round comes down, the first click just makes it faster. */
  private hurry(): void {
    this.goFaster.understood();
    if (!this.release.hasten()) this.g.dir.rush();
  }
}

/** The light of a round goes to her head, and the night may end with it. */
const isLong = (steps: readonly Step[]): boolean => steps.some(({ event }) => event.type === 'to her head');

/** What hangs behind her and in front of her. */
function hangUp(g: Game, strand: Strand, tube: HeadTube, circling: CirclingLights): void {
  g.world.backdrop = {
    update: (dt) => {
      tube.update(dt);
      circling.update(dt);
    },
    draw: (view) => {
      tube.draw(view);
      circling.draw('behind');
    },
  };
  g.world.strand = {
    get light() {
      return strand.light;
    },
    update: (dt) => strand.update(dt),
    draw: (view) => {
      circling.draw('in front');
      strand.draw(view);
    },
  };
}

/** Small copies of the plainest lamps. */
function lightsOverHerHead(g: Game, strand: Strand): CirclingLights {
  const lamps = (['gold', 'rose', 'mint'] as const).flatMap((id) => strand.pictureFor(id) ?? []);
  const { world } = g;
  const crown = (): Place => (world.asleep ? OVER_HER_SLEEPING_HEAD : world.lumi.at(world.lumiCam, 572, 112));
  return new CirclingLights(g.gfx, world.art, lamps, crown);
}
