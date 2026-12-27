/** The card table: her fan, your pictures, the lamps and the numbers. It shows a run and hands your choices to it. */
import type { Game } from '../game.ts';
import type { Choice, Run } from '../rules/model.ts';
import { askForChoice } from './asking.ts';
import { Fan } from './fan.ts';
import { Hud } from './hud/hud.ts';
import { loadLamps } from './lampart.ts';
import { Lessons } from './lessons.ts';
import { Mood } from './mood.ts';
import { Partners } from './partners.ts';
import { showStep } from './show.ts';
import { TableSounds } from './sounds.ts';
import { playInSteps, type Step } from './steps.ts';
import { Strand } from './strand.ts';
import { TagPictures } from './tags.ts';
import { HeadTube } from './tube.ts';
import { Voice } from './voice.ts';

/** She sits a little further away than in the old game, so that the string and the tube have room. */
const CAMERA = { x: 0, y: -18, zoom: 0.95 } as const;

export class CardTable {
  readonly fan: Fan;
  readonly hud: Hud;
  readonly partners: Partners;
  readonly mood: Mood;
  readonly sounds: TableSounds;
  readonly voice: Voice;
  readonly lessons: Lessons;
  /** Who decides: you, or a robot that tests the table. */
  choose: (table: CardTable) => Promise<Choice> = askForChoice;
  /** Whoever keeps the books of the player hears of every choice, once it has been shown. */
  onChoice: (steps: readonly Step[]) => void = () => {};

  private constructor(
    readonly g: Game,
    readonly run: Run,
    readonly strand: Strand,
    tube: HeadTube,
  ) {
    this.sounds = new TableSounds(g.snd, run);
    this.fan = new Fan(g, new TagPictures(g.gfx), this.sounds);
    this.hud = new Hud(g, tube);
    this.partners = new Partners(g, this.hud.labels, this.sounds);
    this.mood = new Mood(g);
    this.voice = new Voice(this);
    this.lessons = new Lessons(this);
  }

  static async open(g: Game, run: Run): Promise<CardTable> {
    const pictures = await loadLamps(g.gfx);
    const strand = new Strand(g.gfx, g.world.art, pictures);
    const tube = new HeadTube(g.gfx);
    g.world.strand = strand;
    g.world.backdrop = tube;
    g.world.look(CAMERA.x, CAMERA.y, CAMERA.zoom, true);
    const table = new CardTable(g, run, strand, tube);
    if (import.meta.env.DEV) Object.assign(window, { __table: table });
    return table;
  }

  /** The whole table as the run is now, without any show. */
  restore(): void {
    const { run, strand, fan, partners, hud, mood } = this;
    strand.show(run);
    hud.show(run);
    mood.show(run.head, run.limit);
    this.g.world.lumi.hands = 'cards';
    fan.lay(run.table.fan);
    for (const claim of run.table.claims) fan.tag(claim, run.table.slips[claim.part]);
    partners.lay(run);
    this.sounds.play(mood.level);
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
    const { g, voice, lessons } = this;
    const hurry = g.listen({
      down: () => void g.dir.rush(),
      key: (key) => key === 'ok' && void g.dir.rush(),
    });
    lessons.prepare(steps);
    voice.prepare(steps);
    for (const [index, step] of steps.entries()) {
      await voice.before(index);
      await showStep(this, step);
    }
    await voice.before(steps.length);
    hurry();
  }
}
