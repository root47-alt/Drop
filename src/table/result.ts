/** The page after a run: how far you came, what you have found, and the button that everybody presses. */
import { HER, MUMBLES, RESULT } from '../content/frame.ts';
import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { btn, type BtnOpt } from '../ui/parts.ts';
import { INK, PINK } from '../ui/scrawl.ts';
import { Nav } from '../ui/nav.ts';
import type { CardTable } from './cardtable.ts';
import { Bill, type BillFacts } from './frame/bill.ts';
import { Dimmer } from './frame/dimmer.ts';
import { loadLampMeasures } from './frame/hanglamp.ts';
import { firstsNote, nearlyNote } from './frame/smallnotes.ts';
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
  }
  page.close();
  return next;
}

/** How dark the room gets when she has won, and when she sleeps. */
const DARKNESS = { lost: 0.6, won: 0.25 };
const LIGHT_OF_A_NEW_LAMP = 0.035;
/** How she lies on your table: high enough to see her face, and clear of the bill. */
const ASLEEP = { x: 90, y: -140 };

class ResultPage {
  readonly answer: Promise<AfterRun>;
  private readonly root = h('div.rs');
  private readonly room: Dimmer;
  private readonly sounds: FrameSounds;
  private readonly bill: Bill;
  private readonly news: NewsWall;
  private readonly lamps: OwnString;
  private readonly buttons = h('div.rs-buttons');
  private readonly nav: Nav;
  private readonly before: Pick<Game['world'], 'strand' | 'backdrop'>;
  private readonly stopListening: () => void;
  private choose!: (next: AfterRun) => void;

  constructor(
    private readonly table: CardTable,
    private readonly facts: BillFacts,
  ) {
    const { g } = table;
    this.answer = new Promise((resolve) => {
      this.choose = resolve;
    });
    this.before = { strand: g.world.strand, backdrop: g.world.backdrop };
    this.room = new Dimmer(table.strand);
    this.sounds = new FrameSounds(g.snd);
    this.bill = new Bill(g, this.sounds, facts);
    this.news = new NewsWall(g, this.sounds, facts.news, () => {
      this.room.level += LIGHT_OF_A_NEW_LAMP;
    });
    this.lamps = new OwnString(table);
    this.clearTheTable();
    this.addButtons();
    this.root.append(this.lamps.el, this.bill.el, this.news.el, this.buttons);
    g.ui.layer.append(this.root);
    this.nav = new Nav(g, this.root, {
      first: () => this.buttons.querySelector<HTMLElement>('.again'),
      back: () => this.choose('title'),
      stay: true,
    });
    this.stopListening = g.listen({ down: () => void g.dir.rush() });
  }

  private get isWon(): boolean {
    return this.facts.run.phase === 'won';
  }

  async show(): Promise<void> {
    const { table, bill, news } = this;
    const { g } = table;
    g.dir.hold();
    if (this.isWon) await this.sheSleeps();
    else await this.lightsOut();
    await bill.print();
    await g.wait(500);
    if (news.rows) {
      g.ui.hush('speech');
      await news.reveal();
    }
    this.showWhatElse();
  }

  close(): void {
    const { g } = this.table;
    const { lumi } = g.world;
    lumi.dizzy = lumi.aside.x.to = lumi.aside.y.to = 0;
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

  /** One lamp after the other goes out, until only her eyes are left. */
  private async lightsOut(): Promise<void> {
    const { table, room, sounds } = this;
    const { g, strand } = table;
    const { lumi } = g.world;
    lumi.dizzy = lumi.blush = 0;
    lumi.pose({ eyes: 'happy', mouth: 'laugh', ant: 'up', wings: 'open', body: 'sit', hands: 'cheer' });
    const lit = strand.hangings.filter(({ lamp, lit }) => lamp && lit);
    for (const [nth, hanging] of lit.entries()) {
      hanging.lit = false;
      sounds.lampDies(nth);
      await g.wait(120);
    }
    await g.dir.tween(500, (part) => {
      room.level = 1 - DARKNESS.lost * part;
    });
    lumi.pose({ eyes: 'sly', mouth: 'grin', hands: 'chin' });
    g.world.rim = 2.5;
    sounds.sheHasWon();
    const line = g.bag('result.lost', HER.won);
    if (line) g.ui.put('speech', line.say);
    await g.wait(700);
  }

  /** The week is over: she sleeps, and the lamps stay on. */
  private async sheSleeps(): Promise<void> {
    const { table, room, sounds } = this;
    const { g } = table;
    table.mood.flop();
    sounds.sheSleeps();
    g.world.dust(30);
    await g.dir.tween(600, (part) => {
      room.level = 1 - DARKNESS.won * part;
    });
    const { x, y } = g.world.lumi.aside;
    x.to = ASLEEP.x;
    y.to = ASLEEP.y;
    const mumble = g.bag('result.mumble', MUMBLES);
    if (mumble) g.ui.put('writing', mumble.write);
    await g.wait(700);
  }

  /** Whoever has just found a lot needs no other reason for the next run. */
  private showWhatElse(): void {
    const { news, sounds } = this;
    const { g } = this.table;
    const { firsts, nearly } = this.facts.news;
    const scraps: HTMLElement[] = [];
    if (!news.rows && firsts.length) scraps.push(firstsNote(g, firsts));
    if (news.rows <= 1 && nearly) scraps.push(nearlyNote(g, nearly));
    if (!scraps.length) return;
    if (scraps.length > 1) g.ui.hush('speech');
    news.addBelow(...scraps);
    sounds.paper();
  }

  // ------------------------------------------------------------------ what you can do

  /** The next run is the biggest one. After a won run the night may go on. */
  private addButtons(): void {
    this.buttons.append(this.button('again', { seed: 4, fill: PINK, edge: INK, key: 'ok' }));
    if (this.isWon) this.buttons.append(this.button('stay up', { seed: 9, icon: 'moon' }));
    const others = h(
      'div.rs-others',
      null,
      this.button('another string', { seed: 6 }),
      this.button('title', { seed: 8 }),
    );
    this.buttons.append(others);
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
      if (next === 'again') this.sounds.again();
      else g.snd.sfx('ui_ok');
      this.choose(next);
    };
    return btn(g.tr(words[next]), leave, { ...look, cls: next.split(' ')[0], go: next });
  }
}
