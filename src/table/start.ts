/** The page before a run: which string hangs over the table, and how much she can take. Everything was chosen last time already. */
import { START } from '../content/frame.ts';
import { h } from '../engine/dom.ts';
import type { Key } from '../engine/input.ts';
import type { Game } from '../game.ts';
import { goalsOf, type Goal } from '../rules/goals.ts';
import { hardestOpenTariff, rangeOf, type Plan } from '../rules/profile.ts';
import { STRING_IDS, type StringId } from '../rules/strings.ts';
import { HARDEST_TARIFF } from '../rules/tariffs.ts';
import { title } from '../scenes/title.ts';
import { curtain } from '../ui/curtain.ts';
import { Nav } from '../ui/nav.ts';
import { btn, cap, lettering, mothArt } from '../ui/parts.ts';
import { svg } from '../ui/scrawl.ts';
import { mayStartAnew, startPlan } from './flow.ts';
import { fitGoals, goalList } from './frame/goallist.ts';
import { loadLampMeasures } from './frame/hanglamp.ts';
import { hangHouseLamps } from './frame/houselamps.ts';
import { FrameSounds } from './frame/sounds.ts';
import { goToTheTable } from './frame/tothetable.ts';
import { TariffDial } from './start/dial.ts';
import { LightSwitch } from './start/lightswitch.ts';
import { HerOpinion } from './start/opinion.ts';
import { Slip } from './start/slip.ts';
import { emptyLine, ROW_HEIGHT, StringRow } from './start/stringrow.ts';
import './start.css';

export async function startPage(g: Game): Promise<void> {
  await loadLampMeasures();
  const page = new StartPage(g);
  const plan = await page.answer;
  await page.leave(plan !== null);
  g.flow(plan ? startPlan(plan) : (game) => title(game, undefined, 'play'));
}

/** On the title she sits closer. Here the camera draws back, so that there is room on the table. */
const TITLE_SEAT = [-372, -22, 1.06] as const;
const SEAT = [-575, 52, 0.9] as const;

/** The list of goals ends above the slip. */
const GOALS_HIGH = 690;
/** The moth sits on the right end of the chosen tag, where it covers no lamp and no word. */
const MOTH = { x: 566, y: 76 };

class StartPage {
  /** The run that shall begin, or null: back to the title. */
  readonly answer: Promise<Plan | null>;
  private answerWith!: (plan: Plan | null) => void;
  private readonly root = h('div.tm.st');
  private readonly rows: StringRow[];
  private readonly dial = new TariffDial((tariff) => this.turnTo(tariff));
  private readonly slip: Slip;
  private readonly lights: LightSwitch;
  private readonly moth = h('div.tm-moth.on', { html: svg(92, 92, mothArt(3)) });
  private readonly nav: Nav;
  private readonly sounds: FrameSounds;
  private readonly herOpinion: HerOpinion;
  private readonly hardest: number;
  private readonly goals: readonly Goal[];
  private readonly toDo: HTMLElement | null;
  private start: StringId;
  private tariff: number;

  constructor(private readonly g: Game) {
    const { profile } = g.data;
    this.answer = new Promise((resolve) => {
      this.answerWith = resolve;
    });
    this.sounds = new FrameSounds(g.snd);
    this.herOpinion = new HerOpinion(g);
    this.hardest = hardestOpenTariff(profile);
    this.goals = goalsOf(profile, null);
    this.start = profile.plan.start;
    this.tariff = Math.min(profile.plan.tariff, this.hardest);
    this.slip = new Slip(g);
    this.lights = new LightSwitch(g.tr(START.lightsOn), () => void this.begin());
    this.rows = this.hangUpTheStrings();
    this.toDo = goalList(g, this.goals, { seed: 9, torn: 'b', drop: 12, line: 5 });
    this.setTheScene();
    this.root.append(
      h('div.tm-mass', { html: svg(1000, 1080, curtain()) }),
      h('h1', null, lettering(g.tr(START.heading), 4)),
      ...this.linesOnTheCurtain(),
      this.moth,
      btn(g.tr(START.back), () => this.goBack(), { seed: 8, cls: 'st-back', go: 'title', key: 'back' }),
      this.toDo ?? '',
      this.slip.el,
      this.dial.el,
      this.lights.el,
      ...keysToPress(),
    );
    g.ui.hud.append(this.root);
    if (this.toDo) fitGoals(this.toDo, GOALS_HIGH);
    this.nav = new Nav(g, this.root, {
      bare: true,
      first: () => this.lights.el, // Enter flips it, whatever else is chosen
      back: () => this.goBack(),
      escape: true,
      key: (key) => this.press(key),
    });
    this.show();
  }

  // ------------------------------------------------------------------ the picture

  /** Those that are yours, and those that something on your list brings. Every string has its own place. */
  private hangUpTheStrings(): StringRow[] {
    const { strings: open } = rangeOf(this.g.data.profile);
    const isKnown = (id: StringId): boolean =>
      open.includes(id) || this.goals.some(({ brings }) => brings.strings.includes(id));
    return STRING_IDS.filter(isKnown).map((id) => {
      return new StringRow(this.g, id, STRING_IDS.indexOf(id), open.includes(id), () => this.choose(id));
    });
  }

  private linesOnTheCurtain(): HTMLElement[] {
    const known = this.rows.map(({ id }) => id);
    const empty = STRING_IDS.flatMap((id, nth) => (known.includes(id) ? [] : [emptyLine(nth)]));
    return [...empty, ...this.rows.map(({ el }) => el)];
  }

  private setTheScene(): void {
    const { world, gfx } = this.g;
    hangHouseLamps(this.g);
    world.look(...TITLE_SEAT, true);
    world.look(...SEAT);
    gfx.post.fade = 0;
    this.g.playMusic('title', 0.8);
    this.sounds.prepareFirstNight();
  }

  private get chosenRow(): StringRow {
    return this.rows.find(({ id }) => id === this.start)!;
  }

  private show(): void {
    const { start, tariff, chosenRow } = this;
    const nth = STRING_IDS.indexOf(start);
    for (const row of this.rows) row.setChosen(row === chosenRow);
    this.moth.style.transform = `translate(${MOTH.x}px, ${MOTH.y + nth * ROW_HEIGHT}px) rotate(14deg)`;
    this.lights.setLocked(!chosenRow.isOpen);
    if (chosenRow.isOpen) this.slip.show(start, tariff);
    else this.slip.showLocked(start);
    this.showDial();
  }

  private showDial(): void {
    const results = Object.entries(this.g.data.profile.best[this.start] ?? {});
    const won = results.flatMap(([tariff, { wins }]) => (wins ? [Number(tariff)] : []));
    this.dial.show({ tariff: this.tariff, open: this.hardest, won });
  }

  // ------------------------------------------------------------------ choosing

  /** Up and down go through the strings, left and right turn the dial. */
  private press(key: Key): boolean {
    if (key === 'up') this.step(-1);
    else if (key === 'down') this.step(1);
    else if (key === 'left') this.turnTo(this.tariff - 1);
    else if (key === 'right') this.turnTo(this.tariff + 1);
    else if (key === 'ok') void this.begin();
    else return false;
    return true;
  }

  private step(by: 1 | -1): void {
    const { rows, chosenRow } = this;
    this.choose(rows[(rows.indexOf(chosenRow) + by + rows.length) % rows.length].id);
  }

  private choose(start: StringId): void {
    const isNew = start !== this.start;
    this.start = start;
    this.sounds.choosesString(STRING_IDS.indexOf(start));
    if (!isNew) return this.chosenRow.rattle();
    this.show();
    void this.herOpinion.about(start, this.chosenRow.isOpen);
  }

  private turnTo(tariff: number): void {
    if (tariff < 1 || tariff > HARDEST_TARIFF || !this.chosenRow.isOpen) return this.sounds.isLocked();
    if (tariff > this.hardest) {
      this.dial.refuse(this.tariff, tariff);
      this.slip.showLockedTariff(this.start, tariff);
      return this.sounds.isLocked();
    }
    this.tariff = tariff;
    this.sounds.turnsDial(tariff);
    this.slip.show(this.start, tariff);
    this.showDial();
  }

  // ------------------------------------------------------------------ leaving

  private async begin(): Promise<void> {
    const { g, start, tariff, chosenRow } = this;
    if (!chosenRow.isOpen) {
      this.lights.refuse();
      chosenRow.rattle();
      return this.sounds.isLocked();
    }
    this.nav.on = false;
    const isSure = await mayStartAnew(g);
    this.nav.on = true;
    if (isSure) this.answerWith({ start, tariff });
  }

  private goBack(): void {
    this.g.snd.sfx('ui_back');
    this.answerWith(null);
  }

  /** The switch goes up, the lamps flare, and the curtain flies away. Or you just go back. */
  async leave(toTheTable: boolean): Promise<void> {
    const { g } = this;
    this.nav.end();
    g.ui.hush();
    if (!toTheTable) return;
    this.lights.flip();
    this.sounds.lightsOn();
    this.herOpinion.seesTheLight();
    await g.wait(170);
    this.root.classList.add('gone');
    await goToTheTable(g);
  }
}

/** Small caps that only show while keys or a pad are used. */
const keysToPress = (): HTMLElement[] => [
  h('span.st-keys.strings', null, cap('updown')),
  h('span.st-keys.tariffs', null, cap('arrows')),
  h('span.st-keys.go', null, cap('ok')),
];
