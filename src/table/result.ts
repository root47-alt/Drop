/** The page after a run: how far you came, what the run has brought, and the button that everybody presses. */
import { h } from '../engine/dom.ts';
import type { Key } from '../engine/input.ts';
import type { EndingId } from '../rules/endings.ts';
import { Nav } from '../ui/nav.ts';
import type { CardTable } from './cardtable.ts';
import { lookBack } from './ending.ts';
import { aboutAnotherString, aboutEnding, aboutStayingUp, aboutTheRecord } from './frame/about.ts';
import { Bill, type BillFacts } from './frame/bill.ts';
import { clearTheTable } from './frame/cleartable.ts';
import { Dimmer } from './frame/dimmer.ts';
import { Harvest } from './frame/harvest.ts';
import { excuseFor, lightsOut, sheSitsUp, sheSleeps, sheStirs } from './frame/herpart.ts';
import { NextButtons, type AfterRun } from './frame/nextbuttons.ts';
import { OwnString } from './frame/ownstring.ts';
import { FrameSounds } from './frame/sounds.ts';
import { WhatNext, type Label } from './frame/whatnext.ts';
import './result.css';

/** Shows the result over the living picture and waits for what you want next. The buttons work from the first moment on. */
export async function showResult(table: CardTable, facts: BillFacts): Promise<AfterRun> {
  const page = new ResultPage(table, facts);
  page.open();
  const next = await page.answer;
  if (next === 'stay up') await page.stayUp();
  page.close();
  return next;
}

/** The keys that lead away from here. */
const ANSWERS: readonly Key[] = ['ok', 'back', 'menu'];
/** Every new thing shines, and the room gets a little brighter. */
const LIGHT_OF_A_NEW_THING = 0.035;
/** Whatever a run brings, there is always room for the next things to do. */
const ROOM_FOR_GOALS = 250;

class ResultPage {
  readonly answer: Promise<AfterRun>;
  readonly room: Dimmer;
  readonly sounds: FrameSounds;
  readonly root: HTMLElement;
  private readonly bill: Bill;
  private readonly harvest: Harvest | null;
  private readonly whatNext: WhatNext;
  private readonly papers: HTMLElement;
  private readonly lamps: OwnString;
  private readonly buttons: NextButtons;
  private readonly nav: Nav;
  private readonly putTheTableBack: () => void;
  private readonly stopListening: () => void;
  /** Is there when everything has been shown. */
  private shown = Promise.resolve();
  /** The bill is printed, and both papers lie on the right side. */
  private isComplete = false;
  /** A button has been pressed, and the page is about to leave. */
  hasChosen = false;
  private choose!: (next: AfterRun) => void;

  constructor(
    readonly table: CardTable,
    private readonly facts: BillFacts,
  ) {
    const { g } = table;
    const { news, isOfTheDay } = facts;
    this.answer = new Promise((resolve) => {
      this.choose = (next) => {
        this.hasChosen = true;
        resolve(next);
      };
    });
    this.root = h(`div.rs.${facts.run.phase}`);
    this.room = new Dimmer(table.strand);
    this.sounds = new FrameSounds(g.snd);
    this.bill = new Bill(g, this.sounds, facts);
    this.harvest = Harvest.from(g, this.sounds, news);
    this.whatNext = new WhatNext(g, news);
    this.papers = h('div.rs-papers', null, this.harvest?.el, this.whatNext.el);
    this.lamps = new OwnString(table, this.sounds);
    const ways = { mayStayUp: this.isWon, isSameDeal: isOfTheDay };
    this.buttons = new NextButtons(g, this.sounds, ways, (next) => this.choose(next));
    this.putTheTableBack = clearTheTable(table, this.room);
    this.root.append(this.lamps.el, this.bill.el, this.buttons.el, this.papers);
    this.layBelowThePhoto();
    this.harvest?.fitInto(this.papers.offsetHeight - ROOM_FOR_GOALS);
    this.explainEverything();
    this.nav = this.openTheWays();
    this.stopListening = g.listen({ down: () => void (this.nav.on && g.dir.rush()) });
    this.root.addEventListener('pick', () => this.lamps.forget(), { capture: true });
  }

  private openTheWays(): Nav {
    const { bill, harvest, lamps, buttons } = this;
    return new Nav(this.table.g, this.root, {
      first: () => buttons.again,
      rows: () => {
        const [beside = [], ...below] = harvest?.lines ?? [];
        return [lamps.buttons, [bill.photo, ...beside], ...below, ...buttons.rows];
      },
      back: () => this.choose('title'),
      escape: true,
      key: (key) => ANSWERS.includes(key) && (this.hurry() || !this.nav.grace.counts()),
      stay: true,
    });
  }

  /** The photo of a new ending is still fading, and the buttons must not shine through it. */
  private layBelowThePhoto(): void {
    const { hud } = this.table.g.ui;
    hud.insertBefore(this.root, hud.querySelector('.ed'));
  }

  /** Whatever is not clear by itself gets a paper, for as long as you touch it. */
  private explainEverything(): void {
    const { g } = this.table;
    const { bill, buttons, harvest, facts } = this;
    const { ending } = facts.news;
    if (ending) bill.photo.addEventListener('click', () => void this.lookBack(ending.id));
    this.explain(bill.photo, ending ? aboutEnding(g, ending.id) : aboutTheRecord(g));
    harvest?.stories.forEach((story, nth) => this.explain(harvest.buttons[nth], story));
    for (const [button, next] of harvest?.ways ?? [])
      button.addEventListener('click', () => void (this.hurry() || this.choose(next)));
    if (buttons.stayUp) this.explain(buttons.stayUp, aboutStayingUp(g));
    this.explain(buttons.another, aboutAnotherString(g));
  }

  private explain(button: HTMLElement, about: Label): void {
    const tell = (): void => {
      if (!this.isWon) this.table.voice.hush(); // after a lost run her bubble hangs where the papers do
      this.whatNext.tell(about);
    };
    const rest = (): void => this.whatNext.rest();
    button.addEventListener('pick', tell);
    button.addEventListener('pointerenter', tell);
    button.addEventListener('leave', rest);
    button.addEventListener('pointerleave', rest);
  }

  /** As long as something is still coming, a key only hurries it: nobody misses what is new. */
  private hurry(): boolean {
    if (this.isComplete) return false;
    this.table.g.dir.rush();
    return true;
  }

  private get isWon(): boolean {
    return this.facts.run.phase === 'won';
  }

  open(): void {
    this.shown = this.show();
  }

  /** One thing after the other. A click or a key hurries only what is just happening. Whoever has chosen sees no more of it. */
  private async show(): Promise<void> {
    const { isFirstWin, moons } = this.facts.news;
    const excuse = this.isWon ? excuseFor(this, isFirstWin) : null;
    const howItWas = [
      () => (this.isWon ? sheSleeps(this, !excuse) : lightsOut(this)),
      () => this.bill.print(),
      () => this.lamps.giveMoons(moons),
    ];
    const herExcuse = excuse ? [() => sheStirs(this, excuse)] : [];
    const whatComesOfIt = [() => this.layOutTheHarvest(), () => this.tellWhatIsNext()];
    for (const chapter of [howItWas, herExcuse, whatComesOfIt]) {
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
  private async lookBack(id: EndingId): Promise<void> {
    if (this.hurry()) return;
    await this.finish();
    await lookBack(this.table.g, id);
    if (this.isWon) this.sounds.sheSleeps();
    else this.sounds.sheGrins();
  }

  close(): void {
    this.stopListening();
    this.nav.end();
    this.lamps.close();
    this.root.remove();
    this.putTheTableBack();
  }

  // ------------------------------------------------------------------ the picture

  /** What this run has brought. Until then her words hang where that paper goes. */
  private async layOutTheHarvest(): Promise<void> {
    const { harvest, table, room } = this;
    if (!harvest) return;
    await table.voice.makesRoom();
    await harvest.reveal(() => {
      room.level += LIGHT_OF_A_NEW_THING;
    });
  }

  /** Always a reason for the next run. From now on a key is an answer, but not one that was meant to hurry the papers. */
  private async tellWhatIsNext(): Promise<void> {
    const { whatNext, harvest, papers, sounds, table } = this;
    whatNext.fitInto(papers.offsetHeight - (harvest ? whatNext.el.offsetTop : 0));
    whatNext.appear();
    sounds.paper();
    this.isComplete = true;
    this.nav.grace.begin();
    await table.g.wait(300);
  }
}
