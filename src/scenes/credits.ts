/**
 * The credits: an electricity bill runs past, and Lumi sits beside it and has opinions.
 * The words: src/content/credits.ts. The paper: credits/bill.ts. What stands behind it: credits/scenery.ts.
 */
import { CORRECTION, CREDITS, STUDIO, type BillLine } from '../content/credits.ts';
import { h } from '../engine/dom.ts';
import { onLang } from '../engine/i18n.ts';
import type { Game } from '../game.ts';
import { wayOut } from '../ui/corners.ts';
import { Comments } from './credits/comments.ts';
import { RunningPaper } from './credits/runningpaper.ts';
import { goodNight, setTheScenery, type CreditsKind, type Scenery } from './credits/scenery.ts';
import { lift, toBlack } from './fade.ts';
import './credits.css';

/** How long the paper runs, and how long its last lines stand still afterwards. */
const RUNS_S: Record<CreditsKind, number> = { room: 40, moon: 40, door: 15 };
const STANDS_S: Record<CreditsKind, number> = { room: 4.2, moon: 4.2, door: 3 };
/** Every now and then a draught moves her hair. */
const DRAUGHT_S = 3.6;

/** `kind`: what lies behind the bill. Resolves when it is over or somebody has had enough. The next scene begins in the dark. */
export async function credits(g: Game, kind: CreditsKind = 'room'): Promise<void> {
  g.ui.hush();
  if (!g.world.black) await toBlack(g, 360);
  const page = new CreditsPage(g, kind);
  void lift(g);
  g.spot = 'credits';
  await page.over;
  g.spot = '';
  await page.leave();
}

class CreditsPage {
  readonly over: Promise<void>;
  private stop!: () => void;
  private readonly root = h('div.cr');
  private readonly scenery: Scenery;
  private readonly comments: Comments | null;
  private readonly paper: RunningPaper;
  private seconds = 0;
  private standsStill = 0;
  /** What has to end with the page. */
  private readonly endings: (() => void)[];

  constructor(
    private readonly g: Game,
    private readonly kind: CreditsKind,
  ) {
    this.over = new Promise((resolve) => {
      this.stop = resolve;
    });
    g.ui.hud.append(this.root);
    this.scenery = setTheScenery(g, kind, this.root);
    const { atRest } = this.scenery;
    this.comments = atRest && new Comments(g, atRest, kind === 'door');
    const tilted = h('div.cr-tilted');
    this.root.append(tilted);
    this.paper = new RunningPaper(g, tilted, this.lines, RUNS_S[kind]);
    this.endings = [this.skipButton(), onLang(() => this.paper.printAgain()), this.listen(), this.tick()];
  }

  private get lines(): BillLine[] {
    const { endings } = this.g.data.profile;
    const isOnTheMoon = endings.includes('moonrise') || endings.includes('stairs');
    const lines = this.kind === 'door' ? CORRECTION : CREDITS;
    return lines.filter(({ moon, studio }) => (!moon || isOnTheMoon) && (!studio || STUDIO));
  }

  private skipButton(): () => void {
    const { g } = this;
    const leave = (): void => {
      g.snd.sfx('page');
      this.stop();
    };
    return wayOut(g, { leave, esc: true, go: 'credits' });
  }

  /** A finger on the paper makes it run, OK gives it a push. */
  private listen(): () => void {
    const { g, paper } = this;
    return g.listen({
      down: () => (paper.isHeld = true),
      up: () => {
        paper.isHeld = false;
      },
      key: (key) => {
        const pushes = key === 'ok' || key === 'down';
        if (pushes) paper.pushOn();
        return pushes;
      },
    });
  }

  private tick(): () => void {
    const { ticks } = this.g;
    const update = (dt: number): void => this.update(dt);
    ticks.add(update);
    return () => ticks.delete(update);
  }

  private update(dt: number): void {
    const { g, kind, paper, comments, scenery } = this;
    const before = this.seconds;
    this.seconds += dt;
    const isDraughty = Math.floor(this.seconds / DRAUGHT_S) !== Math.floor(before / DRAUGHT_S);
    if (isDraughty && kind !== 'door') g.world.lumi.sway(Math.random() < 0.5 ? 0.7 : -0.7);
    for (const id of paper.run(dt)) {
      this.houseAnswers(id);
      comments?.on(id);
    }
    comments?.update(dt * paper.hurry);
    scenery.move?.(this.seconds);
    if (paper.isThrough) this.standsStill += dt * paper.hurry;
    if (this.standsStill > STANDS_S[kind]) this.stop();
  }

  /** Whoever stands on the bill lives here, and hears it. */
  private houseAnswers(id: string): void {
    const { snd } = this.g;
    const { lamps } = this.scenery;
    if (id === 'lamp' && lamps) {
      lamps.flareAll();
      snd.sfx('bulb_flicker', { vol: 0.35 });
    }
    if (id === 'fridge') snd.sfx('fridge', { vol: 0.4 });
    if (id === 'broom') void this.neighborKnocks();
    if (id === 'harm') this.pay();
  }

  private async neighborKnocks(): Promise<void> {
    const { g } = this;
    for (const pause of [0, 260, 360]) {
      await g.wait(pause);
      if (!this.root.isConnected) return;
      g.snd.sfx('thud', { vol: 0.3, rate: 1.5 });
      g.world.shake(0.08);
    }
  }

  private pay(): void {
    const isSheThere = this.comments !== null;
    if (isSheThere) this.g.snd.sfx('bulb_kiss', { vol: 0.5 });
    const from = { transform: 'rotate(-30deg) scale(2.2)', opacity: 0 };
    this.paper.pay().animate([from, {}], { duration: 200, easing: 'cubic-bezier(.2,1.5,.4,1)' });
  }

  async leave(): Promise<void> {
    const { g, root } = this;
    g.snd.music(null, undefined, 1.6);
    goodNight(g, this.scenery);
    for (const end of this.endings) end();
    root.classList.add('gone');
    await toBlack(g, 700);
    root.remove();
  }
}
