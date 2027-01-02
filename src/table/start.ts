/** The page before a run: which string hangs over the table, and how much she can take. Everything was chosen last time already. */
import { START } from '../content/frame.ts';
import { h } from '../engine/dom.ts';
import { CAN_BE_WON, STRINGS_HERE } from '../edition.ts';
import type { Key } from '../engine/input.ts';
import type { Game, Scene } from '../game.ts';
import { goalsOf, type Goal } from '../rules/goals.ts';
import { hardestOpenTariff, mayPlayJustCards, openedBy, rangeOf, type Plan } from '../rules/profile.ts';
import type { LampId } from '../rules/lamps.ts';
import type { StringId } from '../rules/strings.ts';
import { HARDEST_TARIFF } from '../rules/tariffs.ts';
import { title } from '../scenes/title.ts';
import { Nav } from '../ui/nav.ts';
import { snug } from '../ui/loud.ts';
import { btn, cap, lettering, mothArt } from '../ui/parts.ts';
import { svg } from '../ui/scrawl.ts';
import { startPlan } from './flow.ts';
import { drawnCurtain } from './frame/drawncurtain.ts';
import { fitGoals, goalList } from './frame/goallist.ts';
import { loadLampMeasures } from './frame/hanglamp.ts';
import { FrameSounds } from './frame/sounds.ts';
import { flipTheSwitch, setTheScene } from './start/beforearun.ts';
import { TariffDial } from './start/dial.ts';
import { LightSwitch } from './start/lightswitch.ts';
import { ModeTags, type Mode } from './start/modes.ts';
import { newOrOld, noteAboutOldRun } from './start/oldrun.ts';
import { HerOpinion } from './start/opinion.ts';
import { Slip } from './start/slip.ts';
import { emptyLine, ROW_HEIGHT, StringRow } from './start/stringrow.ts';
import './start.css';

export async function startPage(g: Game): Promise<void> {
  await loadLampMeasures();
  const page = new StartPage(g);
  const run = await page.answer;
  await page.leave(run !== null);
  g.flow(run ?? ((game) => title(game, 'play')));
}

/** Where nobody can win, there is only one way to play. Then a question stands in the corner, beside the list of goals and not below it. */
const HEADING = { wide: 470, high: 66 };
/** The list of goals ends above the slip. Where there is no dial, the slip lies beside it. */
const GOALS_HIGH = CAN_BE_WON ? 756 : 1000;
/** So long the slip still tells about something that the mouse has just left: on the way to the next lamp it does not change twice. */
const LINGERS_MS = 120;
/** The moth sits on the right end of the chosen tag, where it covers no lamp and no word. */
const MOTH = { x: 566, y: 76 };

class StartPage {
  /** The run that shall begin, or null: back to the title. */
  readonly answer: Promise<Scene | null>;
  private answerWith!: (run: Scene | null) => void;
  private readonly root = h('div.tm.st');
  private readonly rows: StringRow[];
  /** Nobody needs one where there is only one tariff. */
  private readonly dial = CAN_BE_WON ? new TariffDial((tariff) => this.turnTo(tariff)) : null;
  private readonly slip: Slip;
  private readonly lights: LightSwitch;
  private readonly moth = h('div.tm-moth.on', { html: svg(92, 92, mothArt(3)) });
  private readonly nav: Nav;
  private readonly sounds: FrameSounds;
  private readonly herOpinion: HerOpinion;
  private readonly hardest: number;
  private readonly goals: readonly Goal[];
  private readonly toDo: HTMLElement | null;
  private readonly modes: ModeTags | null;
  private start: StringId;
  private tariff: number;
  private mode: Mode;
  /** Counts the looks: only the last one decides what stands on the slip. */
  private looks = 0;
  /** The slip says why something cannot be chosen yet. It is not what the switch would start. */
  private isAboutALock = false;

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
    const mayChoose = mayPlayJustCards(profile);
    this.mode = mayChoose && profile.plan.justCards ? 'just cards' : 'week';
    this.modes = CAN_BE_WON ? new ModeTags(g, mayChoose, (mode) => this.turnToMode(mode)) : null;
    this.slip = new Slip(g);
    this.lights = new LightSwitch(g.tr(START.lightsOn), () => void this.begin());
    this.lights.el.addEventListener('pointerenter', () => this.isAboutALock && this.writeSlip());
    this.rows = this.hangUpTheStrings();
    this.toDo = goalList(g, this.goals, { seed: 9, torn: 'b', drop: 12, line: 5 });
    setTheScene(g, this.sounds);
    this.root.append(
      drawnCurtain(),
      this.modes?.el ?? this.question(),
      ...this.linesOnTheCurtain(),
      this.moth,
      btn(g.tr(START.back), () => this.goBack(), { seed: 8, cls: 'st-back', go: 'title', key: 'back' }),
      noteAboutOldRun(g),
      this.toDo ?? '',
      this.slip.el,
      this.dial?.el ?? '',
      this.lights.el,
      ...keysToPress(!!this.dial),
    );
    g.ui.hud.append(this.root);
    const question = this.root.querySelector('h1');
    if (question) snug(question, HEADING.high, HEADING.wide);
    if (this.toDo) this.explainGoals(this.toDo);
    this.nav = new Nav(g, this.root, {
      bare: true,
      first: () => this.lights.el, // Enter flips it, whatever else is chosen
      back: () => this.goBack(),
      escape: true,
      key: (key) => this.press(key),
      turn: this.modes ? () => this.turnToMode(this.mode === 'week' ? 'just cards' : 'week') : undefined,
    });
    this.show();
  }

  // ------------------------------------------------------------------ the picture

  private question(): HTMLElement {
    return h('h1', null, lettering(this.g.tr(START.heading), 4));
  }

  /** Those that are yours, those that something on your list brings, and those that are on their way. Every string has its own place. */
  private hangUpTheStrings(): StringRow[] {
    const { profile } = this.g.data;
    const { strings: open } = rangeOf(profile);
    const ahead = [...this.goals.map(({ deed }) => deed), ...profile.doneEarly];
    const isKnown = (id: StringId): boolean =>
      open.includes(id) || ahead.some((deed) => openedBy(deed).strings.includes(id));
    return STRINGS_HERE.filter(isKnown).map((id) => {
      const actions = {
        pick: () => this.choose(id),
        look: (at: LampId | 'the string' | null) =>
          this.lookAt(at && (() => (at === 'the string' ? this.writeAbout(id) : this.slip.showLamp(at)))),
      };
      return new StringRow(this.g, id, STRINGS_HERE.indexOf(id), open.includes(id), actions);
    });
  }

  private linesOnTheCurtain(): HTMLElement[] {
    const known = this.rows.map(({ id }) => id);
    const look = (isLooking: boolean): void => this.lookAt(isLooking && (() => this.slip.showRoomForMore()));
    const empty = STRINGS_HERE.flatMap((id, nth) => (known.includes(id) ? [] : [emptyLine(nth, look)]));
    return [...empty, ...this.rows.map(({ el }) => el)];
  }

  /** Whoever looks at something on the list sees what it brings. */
  private explainGoals(list: HTMLElement): void {
    fitGoals(list, GOALS_HIGH);
    for (const [nth, line] of list.querySelectorAll<HTMLElement>('.gl-goal').entries()) {
      line.addEventListener('pointerenter', () =>
        this.lookAt(() => this.slip.showWhatItBrings(this.goals[nth])),
      );
      line.addEventListener('pointerleave', () => this.lookAt(null));
    }
  }

  /** The slip tells about whatever the mouse lies on. When it has left, the chosen string stands there again. */
  private lookAt(write: (() => void) | null | false): void {
    const nth = ++this.looks;
    if (write) return write();
    void this.g.wait(LINGERS_MS).then(() => nth === this.looks && this.writeSlip());
  }

  private get chosenRow(): StringRow {
    return this.rows.find(({ id }) => id === this.start)!;
  }

  private show(): void {
    const { chosenRow } = this;
    const nth = STRINGS_HERE.indexOf(this.start);
    for (const row of this.rows) {
      row.setChosen(row === chosenRow);
      row.showBest(this.mode);
    }
    this.modes?.mark(this.mode);
    this.moth.style.transform = `translate(${MOTH.x}px, ${MOTH.y + nth * ROW_HEIGHT}px) rotate(14deg)`;
    this.lights.setLocked(!chosenRow.isOpen);
    this.writeSlip();
    this.showDial();
  }

  /** What is chosen. */
  private writeSlip(): void {
    this.looks++;
    this.isAboutALock = false;
    this.writeAbout(this.start);
  }

  private writeAbout(start: StringId): void {
    const { isOpen } = this.rows.find(({ id }) => id === start)!;
    if (isOpen) this.slip.show(start, this.tariff);
    else this.slip.showLocked(start);
  }

  private showDial(): void {
    const results = Object.entries(this.g.data.profile.best[this.start] ?? {});
    const won = results.flatMap(([tariff, { wins }]) => (wins ? [Number(tariff)] : []));
    this.dial?.show({ tariff: this.tariff, open: this.hardest, won });
  }

  // ------------------------------------------------------------------ choosing

  /** Up and down go through the strings, left and right turn the dial. */
  private press(key: Key): boolean {
    if (key === 'up') this.step(-1);
    else if (key === 'down') this.step(1);
    else if (key === 'left') this.turnTo(this.tariff - 1);
    else if (key === 'right') this.turnTo(this.tariff + 1);
    else if (key === 'note') this.chosenRow.lookAtTheNextLamp();
    else if (key === 'ok') this.pressEnter();
    else return false;
    return true;
  }

  /**
   * Enter flips the switch, but not while somebody still hammers on it from the page before. And what one reads there is
   * what begins: if that is something locked, Enter only brings back what is chosen.
   */
  private pressEnter(): void {
    if (!this.nav.grace.counts()) return;
    if (this.isAboutALock) this.writeSlip();
    else void this.begin();
  }

  private step(by: 1 | -1): void {
    const { rows, chosenRow } = this;
    this.choose(rows[(rows.indexOf(chosenRow) + by + rows.length) % rows.length].id);
  }

  private choose(start: StringId): void {
    const isNew = start !== this.start;
    this.start = start;
    this.sounds.choosesString(STRINGS_HERE.indexOf(start));
    if (!isNew) return this.chosenRow.rattle();
    this.show();
    void this.herOpinion.about(start, this.chosenRow.isOpen);
  }

  /** The same strings and tariffs, but the other way to play. The slip says what is different. */
  private turnToMode(mode: Mode): void {
    const { profile } = this.g.data;
    if (mode === 'just cards' && !mayPlayJustCards(profile)) {
      this.modes!.rattle();
      this.slip.showLockedMode();
      this.isAboutALock = true;
      return this.sounds.isLocked();
    }
    const isNew = mode !== this.mode;
    this.mode = mode;
    this.g.snd.sfx('page');
    this.show();
    this.slip.showMode(mode);
    if (isNew && mode === 'just cards') void this.herOpinion.aboutJustCards();
  }

  private turnTo(tariff: number): void {
    if (!this.dial) return;
    if (tariff < 1 || tariff > HARDEST_TARIFF || !this.chosenRow.isOpen) return this.sounds.isLocked();
    if (tariff > this.hardest) {
      this.dial.refuse(this.tariff, tariff);
      this.slip.showLockedTariff(this.start, tariff);
      this.isAboutALock = true;
      return this.sounds.isLocked();
    }
    this.tariff = tariff;
    this.sounds.turnsDial(tariff);
    this.writeSlip();
    this.showDial();
  }

  // ------------------------------------------------------------------ leaving

  private async begin(): Promise<void> {
    const { g, chosenRow } = this;
    if (!chosenRow.isOpen) {
      this.lights.refuse();
      chosenRow.rattle();
      return this.sounds.isLocked();
    }
    this.nav.on = false;
    const run = await newOrOld(g, startPlan(this.plan));
    this.nav.on = true;
    if (run) this.answerWith(run);
  }

  private get plan(): Plan {
    const { start, tariff, mode } = this;
    return { start, tariff, ...(mode === 'just cards' && { justCards: true }) };
  }

  /** Whoever comes back finds everything as it was. Only a string that is still locked is not kept. */
  private goBack(): void {
    const { g, plan } = this;
    const { profile } = g.data;
    g.snd.sfx('ui_back');
    const start = this.chosenRow.isOpen ? plan.start : profile.plan.start;
    g.data.profile = { ...profile, plan: { ...plan, start } };
    g.store();
    this.answerWith(null);
  }

  /** To the table, or just back to the title. */
  async leave(toTheTable: boolean): Promise<void> {
    const { g, root, lights, sounds, herOpinion } = this;
    this.nav.end();
    g.ui.hush();
    if (toTheTable) await flipTheSwitch(g, { root, lights, sounds, herOpinion });
  }
}

/** Small caps that only show while keys or a pad are used. */
const keysToPress = (hasDial: boolean): (HTMLElement | string)[] => [
  h('span.st-keys.strings', null, cap('updown')),
  hasDial ? h('span.st-keys.tariffs', null, cap('arrows')) : '',
  h('span.st-keys.go', null, cap('ok')),
];
