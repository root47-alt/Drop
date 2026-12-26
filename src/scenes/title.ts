import '../ui/menu.css';
import type { P2, P3 } from '../art/brush.ts';
import type { Pose } from '../content/types.ts';
import { h } from '../engine/dom.ts';
import { erase, load } from '../engine/store.ts';
import type { Game, SaveData } from '../game.ts';
import { lights, newRun, sleepless, type Bulb, type Run } from '../game/run.ts';
import { LOGO, logo } from '../ui/logo.ts';
import { Nav } from '../ui/nav.ts';
import { ask, btn, doodlePic, flip, lettering, mothArt, pic, round } from '../ui/parts.ts';
import { CREAM, INK, PINK, area, at, blob, clip, hatch, ink, line, paper, ring, spot, svg, swash, tape, type Doodle } from '../ui/scrawl.ts';
import { BACK, DARK, HELLO, IDLE, M, PLEA, THREE, WAITING } from '../ui/strings_menu.ts';
import { album, type Tab } from './album.ts';
import { insomniac } from './insomnia.ts';
import { openOptions } from './options.ts';
import '../engine/shell.ts';
import { wear, type PropId } from './props.ts';
import { week } from './week.ts';

/** Where she sits on the title: a little to the right, close, so that the logo touches her hair. */
const SEAT = { x: -322, y: 26, z: 1.2 };
/** The logo on the stage. */
const SIGN = { x: 26, y: 12, w: 900 };
const onLogo = (x: number, y: number): [number, number] => { const k = SIGN.w / LOGO.w, a = -0.0524, X = (x - LOGO.w * 0.6) * k, Y = (y - LOGO.h * 0.4) * k; return [SIGN.x + LOGO.w * 0.6 * k + X * Math.cos(a) - Y * Math.sin(a), SIGN.y + LOGO.h * 0.4 * k + X * Math.sin(a) + Y * Math.cos(a)]; };
interface Silly { id: string; pose: Pose; prop?: PropId; hang?: boolean; look?: [number, number, number]; outside?: boolean }
/** What she looks like when the light comes back. A bag: nothing repeats until everything was seen. */
const SILLY: readonly Silly[] = [
  { id: 'hang', pose: { eyes: 'happy', ant: 'droop', wings: 'fold', body: 'sit', mouth: 'smile' }, hang: true }, { id: 'near', pose: { eyes: 'wide', ant: 'up', wings: 'open', body: 'sit', mouth: 'pout' }, look: [-124, -92, 2.35] },
  { id: 'shade', pose: { eyes: 'calm', ant: 'flat', wings: 'calm', body: 'sit', mouth: 'flat' }, prop: 'shade', look: [-340, -62, 1.1] }, { id: 'nose', pose: { eyes: 'sly', ant: 'calm', wings: 'calm', body: 'lean', mouth: 'none' }, prop: 'nose' },
  { id: 'bulb', pose: { eyes: 'away', ant: 'twitch', wings: 'fold', body: 'sit', mouth: 'none' }, prop: 'bulb' }, { id: 'sleep', pose: { eyes: 'closed', ant: 'droop', wings: 'droop', body: 'flop', mouth: 'smile' }, prop: 'zzz' },
  { id: 'bag', pose: { eyes: 'wide', ant: 'up', wings: 'calm', body: 'sit', mouth: 'none' }, prop: 'bag' }, { id: 'low', pose: { eyes: 'sly', ant: 'up', wings: 'fold', body: 'low', mouth: 'none' } },
  { id: 'party', pose: { eyes: 'happy', ant: 'flat', wings: 'open', body: 'sit', mouth: 'grin' }, prop: 'party', look: [-340, -74, 1.08] }, { id: 'cutout', pose: { body: 'gone' }, prop: 'cutout' }, { id: 'window', pose: { eyes: 'wide', ant: 'up', wings: 'open', body: 'sit', mouth: 'smile' }, outside: true, look: [-372, -86, 1.62] },
];
/** The line for three in the morning is said once. */
let seen3 = false;
const copy = <A>(x: A): A => JSON.parse(JSON.stringify(x)) as A;
const seed = (): number => Date.now() % 2 ** 31;

/** The title: she is already at the table. The lamp cord works. `open` shows the album at once: after an ending that was watched again. */
export async function title(g: Game, open?: Tab): Promise<void> {
  const old = load<SaveData>('save'); if (import.meta.env.DEV && g.q.has('state')) (await import('../lab/states.ts')).prepare(g, g.q.get('state')!); else if (old) g.data.run = old.run;
  // What lies on the table is what was saved after the last hand. Without this line the next save on this screen would throw the week away.
  const aside = load<{ run: Run | null }>('aside'); if (aside) { g.data.run = aside.run; erase('aside'); } g.run = g.data.run; if (aside) g.store(); const L = g.world.lumi; L.costume = null; L.hang = 0; L.handSmile = 0; L.wear = g.run ? 5 - g.run.wings : 0; if (!old && !g.q.has('state')) await welcome(g);
  await new Title(g).run(open);
}

class Title {
  private root = h('div.tm.tm-title'); private menu = h('div.tm-menu'); private moth = h('div.tm-moth', { html: svg(92, 92, mothArt(3)) }); private cord: Cord; private nav: Nav | null = null;
  private dark = false; private busy = false; private idle = 0; private tapped = false; private takeOff: (() => void) | null = null; private left = 0; private pleas = 0; private leaving = false; private leave: () => void = () => {}; private said = 0;
  private bulbs: Bulb[]; private onSign: HTMLElement; private offSign: HTMLElement; private night = h('div.tm-night');
  constructor(private g: Game) {
    this.bulbs = g.run ? copy(g.run.bulbs) : Array.from({ length: 4 }, () => ({ kind: 'warm', on: true }) as Bulb); if (lightsOf(this.bulbs) < 2) this.bulbs = [{ kind: 'warm', on: true }, { kind: 'warm', on: true }];
    this.onSign = h('div.on', { html: logo({ width: SIGN.w, lit: true }) }); this.offSign = h('div.dead', { html: logo({ width: SIGN.w, lit: false }) });
    if (import.meta.env.DEV) Object.assign(window, { __title: this, __silly: SILLY }); const sign = h('div.tm-sign', { style: `left:${SIGN.x}px;top:${SIGN.y}px;width:${SIGN.w}px` }, this.offSign, this.onSign); this.cord = new Cord(g, () => void this.pull());
    this.root.append(h('div.tm-mass', { html: svg(1100, 1080, mass()) }), litter(g), this.menu, this.cord.el, sign, this.moth); g.ui.hud.append(this.root); g.ui.top.append(this.night);
  }
  async run(open?: Tab): Promise<void> {
    const g = this.g, w = g.world, L = w.lumi; w.setBulbs(this.bulbs, true); L.drawn = g.data.mouths.at(-1) ?? null; L.pose({ eyes: 'happy', mouth: 'smile', ant: 'calm', wings: 'calm', body: 'lean' }); L.snap(); w.showTable = 1; w.look(SEAT.x, SEAT.y, SEAT.z + 0.16, true); w.look(SEAT.x, SEAT.y, SEAT.z); w.dust(16);
    g.playMusic('title', 0.8); g.snd.ambience('room'); this.fill(); g.ticks.add((dt) => this.tick(dt)); g.gfx.post.fade = 1; void g.dir.tween(420, (k) => { g.gfx.post.fade = 1 - k; });
    this.root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: 'backwards' }); this.onSign.parentElement!.animate([{ transform: 'translate(-60px,-140px) rotate(-9deg) scale(1.12)' }, { transform: 'rotate(-3deg)' }], { duration: 520, easing: 'cubic-bezier(.2,1.5,.35,1)' });
    this.nav = new Nav(g, this.root, { key: (k) => { this.idle = 0; if (k === 'light') { this.cord.tug(); return true; } return round(this.nav, [...this.menu.querySelectorAll<HTMLElement>('button')], k); }, first: () => this.menu.querySelector<HTMLElement>('button') }); const off = g.listen({ move: () => { this.idle = 0; }, down: (p) => { this.idle = 0; if (g.input.mode === 'touch') { L.gaze = { x: (p.x - 1330) / 900, y: (p.y - 430) / 600 }; this.left = Math.max(this.left, 0.01); } } });
    if (open) void this.over(() => album(g, open)); else void this.greet(); await new Promise<void>((r) => { this.leave = r; }); off();
  }
  private async greet(): Promise<void> {
    const g = this.g, hour = new Date().getHours(), at3 = (hour === 3 || g.q.get('clock') === '3') && !seen3; await g.wait(1500); if (this.dark || this.leaving || this.said || !this.nav?.on) return; if (at3) { seen3 = true; g.world.lumi.jump(0.7); g.snd.hum('gasp'); return this.say(THREE, 4.5); }
    const l = g.run ? WAITING : g.data.endings.length ? HELLO : null; if (l) { const x = g.bag('title.hello', l); if (x) { g.snd.hum(g.run ? 'sly' : 'happy'); this.say(x, 3.4); } }
  }
  private say(x: { en: string; es: string }, secs = 3): void { if (!this.nav?.on || this.leaving) return; this.said++; this.g.ui.put('speech', x); this.g.ui.fadeAfter('speech', secs); }

  // ---------------------------------------------------------------- the menu
  private fill(): void {
    const g = this.g, d = g.data, r = d.run, done = d.endings.length > 0, m = this.menu; m.replaceChildren(); let n = 0; const add = (text: string, fn: () => void, o: { sub?: string; icon: Doodle; go?: string; small?: boolean; bulbs?: Run | null; look?: Pose; danger?: boolean }): HTMLElement => {
      const s = ++n, e = h(`button.tm-entry${o.small ? '.small' : text.length > 20 ? '.long' : ''}`, { onclick: () => { if (!this.leaving) { this.idle = 0; g.snd.sfx('ui_ok'); fn(); } }, ...(o.go ? { 'data-go': o.go } : {}), ...(o.danger ? { 'data-danger': '' } : {}), style: `--i:${s};--x:${[0, 26, -4, 18, 6, 22, 0][s % 7]}px;--r:${[-1.4, 0.8, -0.6, 1.1, -0.9, 0.7, -1.2][s % 7]}deg` });
      e.append(h('span.sw', { html: svg(760, 116, swash(760, 116, { seed: s + 4, fill: PINK, edge: INK, dry: 13 }), 'preserveAspectRatio="none"') }), doodlePic(o.icon, o.small ? 52 : 66, CREAM, 8, s, 'ic'), h('span.tx', null, lettering(text, s)));
      if (o.sub) e.append(h('small', null, o.sub, o.bulbs ? h('span.count', { html: count(o.bulbs) }) : null)); e.addEventListener('pick', () => { this.idle = 0; this.perch(e); if (!this.dark && !this.busy && !this.takeOff && o.look) g.world.lumi.pose(o.look); }); (o.small ? low : m).append(e); return e;
    };
    const low = h('div.low'); m.classList.toggle('many', done);
    if (r) add(g.tr(M.cont), () => this.go(r, true), { icon: 'cards', go: 'continue', bulbs: r, sub: about(g, r), look: { eyes: 'happy', ant: 'up', wings: 'open' } });
    add(g.tr(M.newWeek), () => void this.fresh(() => newRun(seed())), { icon: 'moon', go: 'new', look: { eyes: r ? 'cross' : 'happy', ant: r ? 'flat' : 'up', wings: 'calm' } });
    if (done) { add(g.tr(M.again), () => void this.fresh(() => newRun(seed(), true)), { icon: 'lips', go: 'again', look: { eyes: 'sly', ant: 'calm', wings: 'fold' } }); add(g.tr(M.insomnia), () => void this.fresh(() => sleepless(seed())), { icon: 'eye', go: 'insomnia', sub: d.best ? g.tr(M.insomniaBest, { n: d.best }) : g.tr(M.insomniaNew), look: { eyes: 'wide', ant: 'twitch', wings: 'calm' } }); }
    m.append(low); if (done) add(g.tr(M.album), () => void this.over(() => album(g)), { icon: 'heart', go: 'album', small: true, look: { eyes: 'calm', ant: 'calm', wings: 'open' } });
    add(g.tr(M.options), () => void this.over(() => openOptions(g)), { icon: 'bulb', go: 'options', small: true, look: { eyes: 'calm', ant: 'left', wings: 'calm' } });
    if (window.shell) { const q = add(g.tr(M.quit), () => { if (g.robot || g.q.has('monkey')) return; if (this.pleas++ > 0) { window.shell!.quit(); return; } g.world.lumi.pose({ eyes: 'sad', ant: 'droop', wings: 'droop' }); g.snd.hum('sad'); const p = g.bag('title.plea', PLEA); if (p) this.say(p, 4); q.querySelector('.tx')!.replaceChildren(lettering(g.tr(M.quitNow), 3)); }, { icon: 'arrow', small: true, danger: true, look: { eyes: 'wide', ant: 'droop', wings: 'fold' } }); }
    if (g.input.mode === 'keys') this.nav?.focus(m.querySelector<HTMLElement>('button'), true);
  }
  /** The moth sits down next to the chosen entry. With a keyboard the first one is chosen while `Nav` is still being made. */
  private perch(e: HTMLElement): void { if (!this.nav) { queueMicrotask(() => this.perch(e)); return; } const b = this.nav.box(e); this.moth.style.transform = `translate(${b.x0 - 66}px, ${b.y0 - 34}px) rotate(-16deg)`; this.moth.classList.add('on'); this.moth.classList.remove('fly'); void this.moth.offsetWidth; this.moth.classList.add('fly'); }
  private async fresh(make: () => Run): Promise<void> { const g = this.g, r = g.data.run; if (r && !(await ask(g, r.night ? g.tr(M.over, { n: r.night }) : g.tr(M.contFirst) + '.', g.tr(M.overYes), g.tr(M.overNo), { sub: g.tr(M.overSub) }))) return; this.go(make(), false); }
  private go(r: Run, on: boolean): void {
    if (this.leaving) return; this.leaving = true; const g = this.g, hand = on ? r.hand : 0; this.nav!.end(); g.ui.hush(); g.snd.sfx('bulb_off'); this.sign(false); this.root.classList.add('gone'); g.snd.muffle(0, 0.3); g.world.lumi.pose({ eyes: 'wide', ant: 'up' });
    void g.dir.tween(360, (k) => { g.gfx.post.fade = k; }).then(() => { g.run = r; this.leave(); g.flow((x) => (r.endless ? insomniac(x, hand) : week(x, hand))); });
  }
  /** Something else lies over the title for a while. */
  private async over(f: () => Promise<void>): Promise<void> { const g = this.g; this.takeOff?.(); g.ui.hush(); const lang = g.data.settings.lang; this.nav!.on = false; this.root.classList.add('under'); await f(); this.root.classList.remove('under'); this.nav!.on = true; this.idle = 0; if (lang !== g.data.settings.lang || !this.menu.querySelector('.tm-entry')) this.fill(); }

  // ---------------------------------------------------------------- the lamp cord
  private sign(on: boolean): void { this.onSign.classList.toggle('off2', !on); this.root.classList.toggle('dark', !on); }
  private async pull(): Promise<void> {
    if (this.busy || this.leaving) return; this.busy = true; const g = this.g, w = g.world, L = w.lumi, s = g.snd, set = g.data.settings; this.idle = 0; g.ui.hush(); g.tally('cord'); this.dark = !this.dark;
    if (this.dark) {
      s.sfx('cord'); s.sfx('bulb_off'); s.setVol('music', 0); s.setVol('amb', 0); this.night.classList.add('on'); this.bulbs.forEach((_, i) => { w.bulbs[i].on = false; w.bulbs[i].glow.to = 0; w.bulbs[i].glow.snap(0); }); w.shake(0.25); this.sign(false); this.undress(); await g.wait(700);
      L.pose({ eyes: 'calm', ant: 'calm', wings: 'open', body: 'sit', mouth: 'smile' }); L.snap(); w.rim = 11; w.look(-372, -24, 1, true); this.night.classList.remove('on'); s.muffle(0.5, 0.1); s.setVol('music', set.music * 0.7); s.setVol('amb', set.amb); this.left = 2.6;
    } else {
      s.sfx('cord'); s.sfx('bulb_on'); s.muffle(0, 0.1); w.rim = 0; g.apply(); const x = SILLY.find((q) => q.id === g.q.get('silly')) ?? g.bag('title.silly', SILLY)!; this.wearIt(x); w.setBulbs(this.bulbs, false); w.flicker(0.35); this.sign(true); if (set.flash) this.root.append(flashOf()); w.shake(0.2); this.left = 9; if (Math.random() < 0.7) { const l = g.bag('title.back', BACK); if (l && x.id !== 'cutout' && x.id !== 'sleep') void g.wait(650).then(() => { if (!this.dark && !this.leaving) this.say(l, 3); }); }
    }
    this.busy = false;
  }
  private wearIt(x: Silly): void { const g = this.g, w = g.world, L = w.lumi; this.undress(); L.pose(x.pose); L.hang = x.hang ? 1 : 0; w.outside = !!x.outside; w.peek = !!x.outside; L.snap(); w.look(...(x.look ?? [SEAT.x, SEAT.y, SEAT.z]), true); const off = x.prop ? wear(g, x.prop, this.root) : null; if (x.outside) void g.wait(500).then(() => { if (w.outside) { g.snd.sfx('knock'); w.shake(0.15); } }); if (x.id === 'sleep') g.snd.hum('sleepy'); this.takeOff = () => { off?.(); L.hang = 0; w.outside = w.peek = false; this.takeOff = null; }; }
  private undress(): void { this.takeOff?.(); }
  /** Back to how she was, as if she had never moved. */
  private settle(): void { const g = this.g, w = g.world, L = w.lumi; const was = !!this.takeOff; this.undress(); L.gaze = null; w.look(SEAT.x, SEAT.y, SEAT.z, was); L.pose({ eyes: 'happy', mouth: 'smile', ant: 'calm', wings: 'calm', body: 'lean' }); if (was) { L.snap(); L.snapIn(); g.snd.sfx('wing_flap', { vol: 0.5 }); w.dust(8); } }

  // ---------------------------------------------------------------- every frame
  private tick(dt: number): void {
    const g = this.g, w = g.world; this.cord.step(dt); if (this.leaving) return; const p = g.input.p; if (g.input.mode === 'mouse' && p.x > -999 && !this.takeOff && !this.dark) { w.cam.x.to = (SEAT.x + ((p.x - 960) / 960) * 9) * SEAT.z; w.cam.y.to = (SEAT.y + ((p.y - 540) / 540) * 6) * SEAT.z; }
    if (this.left > 0 && (this.left -= dt) <= 0) { if (this.dark) { const l = Math.random() < 0.8 ? g.bag('title.dark', DARK) : null; if (l) { g.ui.put('writing', l); g.ui.fadeAfter('writing', 3.4); g.snd.sfx('scratch', { vol: 0.3 }); } w.look(-352, -34, 1.12); } else this.settle(); }
    if (this.busy || g.robot) return; this.idle += dt; if (this.idle > 25 && !this.tapped && !this.dark && !this.takeOff && this.nav!.on) { this.tapped = true; void this.knock(); }
  }
  /** Nobody touches anything: she taps on the glass between you and her. Once. */
  private async knock(): Promise<void> {
    const g = this.g, w = g.world, L = w.lumi; this.busy = true; L.pose({ eyes: 'wide', ant: 'up', wings: 'calm', body: 'lean' }); w.look(SEAT.x + 26, SEAT.y - 34, 1.62); g.snd.hum('curious'); await g.wait(620); const f = h('div.tm-finger', { html: svg(460, 640, finger()) }), glass = h('div.tm-glass'); this.root.append(glass, f); await g.wait(260);
    for (let i = 0; i < 2; i++) { f.animate([{ transform: 'translate(0,0) rotate(-14deg)' }, { transform: 'translate(-34px,-40px) rotate(-17deg) scale(1.05)', offset: 0.45 }, { transform: 'translate(0,0) rotate(-14deg)' }], { duration: 260, easing: 'ease-in-out' }); await g.wait(120); g.snd.sfx('tap', { vol: 1 }); w.shake(0.35); glass.append(h('i', { html: svg(360, 360, ripples(i)) })); await g.wait(240); }
    const l = g.bag('title.idle', IDLE); if (l) this.say(l, 4); await g.wait(1500); f.classList.add('away'); await g.wait(1800); f.remove(); glass.remove(); w.look(SEAT.x, SEAT.y, SEAT.z); L.pose({ eyes: 'happy', ant: 'calm', wings: 'calm' }); this.busy = false;
  }
}
const lightsOf = (b: readonly Bulb[]): number => b.filter((x) => x.on).length;
function about(g: Game, r: Run): string { const k = lights(r), one = k === 1; return r.endless ? g.tr(one ? M.contEndless1 : M.contEndless, { n: r.night, k }) : r.night === 0 ? g.tr(M.contFirst) : g.tr(one ? M.contSub1 : M.contSub, { n: r.night, k }); }
/** The bulbs on the string, the way they were. */
function count(r: Run): string { return svg(8 * 28 + 6, 36, Array.from({ length: Math.max(1, r.bulbs.length) }, (_, i) => { const b = r.bulbs[i], x = 16 + i * 28; return !b ? '' : spot(x, 20, 12.5, INK, i) + spot(x, 19, 8.6, b.on ? '#ffc861' : '#3a2d61', i + 2) + (b.on ? spot(x - 2.6, 16, 2.6, '#fff', i) : ''); }).join('')); }
const flashOf = (): HTMLElement => { const e = h('div.tm-flash'); setTimeout(() => e.remove(), 420); return e; };

// ---------------------------------------------------------------- drawings
/** The dark side of the room: three pulls of a very wide brush, so that the letters have something to stand on. */
function mass(): string {
  const pull = (y: number, w: number, hh: number, r: number, sd: number, a: number): string => `<g transform="translate(-60 ${y}) rotate(${r})" opacity="${a}">${swash(w, hh, { seed: sd, fill: INK, dry: 26 })}</g>`;
  return `<defs><linearGradient id="tmM" x1="0" x2="1"><stop offset="0" stop-color="#07050b" stop-opacity=".92"/><stop offset=".5" stop-color="#0b0615" stop-opacity=".7"/><stop offset="1" stop-color="#1a1033" stop-opacity="0"/></linearGradient></defs><rect x="-20" y="-20" width="1000" height="1130" fill="url(#tmM)"/>` + pull(430, 800, 250, -2, 5, 0.5) + pull(650, 860, 270, 1, 8, 0.6) + pull(860, 760, 280, -1.5, 11, 0.66);
}
/** What is left on the table from last time. */
function litter(g: Game): HTMLElement { const u = g.world.art.urls as Record<string, string>, k = Object.keys(u).filter((x) => x !== 'blackout'), one = k[3 % k.length]; const card = (n: string, x: number, y: number, r: number): HTMLElement => h('i', { style: `left:${x}px;top:${y}px;transform:rotate(${r}deg);background-image:${u[n]}` }); return h('div.tm-litter', null, card('blackout', 1010, 930, 14), card(one, 860, 952, -17), card(one, 742, 990, 9)); }
/** Her finger on your screen: the pad pressed flat, a pointed pink nail behind it, two more fingers folded away. */
function finger(): string {
  const skin = '#ece9e9', shade = '#c4b7c9', dim = '#a897b5', b = (p: P2[]): string => blob(p, 5); const C = b([[380, 650], [372, 470], [368, 398], [392, 366], [424, 376], [446, 430], [462, 540], [468, 650]]), B = b([[300, 650], [292, 470], [282, 368], [296, 322], [334, 306], [370, 326], [392, 380], [410, 470], [420, 560], [424, 650]]);
  const T = b([[232, 650], [222, 560], [198, 462], [180, 398], [168, 352], [140, 286], [116, 226], [92, 166], [84, 122], [98, 88], [130, 72], [164, 80], [188, 112], [208, 158], [232, 214], [262, 270], [288, 330], [312, 404], [336, 500], [350, 580], [356, 650]]);
  return '<g transform="translate(40 0) scale(.86 1)">' + at(C, shade) + line([[372, 650, 6], [370, 500, 9], [366, 402, 11], [390, 364, 14], [426, 376, 15], [450, 436, 16], [466, 540, 15], [470, 650, 10]], INK, 5)
    + at(B, skin) + clip(B, area([[340, 300], [372, 390], [386, 500], [392, 660], [440, 660], [430, 360]], shade) + hatch(306, 430, 60, 110, dim, { gap: 17, width: 5, lean: 0.4, seed: 3 })) + line([[296, 650, 7], [290, 480, 9], [280, 370, 11], [296, 320, 13], [336, 303, 14], [372, 324, 15], [396, 384, 16], [414, 470, 16], [424, 560, 14], [428, 650, 10]], INK, 7) + line([[318, 372, 2], [344, 362, 7], [364, 368, 3]], INK, 8)
    + area([[90, 112], [78, 70], [66, 22], [104, 40], [146, 60], [160, 82], [128, 74], [104, 88]], PINK) + line([[88, 122, 5], [76, 72, 9], [64, 16, 7]], INK, 9) + line([[64, 16, 6], [106, 36, 9], [150, 58, 9], [170, 84, 5]], INK, 10) + line([[82, 44, 2], [92, 62, 6], [98, 80, 2]], '#ffd3e3', 11)
    + at(T, skin) + clip(T, area([[206, 100], [218, 190], [244, 268], [270, 340], [292, 430], [310, 540], [318, 660], [380, 660], [370, 400], [270, 180]], shade) + area([[92, 118], [112, 94], [148, 96], [172, 128], [168, 164], [138, 178], [108, 164]], '#ffc3d6') + area([[108, 122], [126, 108], [146, 118], [140, 138], [116, 142]], '#fff') + hatch(214, 300, 50, 56, dim, { gap: 14, width: 4.5, lean: 0.5, seed: 5 }) + hatch(262, 480, 50, 90, dim, { gap: 15, width: 5, lean: 0.4, seed: 9 }))
    + line([[230, 650, 6], [220, 556, 9], [196, 460, 8], [178, 396, 10], [167, 352, 7], [138, 286, 10], [114, 226, 8], [90, 166, 10], [82, 122, 9], [97, 86, 10], [130, 70, 12], [166, 78, 11]], INK, 1) + line([[160, 76, 6], [190, 110, 15], [211, 157, 13], [235, 213, 17], [265, 268, 13], [292, 330, 18], [316, 403, 15], [340, 499, 18], [354, 580, 15], [360, 650, 10]], INK, 2)
    + line([[152, 246, 2], [176, 238, 8], [198, 226, 3]], INK, 3) + line([[160, 262, 1], [178, 257, 5], [194, 248, 1]], INK, 4) + line([[196, 392, 2], [226, 380, 9], [256, 362, 3]], INK, 5) + line([[206, 410, 1], [230, 402, 5], [250, 390, 1]], INK, 6) + '</g>';
}
const ripples = (s: number): string => ring(180, 180, 60, 9, CREAM, s + 1, 4.8, 0.4) + ring(180, 180, 104, 6, CREAM, s + 3, 4.2, 1.7) + ring(180, 180, 148, 3.6, CREAM, s + 5, 3.6, 3.1);

/** The cord: a rope of points that swings, with a tassel you can pull. */
class Cord {
  readonly el: HTMLElement; private path: SVGPathElement; private core: SVGPathElement; readonly knob: HTMLElement; private p: { x: number; y: number; ox: number; oy: number }[] = []; private hold: { x: number; y: number } | null = null; private armed = true; private moved = 0; private t = 0; private tugAt = 0;
  /** It runs from the socket behind the last two letters and falls down next to her hair. */ private readonly top = { x: onLogo(1168, 246)[0], y: onLogo(1168, 246)[1] }; private readonly seg = 37;
  constructor(private g: Game, private onPull: () => void) {
    this.el = h('div.tm-cord', { html: `<svg width="1920" height="1080" viewBox="0 0 1920 1080"><path class="a" fill="${INK}"/><path class="b" fill="#ff9dc0"/>${drape(0, 9.5, INK)}${drape(0, 3.4, '#ff9dc0')}</svg>` }); this.path = this.el.querySelector('.a')!; this.core = this.el.querySelector('.b')!;
    this.knob = h('button.tm-knob', { 'aria-label': 'lamp', html: svg(150, 210, tassel()) }, h('span.tag', { html: svg(250, 96, `<path d="${ink([[8, 50, 3], [30, 40, 5], [52, 46, 4]], 2)}" fill="${INK}"/><g transform="translate(34 4)">${paper(212, 84, { seed: 6, fill: '#fff3dc', drop: 6, line: 4.5, bow: 0.6 })}</g>`) }, h('i', null, g.tr(M.tag)))); this.el.append(this.knob);
    for (let i = 0; i < 10; i++) this.p.push({ x: this.top.x + i * 3, y: this.top.y + i * this.seg, ox: this.top.x + i * 3 - 1.5, oy: this.top.y + i * this.seg }); const k = this.knob, e0 = this.p[9]; k.style.transform = `translate(${e0.x - 75}px, ${e0.y - 8}px)`; const at = (e: PointerEvent): { x: number; y: number } => g.stage.map(e.clientX, e.clientY); let id = -1, y0 = 0, x0 = 0;
    k.addEventListener('pointerdown', (e) => { id = e.pointerId; try { k.setPointerCapture(id); } catch { /* works without */ } const q = at(e); x0 = q.x; y0 = q.y; this.moved = 0; this.hold = q; g.snd.sfx('ui_move', { vol: 0.4, rate: 0.7 }); }); k.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const q = at(e); this.moved = Math.max(this.moved, Math.hypot(q.x - x0, q.y - y0)); this.hold = q; });
    const up = (e: PointerEvent): void => { if (e.pointerId !== id) return; id = -1; this.hold = null; if (this.moved < 16) this.tug(); }; k.addEventListener('pointerup', up); k.addEventListener('pointercancel', up); k.addEventListener('click', (e) => { if (e.detail === 0) this.tug(); });
  }
  /** One short pull without a hand. */
  tug(): void { if (this.tugAt <= 0 && !this.hold) this.tugAt = 0.2; }
  private rest = 0;
  /** Small steps of the same length, so that the rope behaves on slow machines too. */
  step(dt: number): void {
    this.rest = Math.min(0.12, this.rest + dt); while (this.rest > 0.011) { this.rest -= 0.011; this.swing(0.011); } this.draw();
  }
  private swing(dt: number): void {
    this.t += dt; const P = this.p, n = P.length, T = this.top, full = this.seg * (n - 1), e = P[n - 1]; let hand = this.hold ? { x: this.hold.x, y: this.hold.y - 60 } : null;
    if (this.tugAt > 0) { const k = Math.sin(Math.min(1, (0.2 - this.tugAt) / 0.13) * 1.57); hand = { x: e.x, y: T.y + full + 96 * k }; this.tugAt -= dt; if (this.tugAt <= 0) this.onPull(); }
    for (let i = 1; i < n; i++) { const q = P[i]; let vx = (q.x - q.ox) * 0.99, vy = (q.y - q.oy) * 0.99; const v = Math.hypot(vx, vy); if (v > 11) { vx *= 11 / v; vy *= 11 / v; } q.ox = q.x; q.oy = q.y; q.x += vx + Math.sin(this.t * 0.9 + i * 0.3) * 0.0016 * i; q.y += vy + 1700 * dt * dt; }
    if (hand) { const dx = hand.x - T.x, dy = hand.y - T.y, l = Math.hypot(dx, dy) || 1, m = Math.min(l, full + 118); e.x = T.x + (dx / l) * m; e.y = T.y + (dy / l) * m; e.ox = e.x; e.oy = e.y; if (this.hold && this.armed && this.moved > 16 && l > full + 70) { this.armed = false; this.onPull(); } else if (l < full + 22) this.armed = true; } else this.armed = true;
    for (let k = 0; k < 18; k++) for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, d = ((l - this.seg) / l) * (hand && l > this.seg ? 0.3 : 1), fixA = i === 1, fixB = i === n - 1 && !!hand, heavy = i === n - 1, wa = fixA ? 0 : fixB ? 1 : heavy ? 0.86 : 0.5, wb = fixB ? 0 : fixA ? 1 : heavy ? 0.14 : 0.5; a.x += dx * d * wa; a.y += dy * d * wa; b.x -= dx * d * wb; b.y -= dy * d * wb; }
  }
  private draw(): void {
    const P = this.p, n = P.length;
    const Q = P.map((q, i) => [q.x, q.y, 9 + (i % 2)] as P3); this.path.setAttribute('d', ink(Q, 3, 0.4, 3)); this.core.setAttribute('d', ink(Q.map(([x, y]) => [x - 0.6, y, 3.4] as P3), 5, 0.3, 3)); const a = P[n - 2], b = P[n - 1], r = Math.atan2(-(b.x - a.x), b.y - a.y); this.knob.style.transform = `translate(${b.x - 75}px, ${b.y - 8}px) rotate(${r.toFixed(3)}rad)`;
  }
}
/** The part of the cord that hangs in the logo like a garland. */
const drape = (seed: number, w: number, c: string): string => line(([[846, 214], [900, 262], [968, 258], [1010, 196], [1052, 244], [1112, 262], [1150, 214], [1168, 246]] as const).map(([x, y]) => [...onLogo(x, y), w] as P3), c, seed + 3, 0.4);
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
    root.replaceChildren(h('div.sheet0', { html: svg(W, H, paper(W, H, { seed: 21, torn: 'b', drop: 16, line: 6.5, cup: [850, 700, 92], ear: 'tr' })) }, h('div.tp', { html: svg(230, 64, tape(230, 64, 7)) }), h('h1', null, lettering(g.tr(M.before), 5)),
      h('div.langs', null, ...(['en', 'es'] as const).map((l) => h(`button.lang${s.lang === l ? '.yes' : ''}`, { 'data-lang': l, onclick: () => { if (s.lang !== l) { s.lang = l; g.apply(); draw(); nav?.focus(root.querySelector<HTMLElement>(`[data-lang="${l}"]`), true); } g.snd.sfx('stamp'); g.snd.sfx('pencil'); } }, h('span', { html: s.lang === l ? svg(400, 120, swash(400, 120, { seed: l === 'en' ? 3 : 8, fill: PINK, edge: INK, run: 0.25 })) : '' }), lettering(l === 'en' ? 'English' : 'Español', l === 'en' ? 2 : 4)))),
      row(flip(() => s.flash, (v) => { s.flash = v; g.apply(); if (v) { w.flicker(0.5); } }, g.tr(M.flash), g, 2), g.tr(M.flashSub)), row(flip(() => s.shake, (v) => { s.shake = v; g.apply(); if (v) { w.shake(0.7); root.firstElementChild?.animate([{ transform: 'translate(-9px,4px) rotate(-2deg)' }, { transform: 'translate(8px,-5px) rotate(-.6deg)' }, { transform: 'rotate(-1.4deg)' }], { duration: 260 }); } }, g.tr(M.shake), g, 3), g.tr(M.shakeSub)),
      h('p.phones', null, pic(phones(), 110, 100), h('span', null, g.tr(M.phones)))), h('p.later', null, g.tr(M.later)), btn(g.tr(M.go), () => { g.first('start'); g.store(); g.snd.sfx('ui_ok'); done(); }, { seed: 7, fill: INK, edge: PINK, go: 'start', cls: 'start' }));
  };
  const row = (x: HTMLElement, sub: string): HTMLElement => { x.querySelector('.lb')!.append(h('small', null, sub)); return x; };
  draw(); nav = new Nav(g, root, { first: () => root.querySelector<HTMLElement>(`[data-lang="${s.lang}"]`) }); root.animate([{ transform: 'translateY(900px) rotate(6deg)' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,1.2,.4,1)' }); await over; nav.end(); g.snd.sfx('window_open'); root.animate([{ transform: 'none' }, { transform: 'translateY(1100px) rotate(-7deg)' }], { duration: 320, easing: 'ease-in', fill: 'forwards' }); await g.dir.tween(420, (k) => { g.gfx.post.fade = k; }); root.remove(); w.outside = w.peek = false; w.showTable = w.showBulbs = 1; w.dusk = 0;
}
const phones = (): string => line([[14, 62, 7], [16, 30, 10], [54, 10, 11], [92, 30, 10], [96, 62, 7]], INK, 2) + `<path d="M8 56L30 54L32 92L12 92Z M80 54L102 56L98 92L78 92Z" fill="${PINK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + line([[14, 62, 2], [18, 74, 4], [16, 86, 2]], '#ffb3cf', 3);
