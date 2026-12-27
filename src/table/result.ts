/** The page after a run: how far you came, what you have found, and the button that everybody presses. */
import { h } from '../engine/dom.ts';
import type { Key } from '../engine/input.ts';
import type { Game } from '../game.ts';
import { Nav } from '../ui/nav.ts';
import type { CardTable } from './cardtable.ts';
import { lookBack } from './ending.ts';
import { aboutEnding, aboutStayingUp } from './frame/about.ts';
import { Bill, type BillFacts } from './frame/bill.ts';
import { Dimmer } from './frame/dimmer.ts';
import { loadLampMeasures } from './frame/hanglamp.ts';
import { lightsOut, sheSitsUp, sheSleeps, sheStirs } from './frame/herpart.ts';
import { NewsWall } from './frame/news.ts';
import { NextButtons, type AfterRun } from './frame/nextbuttons.ts';
import type { Label } from './frame/novelties.ts';
import { OwnString } from './frame/ownstring.ts';
import { firstMoonsNote, firstsNote, reasonToPlayOn } from './frame/smallnotes.ts';
import { FrameSounds } from './frame/sounds.ts';
import './result.css';

/** Shows the result over the living picture and waits for what you want next. The buttons work from the first moment on. */
export async function showResult(table: CardTable, facts: BillFacts): Promise<AfterRun> {
  await loadLampMeasures();
  const page = new ResultPage(table, facts);
  page.open();
  const next = await page.answer;
  if (next === 'stay up') await page.stayUp();
  page.close();
  return next;
}

/** The keys that lead away from here. */
const ANSWERS: readonly Key[] = ['ok', 'back', 'menu'];
const LIGHT_OF_A_NEW_LAMP = 0.035;
/** Down to here may the papers on the right side reach. After a won run there is one button more, and it stands below them. */
const LOWEST_PAPER = { won: 934, lost: 1062 };

class ResultPage {
  readonly answer: Promise<AfterRun>;
  readonly room: Dimmer;
  readonly sounds: FrameSounds;
  readonly root: HTMLElement;
  private readonly bill: Bill;
  private readonly news: NewsWall;
  private readonly lamps: OwnString;
  private readonly buttons: NextButtons;
  private readonly nav: Nav;
  private readonly before: Pick<Game['world'], 'strand' | 'backdrop'>;
  private readonly stopListening: () => void;
  /** Is there when everything has been shown. */
  private shown = Promise.resolve();
  /** The bill is printed and everything new hangs on the wall. */
  private isComplete = false;
  /** A button has been pressed, and the page is about to leave. */
  hasChosen = false;
  private choose!: (next: AfterRun) => void;

  constructor(
    readonly table: CardTable,
    private readonly facts: BillFacts,
  ) {
    const { g } = table;
    this.answer = new Promise((resolve) => {
      this.choose = (next) => {
        this.hasChosen = true;
        resolve(next);
      };
    });
    this.root = h(`div.rs.${facts.run.phase}`);
    this.before = { strand: g.world.strand, backdrop: g.world.backdrop };
    this.room = new Dimmer(table.strand);
    this.sounds = new FrameSounds(g.snd);
    this.bill = new Bill(g, this.sounds, facts);
    this.news = new NewsWall(g, this.sounds, facts.news, LOWEST_PAPER[this.isWon ? 'won' : 'lost'], () => {
      this.room.level += LIGHT_OF_A_NEW_LAMP;
    });
    this.lamps = new OwnString(table, this.sounds);
    this.buttons = new NextButtons(g, this.sounds, this.isWon, (next) => this.choose(next));
    this.bill.photo.addEventListener('click', () => void this.lookBack());
    this.explain(this.bill.photo, aboutEnding(g, facts.news.ending.id));
    this.explain(this.buttons.stayUp, aboutStayingUp(g));
    this.clearTheTable();
    this.root.append(this.lamps.el, this.bill.el, this.buttons.el, this.news.el);
    this.layBelowThePhoto();
    this.nav = new Nav(g, this.root, {
      first: () => this.buttons.again,
      rows: () => [this.lamps.buttons, [this.bill.photo, ...this.news.buttons], ...this.buttons.rows],
      back: () => this.choose('title'),
      escape: true,
      key: (key) => ANSWERS.includes(key) && this.hurry(),
      stay: true,
    });
    this.stopListening = g.listen({ down: () => void (this.nav.on && g.dir.rush()) });
    this.root.addEventListener('pick', () => this.lamps.forget(), { capture: true });
  }

  /** The photo of a new ending is still fading, and the buttons must not shine through it. */
  private layBelowThePhoto(): void {
    const { hud } = this.table.g.ui;
    hud.insertBefore(this.root, hud.querySelector('.ed'));
  }

  /** As soon as you touch it, a paper says what it is. */
  private explain(button: HTMLElement | null, about: Label): void {
    button?.addEventListener('pick', () => {
      this.makeRoomForPapers();
      this.news.write(about);
    });
  }

  /** After a lost run her bubble hangs where the papers do. */
  private makeRoomForPapers(): void {
    if (!this.isWon) this.table.voice.hush();
  }

  /** As long as something is still coming, a key only hurries it: nobody misses what is new. */
  private hurry(): boolean {
    if (this.isComplete) return false;
    void this.table.g.dir.rush();
    return true;
  }

  private get isWon(): boolean {
    return this.facts.run.phase === 'won';
  }

  open(): void {
    this.shown = this.show();
  }

  /** Two chapters, and a last word from her. A click or a key hurries only the one that is running. Whoever has chosen sees no more of them. */
  private async show(): Promise<void> {
    const { isFirstWin } = this.facts.news;
    const howItWas = [
      () => (this.isWon ? sheSleeps(this) : lightsOut(this)),
      () => this.bill.print(),
      () => this.giveMoons(),
    ];
    const whatYouGot = [
      () => this.table.voice.makesRoom(),
      () => this.hangUpTheNews(),
      () => this.showWhatElse(),
    ];
    const herLastWord = this.isWon ? [() => sheStirs(this, isFirstWin)] : [];
    for (const chapter of [howItWas, whatYouGot, herLastWord]) {
      this.table.g.dir.hold();
      for (const part of chapter) {
        await part();
        if (this.hasChosen) return;
      }
    }
  }

  /** Whatever is still coming is there at once. */
  private async finish(): Promise<void> {
    const { dir } = this.table.g;
    dir.rush();
    await this.shown;
    dir.hold();
  }

  /** The papers leave, and she is awake again. */
  async stayUp(): Promise<void> {
    await this.finish();
    this.root.classList.add('rs-leaves');
    await sheSitsUp(this);
  }

  /** A click on the photo leads back into the painting. But nobody misses what is new. */
  private async lookBack(): Promise<void> {
    if (this.hurry()) return;
    await this.finish();
    await lookBack(this.table.g, this.facts.news.ending.id);
    if (this.isWon) this.sounds.sheSleeps();
    else this.sounds.sheGrins();
  }

  close(): void {
    const { g, sleeper } = this.table;
    sleeper.wakeUp();
    this.stopListening();
    this.nav.end();
    this.lamps.close();
    this.root.remove();
    this.table.hud.el.classList.remove('rs-away');
    Object.assign(g.world, this.before, { rim: 0 });
    g.ui.hush();
  }

  // ------------------------------------------------------------------ the picture

  /** Cards, numbers and papers of the table leave. She stays. */
  private clearTheTable(): void {
    const { g, fan, partners, hud } = this.table;
    fan.clear();
    partners.clear();
    g.world.clearCards();
    hud.say(null);
    hud.el.classList.add('rs-away');
    g.world.strand = this.room;
    g.world.backdrop = null;
  }

  /** Every lamp that has won gets a moon. The first time a paper says why. */
  private async giveMoons(): Promise<void> {
    const { moons, isFirstMoon } = this.facts.news;
    await this.lamps.giveMoons(moons);
    if (!isFirstMoon) return;
    this.root.append(firstMoonsNote(this.table.g));
    this.sounds.paper();
  }

  /** What you have found comes down from the ceiling, one thing after the other. */
  private async hangUpTheNews(): Promise<void> {
    await this.table.g.wait(500);
    if (this.news.isEmpty) return;
    await this.news.reveal();
  }

  /** The lamps that were yours for the first time, if nothing else is new. And always a reason for the next run. */
  private showWhatElse(): void {
    this.isComplete = true;
    const { news, sounds, isWon, facts } = this;
    const { g } = this.table;
    const { firsts } = facts.news;
    const scraps = [reasonToPlayOn(g, facts.news, isWon)];
    if (news.isEmpty && firsts.length) scraps.unshift(firstsNote(g, firsts));
    news.addBelow(...scraps);
    sounds.paper();
  }
}
