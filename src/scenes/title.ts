/** The title: she is already at the table, the menu hangs on the curtain, and the cord of the lamp works. */
import {
  AT_THREE,
  CAUGHT_BY_THE_LIGHT,
  DO_NOT_GO,
  IN_THE_DARK,
  MENU,
  NOBODY_MOVES,
  POKED,
  TO_A_STRANGER,
  WELCOME_BACK,
  YOUR_CARDS_WAITED,
} from '../content/title.ts';
import type { Pose } from '../content/types.ts';
import { DEMO } from '../demo.ts';
import { h } from '../engine/dom.ts';
import type { T } from '../engine/i18n.ts';
import type { Pt } from '../engine/stage.ts';
import { load } from '../engine/store.ts';
import type { Game, Scene } from '../game.ts';
import { isTimeToKnock } from '../rules/endings.ts';
import { isNewcomer } from '../rules/profile.ts';
import { hangHouseLamps } from '../table/frame/houselamps.ts';
import { getPagesReady } from '../table/frame/ready.ts';
import { goToTheTable } from '../table/frame/tothetable.ts';
import { mouthBetweenRuns } from '../table/hermouth.ts';
import { knockKnock } from '../table/knock.ts';
import type { Strand } from '../table/strand.ts';
import { layOutTheWaitingRun } from '../table/waiting.ts';
import { curtain } from '../ui/curtain.ts';
import { Nav } from '../ui/nav.ts';
import { lettering } from '../ui/parts.ts';
import { svg } from '../ui/scrawl.ts';
import { credits } from './credits.ts';
import { openOptions } from './options.ts';
import { Cord } from './title/cord.ts';
import {
  entryButton,
  fitLowLine,
  fitSubtitle,
  titleEntries,
  type Entry,
  type TitleActions,
} from './title/entries.ts';
import { knockOnTheGlass } from './title/knock.ts';
import { Moth } from './title/moth.ts';
import { leaveCardsOnTheTable, REST, SEAT } from './title/seat.ts';
import { Sign } from './title/sign.ts';
import { nextSurprise, prepareSurprise } from './title/surprises.ts';
import { welcome } from './title/welcome.ts';
import '../engine/shell.ts';
import './title.css';

/** Her face while she says something nice. */
const CHEERFUL: Pose = { eyes: 'happy', mouth: 'laugh' };
/** When nobody moves for so many seconds, she knocks on the glass. Once. */
const BORED_AFTER = 25;
/** How many seconds she stays as the light has found her. */
const CAUGHT_FOR = 9;

/** The line for three in the morning is said once. */
let hasSaidThree = false;

/** `from`: the entry you come back from. */
export async function title(g: Game, from?: string): Promise<void> {
  if (!DEMO && isTimeToKnock(g.data.profile.endings)) return void g.flow(knockKnock);
  layOutTheWaitingRun(g);
  const isFirstStart = !load('save');
  if (isFirstStart) await welcome(g);
  void getPagesReady(g);
  await new Title(g).run(from);
}

class Title {
  private readonly root = h('div.tm.tm-title');
  private readonly menu = h('div.tm-menu');
  /** Lies over everything for the moment in which the lamp goes out. */
  private readonly night = h('div.tm-night');
  private readonly moth = new Moth();
  private readonly lamps: Strand;
  private readonly sign: Sign;
  private readonly cord: Cord;
  private nav: Nav | null = null;

  private isDark = false;
  /** Something is going on that must not be interrupted. */
  private isBusy = false;
  private isLeaving = false;
  private leave: () => void = () => {};
  /** How she stops what the light caught her doing. */
  private stopTheJoke: (() => void) | null = null;
  /** In so many seconds she does something else. 0: she stays as she is. */
  private left = 0;
  /** For so many seconds nobody has touched anything. */
  private idle = 0;
  private hasKnocked = false;
  /** How often: she has spoken, somebody has poked her, the light came back, somebody wanted to quit. */
  private said = 0;
  private pokes = 0;
  private returns = 0;
  private pleas = 0;
  /** The entry you were on before you went to the cord. */
  private beforeTheCord: HTMLElement | null = null;

  constructor(private readonly g: Game) {
    const { root, menu, moth, night } = this;
    this.lamps = hangHouseLamps(g);
    this.sign = new Sign(g);
    this.cord = new Cord(g, () => void this.pull());
    this.cord.knob.addEventListener('pick', () => this.perch(this.cord.knob));
    leaveCardsOnTheTable(g.world);
    const fabric = h('div.tm-mass', { html: svg(1000, 1080, curtain()) });
    root.append(fabric, menu, this.cord.el, this.sign.el, moth.el);
    g.ui.hud.append(root);
    this.cord.writeLabel();
    g.ui.top.append(night);
  }

  /** `back`: the page on this curtain that you come from. Then nothing goes dark, and she does not say hello again. */
  async run(back?: string): Promise<void> {
    const { g } = this;
    this.seatHer();
    if (back) this.root.classList.add(`from-${back}`);
    else this.comeOutOfTheDark();
    g.world.look(SEAT.x, SEAT.y, SEAT.near);
    g.world.dust(16);
    g.playMusic('title', 0.8);
    g.snd.ambience('room');
    g.snd.muffle(0, 0.3); // whoever comes here out of the dark at the table brings it along
    this.fill();
    g.ticks.add((dt) => this.tick(dt));
    this.sign.fallIn();
    this.nav = this.makeNav(back);
    const stop = this.listen();
    if (!back) void this.greet();
    await new Promise<void>((done) => {
      this.leave = done;
    });
    stop();
  }

  private seatHer(): void {
    const { g } = this;
    const { lumi } = g.world;
    lumi.drawn = mouthBetweenRuns(g);
    lumi.pose(REST);
    // The light in her head stays at the table.
    lumi.dizzy = 0;
    lumi.tilt(0);
    g.world.showTable = 1;
  }

  private comeOutOfTheDark(): void {
    const { dir, gfx, world } = this.g;
    world.lumi.snap();
    world.look(SEAT.x, SEAT.y, SEAT.near + 0.16, true);
    gfx.post.fade = 1;
    void dir.tween(420, (part) => {
      gfx.post.fade = 1 - part;
    });
    this.root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: 'backwards' });
  }

  private async greet(): Promise<void> {
    const { g, sign } = this;
    const isThree = new Date().getHours() === 3 || g.q.get('clock') === '3';
    const isTheFirstTime = !hasSaidThree;
    await g.wait(900);
    sign.drawTheDarkOne();
    await g.wait(600);
    if (this.isDark || this.isLeaving || this.said || this.stopTheJoke || !this.nav?.on) return;
    if (isThree && isTheFirstTime) this.sayItIsThree();
    else this.sayHello();
  }

  private sayItIsThree(): void {
    const { g } = this;
    hasSaidThree = true;
    g.world.lumi.jump(0.7);
    g.snd.hum('gasp');
    this.say(AT_THREE, 4.5);
  }

  private sayHello(): void {
    const { g } = this;
    const isRunWaiting = !!g.data.table;
    const toYou = isNewcomer(g.data.profile) ? TO_A_STRANGER : WELCOME_BACK;
    const line = isRunWaiting ? g.bag('title.waiting', YOUR_CARDS_WAITED) : g.bag('title.hello', toYou);
    if (!line) return;
    g.snd.hum(isRunWaiting ? 'sly' : 'happy');
    this.say(line, 3.4);
  }

  // ---------------------------------------------------------------- what she says
  private say(text: T, seconds = 3, face: Pose = CHEERFUL): void {
    const { ui } = this.g;
    if (!this.nav?.on || this.isLeaving) return;
    this.said++;
    this.handsUp(face);
    ui.put('speech', text);
    ui.fadeAfter('speech', seconds);
  }

  /** Her bubble hangs where her hands lie. So she rests her chin on them until it is gone, unless they have something else to do. */
  private handsUp(face: Pose): void {
    if (this.isBusy || this.stopTheJoke || this.isDark) return;
    this.g.world.lumi.pose({ ...face, hands: 'chin' });
    this.left = Math.max(this.left, 1);
  }

  /** Another face. While her bubble still hangs there, her hands stay up. */
  private change(face: Pose): void {
    const { ui, world } = this.g;
    world.lumi.pose(ui.lines.speech.on ? { ...face, hands: 'chin' } : face);
  }

  /** Has nobody had the time to read this sentence yet? */
  private isUnread(kind: 'speech' | 'writing'): boolean {
    const { ui } = this.g;
    const { on, typing, age, text } = ui.lines[kind];
    return !ui.fast && on && (typing || age < 0.7 + text.length * 0.045);
  }

  // ---------------------------------------------------------------- the menu
  private fill(): void {
    const { g, menu } = this;
    const low = h('div.low');
    const entries = titleEntries(g, this.actions);
    const big = entries.filter(({ small }) => !small).length;
    this.burnSteadily();
    menu.replaceChildren();
    menu.classList.toggle('first', big === 1);
    menu.classList.toggle('many', big >= 4);
    for (const [nth, entry] of entries.entries()) {
      const button = entryButton(g, entry, nth + 1);
      this.wire(button, entry);
      (entry.small ? low : menu).append(button);
      fitSubtitle(button);
    }
    menu.append(low);
    fitLowLine(low);
    this.nav?.focus(this.firstEntry, true);
  }

  private wire(button: HTMLElement, { look, pick }: Entry): void {
    button.addEventListener('click', () => {
      if (this.isLeaving) return;
      this.idle = 0;
      this.g.snd.sfx('ui_ok');
      pick(button);
    });
    button.addEventListener('pick', () => {
      this.idle = 0;
      this.perch(button);
      if (!this.isDark && !this.isBusy && !this.stopTheJoke) this.change(look);
    });
  }

  private get firstEntry(): HTMLElement | null {
    return this.menu.querySelector('button');
  }

  private readonly actions: TitleActions = {
    leaveFor: (scene) => this.leaveFor(scene),
    turnTo: (scene) => void this.turnTo(scene),
    options: () => void this.over(() => openOptions(this.g)),
    credits: () => this.rollTheCredits(),
    quit: (button) => this.quit(button),
  };

  /** Without flashes the lamp in the sign does not flicker. */
  private burnSteadily(): void {
    this.root.classList.toggle('calm', !this.g.data.settings.flash);
  }

  /** The moth sits down next to the chosen entry, as soon as the entry has flown in. */
  private perch(button: HTMLElement): void {
    const { cord, moth, nav } = this;
    if (!nav) {
      // With a keyboard the first entry is chosen while `Nav` is still being made.
      queueMicrotask(() => this.perch(button));
      return;
    }
    const arrival = button
      .getAnimations()
      .find((one) => (one as CSSAnimation).animationName === 'tmin' && one.playState === 'running');
    if (arrival) {
      const sitDown = (): void => {
        if (this.nav?.el === button) this.perch(button);
      };
      arrival.finished.then(sitDown, () => {});
      return;
    }
    const isSmall = button.classList.contains('small');
    const kind = isSmall ? 'small' : button === cord.knob ? 'cord' : 'entry';
    moth.flyTo(nav.box(button), kind);
  }

  // ---------------------------------------------------------------- keys and fingers
  /** The entries stand below each other, the small ones side by side. The cord hangs to the right of all of them. */
  private makeNav(back = ''): Nav {
    const { g, root, menu } = this;
    const all = (what: string): HTMLElement[] => [...menu.querySelectorAll<HTMLElement>(what)];
    return new Nav(g, root, {
      bare: true,
      round: true,
      stay: true,
      escape: true,
      back: () => this.wayOut(),
      first: () => menu.querySelector<HTMLElement>(`[data-go="${back}"]`) ?? this.firstEntry,
      rows: () => [...all(':scope > .tm-entry').map((entry) => [entry]), all('.low > .tm-entry')],
      key: (key) => this.onKey(key),
      edge: (key) => this.goToTheCord(key),
    });
  }

  /** True: nothing else happens with this key. */
  private onKey(key: string): boolean {
    const { cord, nav } = this;
    this.idle = 0;
    if (key === 'light') {
      cord.tug();
      return true;
    }
    const isAtTheCord = nav?.el === cord.knob;
    const leadsBack = key === 'left' || key === 'up' || key === 'down';
    if (!isAtTheCord || !leadsBack) return false;
    const before = this.beforeTheCord;
    nav.focus(before?.isConnected ? before : this.firstEntry);
    return true;
  }

  private goToTheCord(key: string): boolean {
    const nav = this.nav!;
    const { knob } = this.cord;
    if (key !== 'right' || nav.el === knob) return false;
    this.beforeTheCord = nav.el;
    nav.focus(knob);
    return true;
  }

  /** Backspace and Escape: out of the dark, to "Quit" where there is one, and from there back to where the menu begins. */
  private wayOut(): void {
    const { cord, menu } = this;
    const nav = this.nav!;
    if (this.isDark) return cord.tug();
    const quit = menu.querySelector<HTMLElement>('[data-danger]');
    nav.focus(quit && nav.el !== quit ? quit : this.firstEntry);
  }

  private listen(): () => void {
    const { g } = this;
    const onPoke = (): void => this.poked();
    addEventListener('poke', onPoke);
    const stop = g.listen({
      move: () => {
        this.idle = 0;
      },
      down: (place) => {
        this.idle = 0;
        if (this.sign.isOnTheBulb(place)) this.touchTheBulb();
        if (g.input.mode === 'touch') this.lookAt(place);
      },
    });
    return () => {
      stop();
      removeEventListener('poke', onPoke);
    };
  }

  private lookAt({ x, y }: Pt): void {
    this.g.world.lumi.gaze = { x: (x - 1350) / 900, y: (y - 440) / 600 };
    this.left = Math.max(this.left, 0.01);
  }

  // ---------------------------------------------------------------- poking at things
  /** Once is an accident. The third time she says something about it. */
  private poked(): void {
    const { g } = this;
    if (this.isLeaving || this.isBusy || this.isDark || !this.nav?.on) return;
    this.idle = 0;
    if (g.world.asleep) return this.settle();
    const nth = ++this.pokes % 3;
    if (nth === 2) this.change({ eyes: 'wide', ant: 'twitch' });
    if (nth !== 0) return;
    const line = g.bag('title.poke', POKED);
    const cross: Pose = { eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'fold' };
    g.world.lumi.pose(cross);
    g.snd.hum('hmm');
    if (line) this.say(line, 3, cross);
    this.left = 4;
  }

  /** The bulb in the sign sits a little loose in its socket, and she looks up to see who that was. */
  private touchTheBulb(): void {
    const { g, sign } = this;
    if (this.isDark || this.isBusy || this.isLeaving || !this.nav?.on) return;
    g.snd.sfx('bulb_squeak', { vol: 0.5 });
    sign.wobble();
    if (!this.stopTheJoke) {
      this.change({ eyes: 'wide', ant: 'up' });
      g.world.lumi.gaze = { x: -0.7, y: -0.5 };
      this.left = 1.5;
    }
    if (!g.data.settings.flash) return;
    g.snd.sfx('bulb_flicker', { vol: 0.4 });
    sign.flicker();
  }

  // ---------------------------------------------------------------- somebody leaves
  /**
   * The other pages know nothing of what was going on here: so she sits on her chair again, whatever she was up to, and
   * the music no longer comes out of the dark. False: somebody is leaving already.
   */
  private getReadyToLeave(): boolean {
    if (this.isLeaving) return false;
    const { g, nav, stopTheJoke } = this;
    this.isLeaving = true;
    nav!.end();
    if (stopTheJoke) this.settle();
    g.world.rim = 0;
    g.snd.muffle(0, 0.3);
    g.apply();
    return true;
  }

  /** The next scene begins. Nothing of the title listens any more, or the whole page would stay in memory. */
  private handOverTo(scene: Scene): void {
    this.leave();
    this.g.flow(scene);
  }

  /** The curtain stays: the other page opens as soon as nothing is missing in it. */
  private async turnTo(scene: Scene): Promise<void> {
    if (!this.getReadyToLeave()) return;
    await getPagesReady(this.g);
    this.handOverTo(scene);
  }

  /** The lamp goes out, the curtain opens, and something else begins. */
  private leaveFor(scene: Scene): void {
    if (!this.getReadyToLeave()) return;
    const { g } = this;
    g.ui.hush();
    g.snd.sfx('bulb_off');
    this.lightTheSign(false);
    this.root.classList.add('gone');
    g.world.lumi.pose({ eyes: 'wide', ant: 'up' });
    void goToTheTable(g).then(() => this.handOverTo(scene));
  }

  private rollTheCredits(): void {
    if (!this.getReadyToLeave()) return;
    this.g.ui.hush();
    this.handOverTo(async (g) => {
      await credits(g);
      g.flow((again) => title(again, 'credits'));
    });
  }

  /** She has something to say about it. Whoever asks twice may go. */
  private quit(button: HTMLElement): void {
    const { g } = this;
    if (this.pleas++ > 0) return window.shell!.quit();
    if (g.world.asleep) this.settle();
    const sad: Pose = { eyes: 'sad', ant: 'droop', wings: 'droop' };
    g.world.lumi.pose(sad);
    g.snd.hum('sad');
    const plea = g.bag('title.plea', DO_NOT_GO);
    if (plea) this.say(plea, 4, sad);
    button.querySelector('.tx')!.replaceChildren(lettering(g.tr(MENU.quitAnyway), 3));
    fitLowLine(button.parentElement!);
    if (this.nav?.el === button) this.perch(button);
  }

  /** Something else lies over the title for a while. */
  private async over(openPage: () => Promise<void>): Promise<void> {
    const { g, root } = this;
    const nav = this.nav!;
    const { lang } = g.data.settings;
    this.stopTheJoke?.();
    g.ui.hush();
    nav.on = false;
    root.classList.add('under');
    await openPage();
    root.classList.remove('under');
    nav.on = true;
    this.idle = 0;
    this.burnSteadily();
    const isSaveGone = !this.menu.querySelector('.tm-entry');
    if (lang === g.data.settings.lang && !isSaveGone) return;
    this.cord.writeLabel();
    this.fill();
  }

  // ---------------------------------------------------------------- the lamp
  private lightTheSign(isOn: boolean): void {
    this.sign.lightUp(isOn);
    this.root.classList.toggle('dark', !isOn);
  }

  private async pull(): Promise<void> {
    if (this.isBusy || this.isLeaving) return;
    this.isBusy = true;
    this.idle = 0;
    this.endWhatSheSays();
    this.isDark = !this.isDark;
    if (this.isDark) await this.goDark();
    else await this.comeBack();
    this.isBusy = false;
  }

  /** A sentence is not cut off by the light. */
  private endWhatSheSays(): void {
    const { ui } = this.g;
    for (const kind of ['speech', 'writing'] as const) {
      if (this.isUnread(kind)) ui.lines[kind].finish();
      else ui.hush(kind);
    }
  }

  private async goDark(): Promise<void> {
    const { g, night, sign } = this;
    const { snd, world } = g;
    const { music, amb } = g.data.settings;
    snd.sfx('cord');
    snd.sfx('bulb_off');
    snd.setVol('music', 0);
    snd.setVol('amb', 0);
    night.classList.add('on');
    this.lamps.power = 0;
    world.shake(0.25);
    this.lightTheSign(false);
    this.stopTheJoke?.();
    await g.wait(60);
    sign.drawTheDarkOne();
    await g.wait(640);
    world.lumi.pose({ eyes: 'calm', ant: 'calm', wings: 'open', body: 'sit', mouth: 'smile' });
    world.lumi.snap();
    world.rim = 11;
    world.look(-372, -24, 1, true);
    night.classList.remove('on');
    snd.muffle(0.5, 0.1);
    snd.setVol('music', music * 0.7);
    snd.setVol('amb', amb);
    this.left = 2.6;
  }

  private async comeBack(): Promise<void> {
    const { g } = this;
    const { snd, world } = g;
    snd.sfx('cord');
    snd.sfx('bulb_on');
    snd.muffle(0, 0.1);
    world.rim = 0;
    g.apply();
    const surprise = nextSurprise(g);
    const show = await prepareSurprise(g, surprise);
    this.stopTheJoke?.();
    const stop = show();
    const { knob } = this.cord;
    knob.classList.toggle('tagless', !!surprise.hidesTheTag);
    this.stopTheJoke = () => {
      stop();
      knob.classList.remove('tagless');
      this.stopTheJoke = null;
    };
    this.lamps.power = 1;
    this.lamps.flareAll();
    this.lightTheSign(true);
    if (g.data.settings.flash) this.flash();
    world.shake(0.2);
    this.left = CAUGHT_FOR;
    void this.talkAboutIt(!!surprise.sleeps);
  }

  private flash(): void {
    const flash = this.root.appendChild(h('div.tm-flash'));
    setTimeout(() => flash.remove(), 420);
  }

  /** The first times she always has something to say about the light. */
  private async talkAboutIt(isAsleep: boolean): Promise<void> {
    const { g } = this;
    const wantsTo = this.returns++ < 2 || Math.random() < 0.7;
    if (!wantsTo) return;
    const line = g.bag('title.back', CAUGHT_BY_THE_LIGHT);
    if (!line || isAsleep) return;
    await g.wait(650);
    await g.dir.until(() => !this.isUnread('writing'));
    if (this.isDark || this.isLeaving || this.isUnread('speech')) return;
    g.ui.hush('writing'); // it hangs where she is going to speak
    this.say(line, 3);
  }

  /** Back to how she was, as if she had never moved. */
  private settle(): void {
    const { g } = this;
    const { lumi } = g.world;
    const wasUpToSomething = !!this.stopTheJoke;
    this.stopTheJoke?.();
    lumi.gaze = null;
    g.world.look(SEAT.x, SEAT.y, SEAT.near, wasUpToSomething);
    lumi.pose(REST);
    if (!wasUpToSomething) return;
    lumi.snap();
    lumi.snapIn();
    g.snd.sfx('wing_flap', { vol: 0.5 });
    g.world.dust(8);
  }

  // ---------------------------------------------------------------- every picture
  private tick(dt: number): void {
    const { g } = this;
    this.cord.step(dt);
    if (this.isLeaving) return;
    const pointer = g.input.p.x > -999 ? g.input.p : null;
    this.sign.watch(pointer);
    const isAtRest = !this.stopTheJoke && !this.isDark;
    if (pointer && g.input.mode === 'mouse' && isAtRest) this.leanTowards(pointer);
    this.count(dt);
    if (this.isBusy) return;
    this.idle += dt;
    const isBored = this.idle > BORED_AFTER && !this.isDark && !this.stopTheJoke && this.nav!.on;
    if (!isBored || this.hasKnocked) return;
    this.hasKnocked = true;
    void this.knock();
  }

  /** The room moves a little with the mouse. */
  private leanTowards({ x, y }: Pt): void {
    const { cam } = this.g.world;
    cam.x.to = (SEAT.x + ((x - 960) / 960) * 9) * SEAT.near;
    cam.y.to = (SEAT.y + ((y - 540) / 540) * 6) * SEAT.near;
  }

  /** What she is doing goes on for a while. Then she goes back to her place, or says something in the dark. */
  private count(dt: number): void {
    if (this.left <= 0) return;
    this.left -= dt;
    if (this.left > 0) return;
    if (this.isDark) this.writeInTheDark();
    else if (this.g.ui.lines.speech.on) this.left = 0.2;
    else this.settle();
  }

  private writeInTheDark(): void {
    const { g } = this;
    const line = Math.random() < 0.8 ? g.bag('title.dark', IN_THE_DARK) : null;
    if (line) {
      g.ui.put('writing', line);
      g.ui.fadeAfter('writing', 3.4);
      g.snd.sfx('scratch', { vol: 0.3 });
    }
    g.world.look(-352, -34, 1.12);
  }

  private async knock(): Promise<void> {
    const { g } = this;
    this.isBusy = true;
    const takeTheHandAway = await knockOnTheGlass(g, this.root);
    const line = g.bag('title.idle', NOBODY_MOVES);
    if (line) this.say(line, 4);
    await g.wait(1500);
    await takeTheHandAway();
    g.world.look(SEAT.x, SEAT.y, SEAT.near);
    g.world.lumi.pose(REST);
    this.isBusy = false;
    if (g.ui.lines.speech.on) this.handsUp(REST);
  }
}
