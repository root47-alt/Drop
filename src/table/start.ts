/** The page before a run: which string hangs over the table, and how much she can take. Everything was chosen last time already. */
import { START } from '../content/frame.ts';
import type { Pose } from '../content/types.ts';
import { h } from '../engine/dom.ts';
import type { Key } from '../engine/input.ts';
import type { Game } from '../game.ts';
import { hardestOpenTariff, rangeOf, type Plan } from '../rules/profile.ts';
import { STRING_IDS, type StringId } from '../rules/strings.ts';
import { HARDEST_TARIFF } from '../rules/tariffs.ts';
import { title } from '../scenes/title.ts';
import { curtain } from '../ui/curtain.ts';
import { Nav } from '../ui/nav.ts';
import { btn, cap, lettering, mothArt } from '../ui/parts.ts';
import { svg } from '../ui/scrawl.ts';
import { mayStartAnew, startPlan } from './flow.ts';
import { loadLampMeasures } from './frame/hanglamp.ts';
import { hangHouseLamps } from './frame/houselamps.ts';
import { FrameSounds } from './frame/sounds.ts';
import { TariffDial } from './start/dial.ts';
import { LightSwitch } from './start/lightswitch.ts';
import { Slip } from './start/slip.ts';
import { ROW_HEIGHT, StringRow } from './start/stringrow.ts';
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
const SEAT = [-468, 52, 0.9] as const;
/** The table is full of your things, so she leans on her elbows, and both hands stay in sight. */
const REST: Pose = { eyes: 'calm', mouth: 'smile', ant: 'up', wings: 'open', body: 'sit', hands: 'chin' };
/** So long her opinion about a string lasts. */
const OPINION = 4500;

/** What she has said about a string, she does not say again until the game is closed. */
const said = new Set<StringId>();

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
  private readonly hardest: number;
  private start: StringId;
  private tariff: number;
  /** Counts her reactions: only the last one ends in peace. */
  private reactions = 0;

  constructor(private readonly g: Game) {
    const { profile } = g.data;
    this.answer = new Promise((resolve) => {
      this.answerWith = resolve;
    });
    this.sounds = new FrameSounds(g.snd);
    this.hardest = hardestOpenTariff(profile);
    this.start = profile.plan.start;
    this.tariff = Math.min(profile.plan.tariff, this.hardest);
    this.slip = new Slip(g);
    this.lights = new LightSwitch(g.tr(START.lightsOn), () => void this.begin());
    this.rows = this.hangUpTheStrings();
    this.setTheScene();
    this.root.append(
      h('div.tm-mass', { html: svg(1000, 1080, curtain()) }),
      h('h1', null, lettering(g.tr(START.heading), 4)),
      ...this.rows.map(({ el }) => el),
      this.moth,
      btn(g.tr(START.back), () => this.goBack(), { seed: 8, cls: 'st-back', go: 'title' }),
      this.slip.el,
      this.dial.el,
      this.lights.el,
      ...keysToPress(),
    );
    g.ui.hud.append(this.root);
    this.nav = new Nav(g, this.root, {
      bare: true,
      back: () => this.goBack(),
      escape: true,
      key: (key) => this.press(key),
    });
    this.show();
  }

  // ------------------------------------------------------------------ the picture

  private hangUpTheStrings(): StringRow[] {
    const open = rangeOf(this.g.data.profile).strings;
    return STRING_IDS.map((id, nth) => {
      return new StringRow(this.g, id, nth, open.includes(id), () => this.choose(id));
    });
  }

  private setTheScene(): void {
    const { world, gfx } = this.g;
    hangHouseLamps(this.g);
    world.look(...TITLE_SEAT, true);
    world.look(...SEAT);
    world.lumi.pose(REST);
    gfx.post.fade = 0;
    this.g.playMusic('title', 0.8);
    this.sounds.prepareFirstNight();
  }

  private get chosenRow(): StringRow {
    return this.rows.find(({ id }) => id === this.start)!;
  }

  private show(): void {
    const { start, tariff, chosenRow } = this;
    const nth = this.rows.indexOf(chosenRow);
    for (const row of this.rows) row.setChosen(row === chosenRow);
    this.moth.style.transform = `translate(4px, ${84 + nth * ROW_HEIGHT}px) rotate(-16deg)`;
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
    const { length } = STRING_IDS;
    this.choose(STRING_IDS[(STRING_IDS.indexOf(this.start) + by + length) % length]);
  }

  private choose(start: StringId): void {
    const isNew = start !== this.start;
    this.start = start;
    this.sounds.choosesString(STRING_IDS.indexOf(start));
    if (!isNew) return this.chosenRow.rattle();
    this.show();
    void this.sheReacts();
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

  /** She looks at what you have picked, and she has an opinion about it. Then she leans on her hands again. */
  private async sheReacts(): Promise<void> {
    const { g, start, chosenRow } = this;
    const { lumi } = g.world;
    const nth = ++this.reactions;
    lumi.pose({ ...REST, ...REACTIONS[start] });
    if (chosenRow.isOpen && !said.has(start)) this.sheSays(start);
    await g.wait(OPINION);
    if (nth === this.reactions) lumi.pose(REST);
  }

  private sheSays(start: StringId): void {
    const { ui } = this.g;
    said.add(start);
    ui.put('speech', START.sheSays[start]);
    ui.fadeAfter('speech', 3);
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
    this.reactions++;
    g.ui.hush();
    if (!toTheTable) return;
    this.lights.flip();
    this.sounds.lightsOn();
    g.world.lumi.pose({ ...REST, eyes: 'wide' });
    await g.wait(170);
    this.root.classList.add('gone');
    await g.dir.tween(300, (part) => {
      g.gfx.post.fade = part;
    });
  }
}

/** Small caps that only show while keys or a pad are used. */
const keysToPress = (): HTMLElement[] => [
  h('span.st-keys.strings', null, cap('updown')),
  h('span.st-keys.tariffs', null, cap('arrows')),
  h('span.st-keys.go', null, cap('ok')),
];

/**
 * What her hands do goes with what she says about a string (START.sheSays): she blows out candles, wipes away a tear,
 * shows how short the cord is. The bubble hangs on the right, so no hand goes up there.
 */
const REACTIONS: Record<StringId, Pose> = {
  leftovers: { eyes: 'happy' },
  birthday: { eyes: 'half', mouth: 'kiss', hands: 'kiss' },
  savings: { eyes: 'wide', mouth: 'pout', hands: 'cheek' },
  gossip: { eyes: 'sly', mouth: 'smirk', hands: 'hush' },
  album: { eyes: 'half', mouth: 'pout', ant: 'left' },
  shortCord: { eyes: 'sly', mouth: 'grin', hands: 'hold' },
  jumpStart: { eyes: 'wide', mouth: 'grin', ant: 'twitch', hands: 'heart' },
};
