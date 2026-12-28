import '../ui/menu.css';
import type { P2, P3 } from '../art/brush.ts';
import type { Pose } from '../content/types.ts';
import { DEMO } from '../demo.ts';
import { h } from '../engine/dom.ts';
import { getLang } from '../engine/i18n.ts';
import { speak, spoken } from '../engine/langs.ts';
import { erase, load } from '../engine/store.ts';
import { spaceless } from '../engine/words.ts';
import type { Sym } from '../game/duel.ts';
import type { Game, SaveData } from '../game.ts';
import type { Run } from '../game/run.ts';
import { isTimeToKnock } from '../rules/endings.ts';
import { isNewcomer } from '../rules/profile.ts';
import { LOGO, sign } from '../ui/logo.ts';
import { snug, whole } from '../ui/loud.ts';
import { Nav } from '../ui/nav.ts';
import { btn, flip, lettering, mothArt, pic } from '../ui/parts.ts';
import { getPagesReady } from '../table/frame/ready.ts';
import { knockKnock } from '../table/knock.ts';
import { hangHouseLamps } from '../table/frame/houselamps.ts';
import { goToTheTable } from '../table/frame/tothetable.ts';
import { Sleeper } from '../table/sleeper.ts';
import type { Strand } from '../table/strand.ts';
import { CREAM, INK, PINK, area, ink, line, paper, ring, solid, spot, svg, swash, tape } from '../ui/scrawl.ts';
import { BACK, DARK, HELLO, IDLE, M, NEW, PLEA, POKE, THREE, WAITING } from '../ui/strings_menu.ts';
import { album, type Tab } from './album.ts';
import { credits } from './credits.ts';
import { openOptions } from './options.ts';
import '../engine/shell.ts';
import type { World } from './world.ts';
import { curtain } from '../ui/curtain.ts';
import { entryButton, titleEntries, type TitleActions } from './title_entries.ts';
import { mouthBetweenRuns } from '../table/hermouth.ts';

/** Where she sits on the title: to the right, just far enough away that feathers and wings are in the picture. */
const SEAT = { x: -402, y: 4, z: 0.98 };
/** How she sits there. */
const REST: Pose = { eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open', body: 'lean', hands: 'arms' };
/** Her face while she says something nice. */
const CHEERFUL: Pose = { eyes: 'happy', mouth: 'laugh' };
/** The logo on the stage, and where a point of the drawing ends up there. */
const SIGN = { x: 14, y: 20, w: 1000, turn: -1.6 };
const onLogo = (x: number, y: number): [number, number] => { const k = SIGN.w / LOGO.w, a = SIGN.turn * 0.01745, X = (x - LOGO.bulb[0]) * k, Y = y * k; return [SIGN.x + LOGO.bulb[0] * k + X * Math.cos(a) - Y * Math.sin(a), SIGN.y + X * Math.sin(a) + Y * Math.cos(a)]; };
interface Silly { id: string; pose: Pose; hang?: boolean; look?: [number, number, number]; outside?: boolean; /** On the table, with her head on her arms. */ asleep?: boolean; /** The tag of the cord would lie on her face or her arm. So she has taken it down. */ tagless?: boolean }
/** What she looks like when the light comes back. A bag: nothing repeats until everything was seen. */
const SILLY: readonly Silly[] = [
  { id: 'hang', pose: { eyes: 'happy', ant: 'droop', wings: 'fold', body: 'sit', mouth: 'smile' }, hang: true },
  { id: 'near', pose: { eyes: 'wide', ant: 'up', wings: 'open', body: 'sit', mouth: 'pout' }, look: [-162, -92, 2.35], tagless: true },
  { id: 'sleep', pose: { eyes: 'closed', ant: 'droop', wings: 'fold', body: 'sit', mouth: 'smile' }, asleep: true, tagless: true },
  { id: 'low', pose: { eyes: 'sly', ant: 'up', wings: 'fold', body: 'low', mouth: 'none' } },
  { id: 'window', pose: { eyes: 'wide', ant: 'up', wings: 'open', body: 'sit', mouth: 'smile' }, outside: true, look: [-372, -86, 1.62] },
  { id: 'hide', pose: { eyes: 'closed', ant: 'flat', wings: 'fold', body: 'sit', mouth: 'grin', hands: 'hide' } },
  { id: 'hush', pose: { eyes: 'sly', ant: 'up', wings: 'calm', body: 'lean', mouth: 'smirk', hands: 'hush' } },
  { id: 'kiss', pose: { eyes: 'closed', ant: 'up', wings: 'open', body: 'lean', mouth: 'kiss', hands: 'kiss' } },
  { id: 'heart', pose: { eyes: 'happy', ant: 'up', wings: 'open', body: 'sit', mouth: 'grin', hands: 'heart' } },
  { id: 'cheer', pose: { eyes: 'happy', ant: 'up', wings: 'open', body: 'sit', mouth: 'laugh', hands: 'cheer' }, look: [-560, 40, 0.86], tagless: true },
];
/** The line for three in the morning is said once. */
let seen3 = false;
const copy = <A>(x: A): A => JSON.parse(JSON.stringify(x)) as A;
export const seed = (): number => Date.now() % 2 ** 31;

/** The title: she is already at the table. The lamp cord works. `open` shows the album at once: after an ending that was watched again. */
export async function title(g: Game, open?: Tab, /** The entry you come back from. */ from?: string): Promise<void> {
  if (isTimeToKnock(g.data.profile.endings) && !g.robot) return void g.flow(knockKnock);
  const old = load<SaveData>('save'); if (import.meta.env.DEV && g.q.has('state')) (await import('../lab/states.ts')).prepare(g, g.q.get('state')!);
  const aside = load<{ run: Run | null }>('aside'); if (aside) { g.data.run = aside.run; g.store(); erase('aside'); /* in this order: whoever pulls the plug in between has it twice, not never */ } g.run = null; /* an old week stays in the save file, but nobody goes on with it from here */ const L = g.world.lumi; L.costume = null; L.hang = 0; L.handSmile = 0; L.wear = 0; if (!old && !g.q.has('state')) await welcome(g);
  void getPagesReady(g);
  await new Title(g).run(open, from);
}

class Title {
  private root = h('div.tm.tm-title'); private menu = h('div.tm-menu'); private moth = h('div.tm-moth', { html: svg(92, 92, mothArt(3)) }); private cord: Cord; private nav: Nav | null = null;
  private dark = false; private busy = false; private idle = 0; private tapped = false; private takeOff: (() => void) | null = null; private left = 0; private pleas = 0; private leaving = false; private leave: () => void = () => {}; private said = 0;
  private lamps: Strand; private onSign: HTMLElement; private offSign: HTMLElement; private night = h('div.tm-night'); private plate = h('div.tm-sign', { style: `left:${SIGN.x}px;top:${SIGN.y}px;width:${SIGN.w}px;height:${Math.round((SIGN.w * LOGO.h) / LOGO.w)}px;--turn:${SIGN.turn}deg` });
  constructor(private g: Game) {
    this.lamps = hangHouseLamps(g);
    this.onSign = h('div.on', { html: sign(SIGN.w, true) }); this.offSign = h('div.dead');
    if (import.meta.env.DEV) Object.assign(window, { __title: this, __silly: SILLY }); this.plate.append(this.offSign, this.onSign); if (DEMO) this.plate.append(h('div.tm-demo', { html: svg(270, 118, paper(270, 118, { seed: 12, fill: '#fff3dc', drop: 7, line: 5 }) + `<g transform="translate(92 -16) rotate(-5)">${tape(88, 34, 5)}</g>`, 'style="overflow:visible"') }, h('b', null, lettering('DEMO', 9)))); this.cord = new Cord(g, () => void this.pull()); this.cord.knob.addEventListener('pick', () => this.perch(this.cord.knob));
    litter(g.world); this.root.append(h('div.tm-mass', { html: svg(1000, 1080, curtain()) }), this.menu, this.cord.el, this.plate, this.moth); g.ui.hud.append(this.root); this.cord.label(); g.ui.top.append(this.night);
  }
  /** `back`: the page on this curtain that you come from. Then nothing goes dark, and she does not say hello again. */
  async run(open?: Tab, back?: string): Promise<void> {
    const g = this.g, w = g.world, L = w.lumi; L.drawn = mouthBetweenRuns(g); L.pose(REST); L.dizzy = 0; L.tilt(0); /* the light in her head stays at the table */ w.showTable = 1; if (back) this.root.classList.add(`from-${back}`); else this.comeOutOfTheDark(); w.look(SEAT.x, SEAT.y, SEAT.z); w.dust(16);
    g.playMusic('title', 0.8); g.snd.ambience('room'); g.snd.muffle(0, 0.3); /* whoever comes here out of the dark at the table brings it along */ this.fill(); g.ticks.add((dt) => this.tick(dt));
    this.plate.animate([{ transform: 'translateY(-520px) rotate(5deg)' }, { transform: `rotate(${SIGN.turn - 2.4}deg)`, offset: 0.55 }, { transform: `rotate(${SIGN.turn + 1}deg)`, offset: 0.8 }, { transform: `rotate(${SIGN.turn}deg)` }], { duration: 760, easing: 'ease-out' });
    // The entries stand below each other, the small ones side by side. The cord hangs to the right of all of them, and from there it goes back to where you came from.
    let from: HTMLElement | null = null; const knob = this.cord.knob, of = (q: string): HTMLElement[] => [...this.menu.querySelectorAll<HTMLElement>(q)]; this.nav = new Nav(g, this.root, { bare: true, round: true, stay: true, back: () => this.wayOut(), escape: true, first: () => this.menu.querySelector<HTMLElement>(`[data-go="${back ?? ''}"]`) ?? this.menu.querySelector<HTMLElement>('button'), rows: () => [...of(':scope > .tm-entry').map((e) => [e]), of('.low > .tm-entry')],
      key: (k) => { this.idle = 0; if (k === 'light') { this.cord.tug(); return true; } if (this.nav?.el !== knob || (k !== 'left' && k !== 'up' && k !== 'down')) return false; this.nav.focus(from?.isConnected ? from : this.menu.querySelector<HTMLElement>('button')); return true; }, edge: (k) => { if (k !== 'right' || this.nav!.el === knob) return false; from = this.nav!.el; this.nav!.focus(knob); return true; } });
    const poke = (): void => this.poked(), off0 = (): void => removeEventListener('poke', poke); addEventListener('poke', poke); const off = g.listen({ move: () => { this.idle = 0; }, down: (p) => { this.idle = 0; const [bx, by] = onLogo(LOGO.bulb[0], LOGO.bulb[1]); if (Math.hypot(p.x - bx, p.y - by) < (LOGO.bulb[2] * SIGN.w) / LOGO.w) this.loose(); if (g.input.mode === 'touch') { L.gaze = { x: (p.x - 1350) / 900, y: (p.y - 440) / 600 }; this.left = Math.max(this.left, 0.01); } } });
    if (open) void this.over(() => album(g, open)); else if (!back) void this.greet(); await new Promise<void>((r) => { this.leave = r; }); off(); off0();
  }
  private comeOutOfTheDark(): void {
    const { dir, gfx, world } = this.g;
    world.lumi.snap();
    world.look(SEAT.x, SEAT.y, SEAT.z + 0.16, true);
    gfx.post.fade = 1;
    void dir.tween(420, (part) => {
      gfx.post.fade = 1 - part;
    });
    this.root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: 'backwards' });
  }
  private async greet(): Promise<void> {
    const g = this.g, hour = new Date().getHours(), at3 = (hour === 3 || g.q.get('clock') === '3') && !seen3; await g.wait(900); this.burnt(); await g.wait(600); if (this.dark || this.leaving || this.said || this.takeOff || !this.nav?.on) return; if (at3) { seen3 = true; g.world.lumi.jump(0.7); g.snd.hum('gasp'); return this.say(THREE, 4.5); }
    const on = !!g.data.table, l = on ? WAITING : isNewcomer(g.data.profile) ? NEW : HELLO; { const x = g.bag(on ? 'title.waiting' : 'title.hello', l); if (x) { g.snd.hum(on ? 'sly' : 'happy'); this.say(x, 3.4); } }
  }
  /** Once is an accident. The third time she says something about it. */
  private pokes = 0;
  private poked(): void { const g = this.g, L = g.world.lumi; if (this.leaving || this.busy || this.dark || !this.nav?.on) return; this.idle = 0; if (g.world.asleep) return this.settle(); if (++this.pokes % 3) { if (this.pokes % 3 === 2) this.change({ eyes: 'wide', ant: 'twitch' }); return; } const l = g.bag('title.poke', POKE); const cross: Pose = { eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'fold' }; L.pose(cross); g.snd.hum('hmm'); if (l) this.say(l, 3, cross); this.left = 4; }
  /** A finger on the bulb in the logo: it sits a little loose in its socket, and she looks up to see who that was. */
  private loose(): void {
    const g = this.g, L = g.world.lumi, T = SIGN.turn; if (this.dark || this.busy || this.leaving || !this.nav?.on) return; g.snd.sfx('bulb_squeak', { vol: 0.5 }); this.plate.animate([{ transform: `rotate(${T}deg)` }, { transform: `rotate(${T + 1.7}deg)`, offset: 0.22 }, { transform: `rotate(${T - 0.9}deg)`, offset: 0.55 }, { transform: `rotate(${T}deg)` }], { duration: 460, easing: 'ease-out' });
    if (!this.takeOff) { this.change({ eyes: 'wide', ant: 'up' }); L.gaze = { x: -0.7, y: -0.5 }; this.left = 1.5; } if (!g.data.settings.flash) return; this.burnt(); g.snd.sfx('bulb_flicker', { vol: 0.4 });
    const out = [0, 1, 1, 0, 0, 1, 0], at = [0, 0.12, 0.3, 0.34, 0.6, 0.68, 0.8]; for (const [e, on] of [[this.onSign, true], [this.offSign, false]] as const) e.animate(out.map((x, i) => ({ opacity: on ? 1 - x : x, offset: at[i], easing: 'step-end' })), 420);
  }
  private say(x: { en: string; es: string }, secs = 3, face: Pose = CHEERFUL): void {
    if (!this.nav?.on || this.leaving) return;
    this.said++;
    this.handsUp(face);
    this.g.ui.put('speech', x);
    this.g.ui.fadeAfter('speech', secs);
  }
  /** Her bubble hangs where her hands lie. So she rests her chin on them until it is gone, unless they have something else to do. */
  private handsUp(face: Pose): void {
    if (this.busy || this.takeOff || this.dark) return;
    this.g.world.lumi.pose({ ...face, hands: 'chin' });
    this.left = Math.max(this.left, 1);
  }
  /** Another face. While her bubble still hangs there, her hands stay up. */
  private change(face: Pose): void {
    const { ui, world } = this.g;
    world.lumi.pose(ui.lines.speech.on ? { ...face, hands: 'chin' } : face);
  }

  // ---------------------------------------------------------------- the menu
  private fill(): void {
    const { g, menu } = this;
    const low = h('div.low');
    const entries = titleEntries(g, this.actions);
    const big = entries.filter(({ small }) => !small).length;
    this.calm();
    menu.replaceChildren();
    menu.classList.toggle('first', big === 1);
    menu.classList.toggle('few', big < 3);
    menu.classList.toggle('many', big >= 4);
    for (const [nth, entry] of entries.entries()) {
      const button = entryButton(g, entry, nth + 1);
      button.addEventListener('click', () => { if (this.leaving) return; this.idle = 0; g.snd.sfx('ui_ok'); entry.pick(button); });
      button.addEventListener('pick', () => { this.idle = 0; this.perch(button); if (!this.dark && !this.busy && !this.takeOff) this.change(entry.look); });
      (entry.small ? low : menu).append(button);
      this.under(button);
    }
    menu.append(low);
    this.fit(low);
    this.nav?.focus(menu.querySelector<HTMLElement>('button'), true);
  }
  private readonly actions: TitleActions = {
    leaveFor: (scene) => this.leaveFor(scene),
    turnTo: (scene) => void this.turnTo(scene),
    options: () => void this.over(() => openOptions(this.g)),
    credits: () => this.roll(),
    quit: (button) => this.quit(button),
  };
  /**
   * Somebody leaves. The other pages know nothing of what was going on here: so she sits on her chair again, whatever
   * she was up to, and the music no longer comes out of the dark. False: somebody is leaving already.
   */
  private goes(): boolean {
    if (this.leaving) return false;
    const { g, nav, takeOff } = this;
    this.leaving = true;
    nav!.end();
    if (takeOff) this.settle();
    g.world.rim = 0;
    g.snd.muffle(0, 0.3);
    g.apply();
    return true;
  }
  /** The curtain stays: the other page opens as soon as nothing is missing in it. */
  private async turnTo(scene: (g: Game) => Promise<void>): Promise<void> {
    if (!this.goes()) return;
    await getPagesReady(this.g);
    this.g.flow(scene);
  }
  /** Backspace and Escape: out of the dark, to "Quit" where there is one, and from there back to where the menu begins. */
  private wayOut(): void {
    const { cord, dark, menu, nav } = this;
    if (dark) return cord.tug();
    const quit = menu.querySelector<HTMLElement>('[data-danger]');
    nav!.focus(nav!.el === quit ? menu.querySelector<HTMLElement>('button') : quit ?? menu.querySelector<HTMLElement>('button'));
  }
  /** She has something to say about it. Whoever asks twice may go. */
  private quit(button: HTMLElement): void {
    const { g } = this;
    if (g.robot || g.q.has('monkey')) return;
    if (this.pleas++ > 0) return window.shell!.quit();
    if (g.world.asleep) this.settle();
    const sad: Pose = { eyes: 'sad', ant: 'droop', wings: 'droop' };
    g.world.lumi.pose(sad);
    g.snd.hum('sad');
    const plea = g.bag('title.plea', PLEA);
    if (plea) this.say(plea, 4, sad);
    button.querySelector('.tx')!.replaceChildren(lettering(g.tr(M.quitNow), 3));
    this.fit(button.parentElement!);
    if (this.nav?.el === button) this.perch(button);
  }
  /** The line below a word stays on the brush, and the brush on the curtain. In some languages it is written a little smaller for that, and where this is not enough the lamps are left out: the words say how many. */
  private under(e: HTMLElement): void {
    const s = e.querySelector('small'); if (!s) return; const right = (): number => s.offsetLeft + s.offsetWidth, fits = (): boolean => { s.style.fontSize = ''; let f = parseInt(getComputedStyle(s).fontSize); while (right() > 650 && f > 32) s.style.fontSize = `${--f}px`; return right() <= 650; };
    if (!fits()) { s.querySelector('.count')?.remove(); fits(); } e.style.minWidth = `${Math.max(520, right() + 14)}px`;
  }
  /** The small ones share one line of the curtain, however many there are and however long the words. */
  private fit(low: HTMLElement): void { low.classList.toggle('tight', low.childElementCount > 3); low.style.removeProperty('--fs'); for (let f = 58; f > 38 && low.scrollWidth > 760; ) low.style.setProperty('--fs', `${(f -= 2)}px`); }
  /** The bill of the week, to look at again. */
  private roll(): void { if (!this.goes()) return; const g = this.g; g.ui.hush(); g.flow(async (x) => { await credits(x); x.flow((y) => title(y, undefined, 'credits')); }); }
  /** The dark logo costs as much to draw as the bright one, so it is made while nobody waits. */
  private burnt(): void { if (!this.offSign.firstChild) this.offSign.innerHTML = sign(SIGN.w, false); }
  /** Without flashes the lamp in the logo burns steadily. */
  private calm(): void { this.root.classList.toggle('calm', !this.g.data.settings.flash); }
  /** The moth sits down next to the chosen entry. With a keyboard the first one is chosen while `Nav` is still being made, and while the entries still fly in: it waits until its entry has landed. */
  private perch(e: HTMLElement): void { if (!this.nav) { queueMicrotask(() => this.perch(e)); return; } const inn = e.getAnimations().find((a) => (a as CSSAnimation).animationName === 'tmin' && a.playState === 'running'); if (inn) { inn.finished.then(() => { if (this.nav?.el === e) this.perch(e); }, () => {}); return; }
    const b = this.nav.box(e), low = e.classList.contains('small'), [x, y, k] = low ? e.closest('.tight') ? [-36, -46, 0.74] /* not on the word before it */ : [-54, -16, 0.74] : e === this.cord.knob ? [-34, -44, 0.9] : [-66, -38, 1]; this.moth.style.transform = `translate(${Math.max(16, b.x0 + x)}px, ${b.y0 + y}px) rotate(-16deg) scale(${k})`; this.moth.classList.add('on'); this.moth.classList.remove('fly'); void this.moth.offsetWidth; this.moth.classList.add('fly'); }
  /** The lamp goes out, the curtain opens, and something else begins. */
  private leaveFor(scene: (g: Game) => Promise<void>): void {
    if (!this.goes()) return; const g = this.g; g.ui.hush(); g.snd.sfx('bulb_off'); this.sign(false); this.root.classList.add('gone'); g.world.lumi.pose({ eyes: 'wide', ant: 'up' });
    void goToTheTable(g).then(() => { this.leave(); g.flow(scene); });
  }
  /** Something else lies over the title for a while. */
  private async over(f: () => Promise<void>): Promise<void> { const g = this.g; this.takeOff?.(); g.ui.hush(); const lang = g.data.settings.lang; this.nav!.on = false; this.root.classList.add('under'); await f(); this.root.classList.remove('under'); this.nav!.on = true; this.idle = 0; this.calm(); if (lang !== g.data.settings.lang || !this.menu.querySelector('.tm-entry')) { this.cord.label(); this.fill(); } }

  // ---------------------------------------------------------------- the lamp cord
  private sign(on: boolean): void { this.onSign.classList.toggle('off2', !on); this.root.classList.toggle('dark', !on); }
  private async pull(): Promise<void> {
    if (this.busy || this.leaving) return; this.busy = true; const g = this.g, w = g.world, L = w.lumi, s = g.snd, set = g.data.settings; this.idle = 0; g.tally('cord'); for (const k of ['speech', 'writing'] as const) if (this.unread(k)) g.ui.lines[k].finish(); else g.ui.hush(k); /* a sentence is not cut off by the light */ this.dark = !this.dark;
    if (this.dark) {
      s.sfx('cord'); s.sfx('bulb_off'); s.setVol('music', 0); s.setVol('amb', 0); this.night.classList.add('on'); this.lamps.power = 0; w.shake(0.25); this.sign(false); this.takeOff?.(); await g.wait(60); this.burnt(); await g.wait(640);
      L.pose({ eyes: 'calm', ant: 'calm', wings: 'open', body: 'sit', mouth: 'smile' }); L.snap(); w.rim = 11; w.look(-372, -24, 1, true); this.night.classList.remove('on'); s.muffle(0.5, 0.1); s.setVol('music', set.music * 0.7); s.setVol('amb', set.amb); this.left = 2.6;
    } else {
      s.sfx('cord'); s.sfx('bulb_on'); s.muffle(0, 0.1); w.rim = 0; g.apply(); const x = SILLY.find((q) => q.id === g.q.get('silly')) ?? g.bag('title.silly', SILLY)!; await this.surprise(x); this.lamps.power = 1; this.lamps.flareAll(); this.sign(true); if (set.flash) this.root.append(flashOf()); w.shake(0.2); this.left = 9; if (this.backs++ < 2 || Math.random() < 0.7) { const l = g.bag('title.back', BACK); if (l && x.id !== 'sleep') void g.wait(650).then(() => g.dir.until(() => !this.unread('writing'))).then(() => { if (this.dark || this.leaving || this.unread('speech')) return; g.ui.hush('writing'); /* it hangs where she is going to speak */ this.say(l, 3); }); }
    }
    this.busy = false;
  }
  /** How often the light has come back. The first times she always has something to say about it. */
  private backs = 0;
  /** Has nobody had the time to read this sentence yet? */
  private unread(k: 'speech' | 'writing'): boolean { const l = this.g.ui.lines[k]; return !this.g.ui.fast && l.on && (l.typing || l.age < 0.7 + l.text.length * 0.045); }
  /** The light is back, and she is up to something. */
  private async surprise({ id, pose, hang, look, outside, asleep, tagless }: Silly): Promise<void> {
    const { g, cord } = this;
    const { world, snd } = g;
    const { lumi } = world;
    const sleeper = asleep ? await Sleeper.load(g) : null;
    this.takeOff?.();
    lumi.pose(pose);
    lumi.hang = hang ? 1 : 0;
    world.outside = world.peek = !!outside;
    lumi.snap();
    world.look(...(look ?? [SEAT.x, SEAT.y, SEAT.z]), true);
    cord.knob.classList.toggle('tagless', !!tagless);
    if (outside) void this.knocksAtTheWindow();
    if (id === 'sleep') snd.hum('sleepy');
    sleeper?.fallAsleep();
    this.takeOff = () => {
      lumi.hang = 0;
      world.outside = world.peek = false;
      cord.knob.classList.remove('tagless');
      sleeper?.wakeUp();
      if (sleeper) snd.ambience('room');
      this.takeOff = null;
    };
  }
  private async knocksAtTheWindow(): Promise<void> {
    const { g } = this;
    await g.wait(500);
    if (!g.world.outside) return;
    g.snd.sfx('knock');
    g.world.shake(0.15);
  }
  /** Back to how she was, as if she had never moved. */
  private settle(): void { const g = this.g, w = g.world, L = w.lumi; const was = !!this.takeOff; this.takeOff?.(); L.gaze = null; w.look(SEAT.x, SEAT.y, SEAT.z, was); L.pose(REST); if (was) { L.snap(); L.snapIn(); g.snd.sfx('wing_flap', { vol: 0.5 }); w.dust(8); } }

  // ---------------------------------------------------------------- every frame
  private tick(dt: number): void {
    const g = this.g, w = g.world; this.cord.step(dt); if (this.leaving) return; const p = g.input.p; this.watch(p.x > -999 ? p : null); if (g.input.mode === 'mouse' && p.x > -999 && !this.takeOff && !this.dark) { w.cam.x.to = (SEAT.x + ((p.x - 960) / 960) * 9) * SEAT.z; w.cam.y.to = (SEAT.y + ((p.y - 540) / 540) * 6) * SEAT.z; }
    if (this.left > 0 && (this.left -= dt) <= 0) { if (!this.dark && g.ui.lines.speech.on) this.left = 0.2; else if (this.dark) { const l = Math.random() < 0.8 ? g.bag('title.dark', DARK) : null; if (l) { g.ui.put('writing', l); g.ui.fadeAfter('writing', 3.4); g.snd.sfx('scratch', { vol: 0.3 }); } w.look(-352, -34, 1.12); } else this.settle(); }
    if (this.busy || g.robot) return; this.idle += dt; if (this.idle > 25 && !this.tapped && !this.dark && !this.takeOff && this.nav!.on) { this.tapped = true; void this.knock(); }
  }
  /** The eyes on the wings look at the pointer, or at her when there is none. */
  private watch(p: { x: number; y: number } | null): void {
    const [cx, cy] = onLogo(LOGO.bulb[0], 110), dx = (p ? p.x : 1380) - cx, dy = (p ? p.y : 420) - cy, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 420); const x = Math.round((dx / l) * k * 9), y = Math.round((dy / l) * k * 5); if (x === this.seen[0] && y === this.seen[1]) return; this.seen = [x, y]; this.plate.style.setProperty('--ex', `${x}px`); this.plate.style.setProperty('--ey', `${y}px`);
  }
  private seen: [number, number] = [0, 0];
  /** Nobody touches anything: she leans over and taps on the glass between you and her. Once. */
  private async knock(): Promise<void> {
    const { g } = this;
    const { lumi: L } = g.world;
    this.busy = true;
    L.pose({ eyes: 'wide', ant: 'up', wings: 'calm', body: 'lean' });
    L.hands = 'none';
    g.world.look(SEAT.x + 26, SEAT.y - 34, 1.62);
    g.snd.hum('curious');
    await g.wait(620);
    const hand = this.root.appendChild(handOnTheGlass());
    await g.wait(300);
    for (const knock of [0, 1]) {
      await this.tap(hand, knock);
      await g.wait(240);
    }
    const line = g.bag('title.idle', IDLE);
    if (line) this.say(line, 4);
    await g.wait(1500);
    hand.classList.add('away');
    await g.wait(1800);
    hand.remove();
    g.world.look(SEAT.x, SEAT.y, SEAT.z);
    L.pose(REST);
    this.busy = false;
    if (g.ui.lines.speech.on) this.handsUp(REST);
  }
  /** Her fingertips touch the glass, and rings run over it. */
  private async tap(hand: HTMLElement, knock: number): Promise<void> {
    const { g } = this;
    hand.animate([{}, { translate: '-6px 16px', rotate: '-3deg', offset: 0.45 }, {}], 260);
    await g.wait(120);
    g.snd.sfx('tap', { vol: 1 });
    g.world.shake(0.35);
    const rings = h('div.tm-glass', null, h('i', { html: svg(360, 360, ripples(knock)) }));
    this.root.append(rings);
    setTimeout(() => rings.remove(), 1000);
  }
}
/** It comes from below, in front of everything: hand, lace and sleeve. */
const handOnTheGlass = (): HTMLElement => {
  const part = (name: string): HTMLElement => h('img', { src: `art/lumi/reach_${name}.webp`, alt: '' });
  return h('div.tm-hand', null, part('fore'), part('open'));
};
const flashOf = (): HTMLElement => { const e = h('div.tm-flash'); setTimeout(() => e.remove(), 420); return e; };

// ---------------------------------------------------------------- drawings
/** What is left on the table from last time, half under her elbow: a pair and the odd one. */
function litter(w: World): void {
  const lie = (sym: Sym, x: number, y: number, turn: number): void => { const card = w.add({ id: 900 + w.cards.size, sym, bow: false }, 'under'); card.x.snap(x); card.y.snap(y); card.r.snap(turn); card.flip.snap(1); card.z = w.cards.size; };
  lie('spool', 1262, 906, -0.34); lie('spool', 1300, 899, -0.06); lie('blackout', 1352, 908, 0.24);
}
const ripples = (s: number): string => ring(180, 180, 60, 9, CREAM, s + 1, 4.8, 0.4) + ring(180, 180, 104, 6, CREAM, s + 3, 4.2, 1.7) + ring(180, 180, 148, 3.6, CREAM, s + 5, 3.6, 3.1);

/** The cord: a tassel on a line that gives a little. When the line is slack it bows to one side, so it never folds, whatever anybody does to it. */
class Cord {
  readonly el: HTMLElement; readonly knob: HTMLElement; private path: SVGPathElement; private core: SVGPathElement; private hold: { x: number; y: number } | null = null; private armed = true; private moved = 0; private t = 0; private tugAt = 0; private rest = 0; private bow = 0; private bowV = 0; private vx = 0; private vy = 0;
  /** It comes out from behind the wing and falls down next to the curtain. */ private readonly top = { x: onLogo(...LOGO.cord)[0], y: onLogo(...LOGO.cord)[1] }; private readonly len = 318; private x = this.top.x + 26; private y = this.top.y + this.len - 2;
  constructor(private g: Game, private onPull: () => void) {
    this.el = h('div.tm-cord', { html: `<svg width="1920" height="1080" viewBox="0 0 1920 1080"><path fill="${INK}"/><path fill="#ff9dc0"/></svg>` }); [this.path, this.core] = [...this.el.querySelectorAll('path')] as [SVGPathElement, SVGPathElement];
    this.knob = h('button.tm-knob', { 'aria-label': 'lamp', html: svg(150, 210, tassel()) }, h('span.tag')); this.el.append(this.knob);
    const k = this.knob, at = (e: PointerEvent): { x: number; y: number } => g.stage.map(e.clientX, e.clientY); let id = -1, y0 = 0, x0 = 0; this.draw();
    k.addEventListener('pointerdown', (e) => { id = e.pointerId; try { k.setPointerCapture(id); } catch { /* works without */ } const q = at(e); x0 = q.x; y0 = q.y; this.moved = 0; this.hold = q; g.snd.sfx('ui_move', { vol: 0.4, rate: 0.7 }); }); k.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const q = at(e); this.moved = Math.max(this.moved, Math.hypot(q.x - x0, q.y - y0)); this.hold = q; });
    const up = (e: PointerEvent): void => { if (e.pointerId !== id) return; id = -1; this.hold = null; if (this.moved < 16) this.tug(); }; k.addEventListener('pointerup', up); k.addEventListener('pointercancel', up); k.addEventListener('click', (e) => { if (e.detail === 0) this.tug(); });
  }
  /** What she wrote on the tag, on two lines: a longer tag would lie over her wrist while she rests her chin on her hands. */
  label(): void {
    const tag = this.knob.querySelector('.tag')!, i = h('i', null, this.g.tr(M.tag)); tag.replaceChildren(i); snug(i, 84, 104); const w = 118;
    tag.innerHTML = svg(w + 60, 112, `<path d="${ink([[8, 50, 3], [30, 40, 5], [52, 46, 4]], 2)}" fill="${INK}"/><g transform="translate(34 4)">${paper(w + 22, 104, { seed: 6, fill: '#fff3dc', drop: 6, line: 4.5, bow: 0.6 })}</g>`); tag.append(i);
  }
  /** One short pull without a hand. */
  tug(): void { if (this.tugAt <= 0 && !this.hold) this.tugAt = 0.2; }
  /** Small steps of the same length, so that it behaves on slow machines too. */
  step(dt: number): void { this.rest = Math.min(0.12, this.rest + dt); while (this.rest > 0.006) { this.rest -= 0.006; this.swing(0.006); } this.draw(); }
  private swing(dt: number): void {
    this.t += dt; const T = this.top, L = this.len; let hand = this.hold && this.moved > 3 ? { x: this.hold.x, y: this.hold.y - 34 } : null;
    if (this.tugAt > 0) { const k = Math.sin(Math.min(1, (0.2 - this.tugAt) / 0.13) * 1.57); hand = { x: this.x, y: T.y + L + 92 * k }; this.tugAt -= dt; if (this.tugAt <= 0) this.onPull(); }
    const px = this.x; if (hand) {
      const dx = hand.x - T.x, dy = hand.y - T.y, l = Math.hypot(dx, dy) || 1, m = Math.min(l, L + 112), k = Math.min(1, dt * 60), nx = this.x + (T.x + (dx / l) * m - this.x) * k, ny = this.y + (T.y + (dy / l) * m - this.y) * k; this.vx = Math.max(-900, Math.min(900, (nx - this.x) / dt)); this.vy = Math.max(-900, Math.min(900, (ny - this.y) / dt)); this.x = nx; this.y = ny;
      if (this.hold && this.armed && this.moved > 16 && l > L + 66) { this.armed = false; this.onPull(); } else if (l < L + 22) this.armed = true;
    } else {
      this.armed = true; const dx = this.x - T.x, dy = this.y - T.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; let ax = Math.sin(this.t * 0.9) * 26, ay = 2300; if (l > L) { const f = (l - L) * 1500 + (this.vx * ux + this.vy * uy) * 26; ax -= ux * f; ay -= uy * f; }
      this.vx = (this.vx + ax * dt) * (1 - 0.7 * dt); this.vy = (this.vy + ay * dt) * (1 - 0.7 * dt); const back = this.vx * ux + this.vy * uy; if (back < -420) { this.vx -= ux * (back + 420); this.vy -= uy * (back + 420); } // it hops, it does not fly
      this.x += this.vx * dt; this.y += this.vy * dt;
    }
    // The middle of the line lags behind its end.
    this.bowV += (-(this.x - px) / dt * 7 - this.bow * 90 - this.bowV * 9) * dt; this.bow += this.bowV * dt;
  }
  private draw(): void {
    const T = this.top, dx = this.x - T.x, dy = this.y - T.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, slack = Math.min(150, Math.sqrt(Math.max(0, this.len * this.len - l * l)) * 0.42), b = Math.max(-60, Math.min(60, this.bow * 0.5)) + (this.bow < 0 ? -slack : slack); const Q = Array.from({ length: 9 }, (_, i) => { const t = i / 8, k = 4 * t * (1 - t) * (0.7 + 0.6 * t) * b; return [T.x + dx * t + nx * k, T.y + dy * t + ny * k, 9 + (i % 2)] as P3; });
    this.path.setAttribute('d', ink(Q, 3, 0.4, 4)); this.core.setAttribute('d', ink(Q.map(([x, y]) => [x - 0.6, y, 3.6] as P3), 5, 0.3, 4)); const [a, e] = [Q[7], Q[8]], r = Math.atan2(-(e[0] - a[0]), e[1] - a[1]); this.knob.style.transform = `translate(${(this.x - 75).toFixed(1)}px, ${(this.y - 8).toFixed(1)}px) rotate(${Math.max(-1.1, Math.min(1.1, r)).toFixed(3)}rad)`;
  }
}
/** A pink tassel with a wooden bead, 150 x 210. */
function tassel(): string {
  const hair = Array.from({ length: 9 }, (_, i) => line([[62 + i * 3.4, 74, 6], [52 + i * 6, 124, 13], [40 + i * 9, 176 + Math.sin(i * 2) * 12, 5]], INK, i + 2)).join(''), pink = Array.from({ length: 9 }, (_, i) => line([[62 + i * 3.4, 74, 3], [52 + i * 6, 122, 8], [41 + i * 8.7, 168 + Math.sin(i * 2) * 12, 3]], i % 3 ? PINK : '#ff9dc0', i + 2)).join('');
  return hair + pink + spot(75, 34, 30, INK, 2) + spot(74, 32, 22.5, '#ffc861', 3) + spot(66, 24, 7, '#fff3dc', 4) + line([[88, 46, 3], [92, 32, 7], [84, 18, 3]], '#e08a2b', 5) + line([[52, 66, 7], [75, 72, 13], [98, 65, 7]], INK, 6) + line([[56, 65, 3], [75, 69, 6], [94, 64, 3]], CREAM, 7);
}

// ================================================================ the very first start
/** One page before anything else: the language and the two switches that matter. */
async function welcome(g: Game): Promise<void> {
  const w = g.world, s = g.data.settings; w.outside = true; w.peek = true; w.setBulbs([{ kind: 'warm', on: true }], true); w.showTable = 0; w.showBulbs = 0; w.dusk = 0.5; w.look(-470, -96, 1.7, true); w.lumi.pose({ eyes: 'wide', ant: 'up', wings: 'open', body: 'sit' }); w.lumi.snap(); g.gfx.post.fade = 0; g.snd.ambience('night');
  const root = h('div.tm.tm-hello'), W = 1010, H = 850; g.ui.hud.append(root); let done: () => void = () => {}; const over = new Promise<void>((r) => { done = r; }); let nav: Nav | null = null;
  const draw = (): void => {
    root.replaceChildren(h('div.sheet0', { html: svg(W, H, paper(W, H, { seed: 21, torn: 'b', drop: 16, line: 6.5, eaten: 'br', bites: [[846, 664, 17], [742, 772, 11]] })) }, h('div.tp', { html: svg(230, 64, tape(230, 64, 7)) }), h('h1', null, lettering(g.tr(M.before), 5)),
      h(`div.langs${spoken.length > 2 ? '.many' : ''}`, null, ...spoken.map(({ id: l, name }, i) => h(`button.lang.lang-${l}${s.lang === l ? '.yes' : ''}`, { 'data-lang': l, onclick: () => { g.snd.sfx('stamp'); g.snd.sfx('pencil'); /* yes, this one: with keys that is an answer too, and it leads on */ if (s.lang === l && g.input.mode === 'keys') nav?.focus(root.querySelector<HTMLElement>('.start')); if (s.lang !== l) void speak(l).then((ok) => { if (!ok) return; s.lang = l; g.apply(); g.store(); if (!root.isConnected || g.data.taught.includes('start')) return; draw(); nav?.focus(root.querySelector<HTMLElement>(`[data-lang="${l}"]`), true); }); } }, h('span'), lettering(name, i * 2 + 2)))),
      row(flip(() => s.flash, (v) => { s.flash = v; g.apply(); if (v) { w.flicker(0.5); } }, g.tr(M.flash), g, 2), g.tr(M.flashSub)), row(flip(() => s.shake, (v) => { s.shake = v; g.apply(); if (v) { w.shake(0.7); root.firstElementChild?.animate([{ transform: 'translate(-9px,4px) rotate(-2deg)' }, { transform: 'translate(8px,-5px) rotate(-.6deg)' }, { transform: 'rotate(-1.4deg)' }], { duration: 260 }); } }, g.tr(M.shake), g, 3), g.tr(M.shakeSub)),
      h('p.phones', null, pic(phones(), 128, 122), h('span', null, ...whole(g.tr(M.phones)))), h('p.later', null, ...whole(g.tr(M.later)))), btn(g.tr(M.go), () => { g.first('start'); g.store(); g.snd.sfx('ui_ok'); done(); }, { seed: 7, fill: INK, edge: PINK, go: 'start', cls: 'start' }));
    snug(root.querySelector<HTMLElement>('.phones span:last-child')!, 92); const mine = root.querySelector<HTMLElement>('.lang.yes'); if (mine) { const many = spoken.length > 2, tall = many ? 104 : 120, wide = mine.offsetWidth + (many ? 62 : 0); /* a little longer than the word, or its last letter would lie where the brush runs dry */ mine.firstElementChild!.innerHTML = svg(wide, tall, swash(wide, tall, { seed: s.lang === 'es' ? 8 : 3, fill: PINK, edge: INK, run: many ? 0.06 : 0.25 })); }
  };
  const row = (x: HTMLElement, sub: string): HTMLElement => { x.querySelector('.lb')!.append(h('small', null, sub)); return x; };
  const eyes = (): void => { const p = g.input.p; w.lumi.gaze = p.x > -999 ? { x: (p.x - 1360) / 900, y: (p.y - 330) / 600 } : { x: -0.5, y: 0.3 }; }; g.ticks.add(eyes);
  draw(); nav = new Nav(g, root, { first: () => root.querySelector<HTMLElement>(`[data-lang="${s.lang}"]`) }); root.animate([{ transform: 'translateY(900px) rotate(6deg)' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,1.2,.4,1)' }); await over; nav.end(); g.snd.sfx('window_open'); root.animate([{ transform: 'none' }, { transform: 'translateY(1100px) rotate(-7deg)' }], { duration: 320, easing: 'ease-in', fill: 'forwards' }); await g.dir.tween(420, (k) => { g.gfx.post.fade = k; }); root.remove(); g.ticks.delete(eyes); w.outside = w.peek = false; w.showTable = w.showBulbs = 1; w.dusk = 0;
}
const phones = (): string => { const cup = (f: number): string => solid(([[2, 60], [18, 54], [27, 62], [28, 92], [20, 104], [4, 100], [-4, 80]] as P2[]).map(([x, y]) => [64 + f * (30 + x), y] as P2), PINK, area([[f > 0 ? 112 : 34, 50], [f > 0 ? 130 : 52, 60], [f > 0 ? 124 : 46, 110], [f > 0 ? 100 : 24, 110]], '#a3215f') + line([[64 + f * 38, 66, 0], [64 + f * 34, 78, 6], [64 + f * 38, 92, 0]], '#ffb3cf', 3), 8, f > 0 ? 3 : 6); return line([[26, 66, 9], [25, 36, 13], [62, 13, 15], [103, 34, 14], [103, 66, 10]], INK, 2) + line([[28, 44, 0], [46, 24, 4], [70, 17, 0]], '#b7a9d6', 3) + cup(-1) + cup(1) + line([[20, 106, 4], [18, 116, 5], [34, 118, 5], [44, 112, 1]], INK, 5); };
