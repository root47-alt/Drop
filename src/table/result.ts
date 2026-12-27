/** The page after a run: how far you came, what you have found, and the button that everybody presses. */
import { RESULT } from '../content/frame.ts';
import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { nextPicture } from '../rules/nearly.ts';
import { btn, type BtnOpt } from '../ui/parts.ts';
import { INK, PINK } from '../ui/scrawl.ts';
import { Nav } from '../ui/nav.ts';
import type { CardTable } from './cardtable.ts';
import { Bill, type BillFacts } from './frame/bill.ts';
import { Dimmer } from './frame/dimmer.ts';
import { loadLampMeasures } from './frame/hanglamp.ts';
import { lightsOut, sheSitsUp, sheSleeps, sheStirs } from './frame/herpart.ts';
import { firstsNote, moonsNote, nearlyNote, pictureNote, waitingNote } from './frame/smallnotes.ts';
import { NewsWall } from './frame/news.ts';
import { OwnString } from './frame/ownstring.ts';
import { FrameSounds } from './frame/sounds.ts';
import './result.css';

export type AfterRun = 'again' | 'another string' | 'stay up' | 'title';

/** Shows the result over the living picture and waits for what you want next. The buttons work from the first moment on. */
export async function showResult(table: CardTable, facts: BillFacts): Promise<AfterRun> {
  await loadLampMeasures();
  const page = new ResultPage(table, facts);
  const shown = page.show();
  const next = await page.answer;
  if (next === 'stay up') {
    table.g.dir.rush();
    await shown;
    table.g.dir.hold();
    await page.stayUp();
  }
  page.close();
  return next;
}

const LIGHT_OF_A_NEW_LAMP = 0.035;
/** Down to here may the papers on the right side reach. After a won run there is one button more, and it stands below them. */
const LOWEST_PAPER = { won: 934, lost: 1062 };

class ResultPage {
  readonly answer: Promise<AfterRun>;
  readonly room: Dimmer;
  readonly sounds: FrameSounds;
  private readonly root: HTMLElement;
  private readonly bill: Bill;
  private readonly news: NewsWall;
  private readonly lamps: OwnString;
  private readonly buttons = h('div.rs-buttons');
  private readonly nav: Nav;
  private readonly before: Pick<Game['world'], 'strand' | 'backdrop'>;
  private readonly stopListening: () => void;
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
    this.lamps = new OwnString(table);
    this.clearTheTable();
    this.addButtons();
    this.root.append(this.lamps.el, this.bill.el, this.buttons, this.news.el);
    g.ui.layer.append(this.root);
    this.nav = new Nav(g, this.root, {
      first: () => this.buttons.querySelector<HTMLElement>('.again'),
      rows: () => this.rows(),
      back: () => this.choose('title'),
      key: (key) => key === 'ok' && this.hurry(),
      stay: true,
    });
    this.stopListening = g.listen({ down: () => void g.dir.rush() });
    this.root.addEventListener('pick', () => this.lamps.forget(), { capture: true });
  }

  /** As long as something is still coming, the key only hurries it: nobody misses what is new. */
  private hurry(): boolean {
    if (this.isComplete) return false;
    void this.table.g.dir.rush();
    return true;
  }

  private get isWon(): boolean {
    return this.facts.run.phase === 'won';
  }

  /** Two chapters, and a last word from her. A click or a key hurries only the one that is running. Whoever has chosen sees no more of them. */
  async show(): Promise<void> {
    const { moons, isFirstWin } = this.facts.news;
    const howItWas = [
      () => (this.isWon ? sheSleeps(this) : lightsOut(this)),
      () => this.bill.print(),
      () => this.lamps.giveMoons(moons, this.sounds),
    ];
    const whatYouGot = [() => this.hangUpTheNews(), () => this.showWhatElse()];
    const herLastWord = this.isWon ? [() => sheStirs(this, isFirstWin)] : [];
    for (const chapter of [howItWas, whatYouGot, herLastWord]) {
      this.table.g.dir.hold();
      for (const part of chapter) {
        await part();
        if (this.hasChosen) return;
      }
    }
  }

  /** The papers leave, and she is awake again. */
  async stayUp(): Promise<void> {
    this.root.classList.add('rs-leaves');
    await sheSitsUp(this);
  }

  close(): void {
    const { g, sleeper } = this.table;
    sleeper.wakeUp();
    this.stopListening();
    this.nav.end();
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

  /** What you have found comes down from the ceiling, one thing after the other. */
  private async hangUpTheNews(): Promise<void> {
    const { g } = this.table;
    await g.wait(500);
    if (this.news.isEmpty) return;
    if (!this.isWon) g.ui.hush();
    await this.news.reveal();
  }

  /** The lamps that were yours for the first time, if nothing else is new. And always a reason for the next run. */
  private showWhatElse(): void {
    this.isComplete = true;
    const { news, sounds } = this;
    const { g } = this.table;
    const { firsts } = this.facts.news;
    const scraps = [this.reasonToPlayOn()];
    if (news.isEmpty && firsts.length) scraps.unshift(firstsNote(g, firsts));
    if (scraps.length > 1 && !this.isWon) g.ui.hush();
    news.addBelow(...scraps);
    sounds.paper();
  }

  /** What is waiting already, or what was nearly done. Whoever has done everything plays for the last pictures and for the moons. */
  private reasonToPlayOn(): HTMLElement {
    const { g } = this.table;
    const { nearly, waiting } = this.facts.news;
    if (waiting) return waitingNote(g, waiting);
    if (nearly) return nearlyNote(g, nearly);
    const picture = nextPicture(g.data.profile);
    return picture && !this.isWon ? pictureNote(g, picture) : moonsNote(g);
  }

  // ------------------------------------------------------------------ what you can do

  /** The way of the arrows. A big button is as high as the two small ones together, so it stands in both rows. */
  private rows(): HTMLElement[][] {
    const big = [...this.buttons.querySelectorAll<HTMLElement>('.again, .stay')];
    const small = [...this.buttons.querySelectorAll<HTMLElement>('.rs-others button')];
    return [[...this.lamps.buttons, ...this.news.buttons], ...small.map((button) => [...big, button])];
  }

  /** The next run is the biggest one. After a won run the night may go on. */
  private addButtons(): void {
    this.buttons.append(this.button('again', { seed: 4, fill: PINK, edge: INK, key: 'ok' }));
    if (this.isWon) this.buttons.append(this.stayUpButton());
    const others = h(
      'div.rs-others',
      null,
      this.button('another string', { seed: 6 }),
      this.button('title', { seed: 8 }),
    );
    this.buttons.append(others);
  }

  /** As soon as you touch it, a paper says what it means. */
  private stayUpButton(): HTMLElement {
    const { g } = this.table;
    const button = this.button('stay up', { seed: 9, icon: 'moon' });
    const about = {
      kind: g.tr(RESULT.notTired),
      name: g.tr(RESULT.stayUp),
      text: g.tr(RESULT.stayUpWhy),
    };
    button.addEventListener('pick', () => this.news.write(about));
    return button;
  }

  private button(next: AfterRun, look: BtnOpt): HTMLElement {
    const { g } = this.table;
    const words = {
      again: RESULT.again,
      'stay up': RESULT.stayUp,
      'another string': RESULT.anotherString,
      title: RESULT.toTitle,
    };
    const leave = (): void => {
      if (next === 'again') this.sounds.lightsOn();
      else g.snd.sfx('ui_ok');
      this.choose(next);
    };
    return btn(g.tr(words[next]), leave, { ...look, cls: next.split(' ')[0], go: next });
  }
}
