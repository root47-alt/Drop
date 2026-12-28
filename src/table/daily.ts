/** The page of the day: one string and one tariff, the same for everybody, and only the first try counts. */
import { DAILY } from '../content/daily.ts';
import { START } from '../content/frame.ts';
import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { title } from '../scenes/title.ts';
import { Nav } from '../ui/nav.ts';
import { btn, cap, lettering } from '../ui/parts.ts';
import { calendarSheet } from './daily/calendar.ts';
import { RulesOfTheDay, SlipOfTheDay } from './daily/papers.ts';
import { todayOf, type Today } from './daily/today.ts';
import { resumeRun, startPlan } from './flow.ts';
import { drawnCurtain } from './frame/drawncurtain.ts';
import { Garland } from './frame/garland.ts';
import { loadLampMeasures } from './frame/hanglamp.ts';
import { FrameSounds } from './frame/sounds.ts';
import { flipTheSwitch, setTheScene } from './start/beforearun.ts';
import { LightSwitch } from './start/lightswitch.ts';
import { mayStartAnew, noteAboutOldRun } from './start/oldrun.ts';
import { HerOpinion } from './start/opinion.ts';
import { extraOf } from './start/stringrow.ts';
import './daily.css';

type Scene = (g: Game) => Promise<void>;

export async function dailyPage(g: Game): Promise<void> {
  await loadLampMeasures();
  const page = new DailyPage(g);
  const run = await page.answer;
  await page.leave(run !== null);
  g.flow(run ?? ((game) => title(game, undefined, 'daily')));
}

/** The lamps hang here almost as large as over the table. */
const GARLAND = { look: 'off', width: 960, size: 0.96, sag: 54 } as const;
/** The curtain comes first. Then the lamps light up, one after the other. */
const BEFORE_THE_LAMPS = 320;
const FROM_LAMP_TO_LAMP = 130;

class DailyPage {
  /** What the switch starts, or null: back to the title. */
  readonly answer: Promise<Scene | null>;
  private answerWith!: (run: Scene | null) => void;
  private readonly today: Today;
  private readonly root = h('div.tm.da');
  private readonly garland: Garland;
  private readonly lights: LightSwitch;
  private readonly sounds: FrameSounds;
  private readonly herOpinion: HerOpinion;
  private readonly nav: Nav;

  constructor(private readonly g: Game) {
    const today = (this.today = todayOf(g));
    this.answer = new Promise((resolve) => {
      this.answerWith = resolve;
    });
    this.sounds = new FrameSounds(g.snd);
    this.herOpinion = new HerOpinion(g);
    this.garland = new Garland(today.start, GARLAND);
    this.lights = new LightSwitch(g.tr(this.wordsOnTheSwitch), () => void this.begin());
    setTheScene(g, this.sounds);
    this.root.append(
      drawnCurtain(),
      h('h1', null, lettering(g.tr(DAILY.heading), 4)),
      calendarSheet(today.day, today.fullMoon),
      h('div.da-string', null, this.garland.el, extraOf(today.start)),
      new SlipOfTheDay(g, today).el,
      new RulesOfTheDay(g, today).el,
      btn(g.tr(START.back), () => this.goBack(), { seed: 8, cls: 'st-back', go: 'title', key: 'back' }),
      today.running ? '' : noteAboutOldRun(g),
      this.lights.el,
      h('span.st-keys.go', null, cap('ok')),
    );
    g.ui.hud.append(this.root);
    this.nav = new Nav(g, this.root, {
      bare: true,
      first: () => this.lights.el,
      back: () => this.goBack(),
      escape: true,
      stay: true,
    });
    void this.lightTheLamps();
    void this.herOpinion.react({ eyes: 'sly', mouth: 'smirk' }, today.result ? null : DAILY.sheSays);
  }

  private get wordsOnTheSwitch() {
    const { running, result } = this.today;
    if (running) return DAILY.goOn;
    return result ? DAILY.forFun : START.lightsOn;
  }

  private async lightTheLamps(): Promise<void> {
    const { g, garland, sounds } = this;
    await g.wait(BEFORE_THE_LAMPS);
    for (let nth = 0; nth < garland.size; nth++) {
      if (!this.nav.on) return;
      garland.lightUp(nth);
      sounds.lightsUp(nth);
      await g.wait(FROM_LAMP_TO_LAMP);
    }
  }

  /** A try that is still on goes on. A new one begins only if you agree that it ends another run. */
  private async begin(): Promise<void> {
    const { g, nav, today } = this;
    const { running, day, start, tariff } = today;
    if (running) return this.answerWith(resumeRun(running));
    nav.on = false;
    const isSure = await mayStartAnew(g);
    nav.on = true;
    if (isSure) this.answerWith(startPlan({ start, tariff, day }));
  }

  private goBack(): void {
    this.g.snd.sfx('ui_back');
    this.answerWith(null);
  }

  async leave(toTheTable: boolean): Promise<void> {
    const { g, root, lights, sounds, herOpinion } = this;
    this.nav.end();
    g.ui.hush();
    if (toTheTable) await flipTheSwitch(g, { root, lights, sounds, herOpinion });
  }
}
