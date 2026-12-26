import '../ui/menu.css';
import { curve, type P2, type P3 } from '../art/brush.ts';
import type { Pose } from '../content/types.ts';
import { h } from '../engine/dom.ts';
import { erase, load } from '../engine/store.ts';
import type { Game, SaveData } from '../game.ts';
import { lights, newRun, sleepless, type Bulb, type Run } from '../game/run.ts';
import { LOGO, sign } from '../ui/logo.ts';
import { Nav } from '../ui/nav.ts';
import { ask, btn, doodlePic, flip, lettering, mothArt, pic, round } from '../ui/parts.ts';
import { CREAM, INK, PINK, area, at, blob, clip, hatch, ink, line, paper, poly, ring, solid, spot, svg, swash, tape, type Doodle } from '../ui/scrawl.ts';
import { BACK, DARK, HELLO, IDLE, M, NEW, PLEA, THREE, WAITING } from '../ui/strings_menu.ts';
import { album, type Tab } from './album.ts';
import { insomniac } from './insomnia.ts';
import { openOptions } from './options.ts';
import '../engine/shell.ts';
import { wear, type PropId } from './props.ts';
import { week } from './week.ts';

/** Where she sits on the title: to the right, just far enough away that feathers and wings are in the picture. */
const SEAT = { x: -372, y: -22, z: 1.06 };
/** How she sits there. */
const REST: Pose = { eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open', body: 'lean' };
/** The logo on the stage, and where a point of the drawing ends up there. */
const SIGN = { x: 14, y: 20, w: 1000, turn: -1.6 };
const onLogo = (x: number, y: number): [number, number] => { const k = SIGN.w / LOGO.w, a = SIGN.turn * 0.01745, X = (x - LOGO.bulb[0]) * k, Y = y * k; return [SIGN.x + LOGO.bulb[0] * k + X * Math.cos(a) - Y * Math.sin(a), SIGN.y + X * Math.sin(a) + Y * Math.cos(a)]; };
interface Silly { id: string; pose: Pose; prop?: PropId; hang?: boolean; look?: [number, number, number]; outside?: boolean }
/** What she looks like when the light comes back. A bag: nothing repeats until everything was seen. */
const SILLY: readonly Silly[] = [
  { id: 'hang', pose: { eyes: 'happy', ant: 'droop', wings: 'fold', body: 'sit', mouth: 'smile' }, hang: true }, { id: 'near', pose: { eyes: 'wide', ant: 'up', wings: 'open', body: 'sit', mouth: 'pout' }, look: [-124, -92, 2.35] },
  { id: 'shade', pose: { eyes: 'calm', ant: 'flat', wings: 'calm', body: 'sit', mouth: 'flat' }, prop: 'shade' }, { id: 'nose', pose: { eyes: 'sly', ant: 'calm', wings: 'calm', body: 'lean', mouth: 'none' }, prop: 'nose' },
  { id: 'bulb', pose: { eyes: 'away', ant: 'twitch', wings: 'fold', body: 'sit', mouth: 'none' }, prop: 'bulb' }, { id: 'sleep', pose: { eyes: 'closed', ant: 'droop', wings: 'droop', body: 'flop', mouth: 'smile' }, prop: 'zzz' },
  { id: 'bag', pose: { eyes: 'wide', ant: 'up', wings: 'calm', body: 'sit', mouth: 'none' }, prop: 'bag' }, { id: 'low', pose: { eyes: 'sly', ant: 'up', wings: 'fold', body: 'low', mouth: 'none' } },
  { id: 'party', pose: { eyes: 'happy', ant: 'flat', wings: 'open', body: 'sit', mouth: 'grin' }, prop: 'party' }, { id: 'cutout', pose: { body: 'gone' }, prop: 'cutout' }, { id: 'window', pose: { eyes: 'wide', ant: 'up', wings: 'open', body: 'sit', mouth: 'smile' }, outside: true, look: [-372, -86, 1.62] },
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
  private bulbs: Bulb[]; private onSign: HTMLElement; private offSign: HTMLElement; private night = h('div.tm-night'); private plate = h('div.tm-sign', { style: `left:${SIGN.x}px;top:${SIGN.y}px;width:${SIGN.w}px;height:${Math.round((SIGN.w * LOGO.h) / LOGO.w)}px;--turn:${SIGN.turn}deg` });
  constructor(private g: Game) {
    this.bulbs = g.run ? copy(g.run.bulbs) : Array.from({ length: 4 }, () => ({ kind: 'warm', on: true }) as Bulb); if (lightsOf(this.bulbs) < 2) this.bulbs = [{ kind: 'warm', on: true }, { kind: 'warm', on: true }];
    this.onSign = h('div.on', { html: sign(SIGN.w, true) }); this.offSign = h('div.dead', { html: sign(SIGN.w, false) });
    if (import.meta.env.DEV) Object.assign(window, { __title: this, __silly: SILLY }); this.plate.append(this.offSign, this.onSign); this.cord = new Cord(g, () => void this.pull());
    this.root.append(litter(g), h('div.tm-mass', { html: svg(1000, 1080, curtain()) }), this.menu, this.cord.el, this.plate, this.moth); g.ui.hud.append(this.root); g.ui.top.append(this.night);
  }
  async run(open?: Tab): Promise<void> {
    const g = this.g, w = g.world, L = w.lumi; w.setBulbs(this.bulbs, true); L.drawn = g.data.mouths.at(-1) ?? null; L.pose(REST); L.snap(); w.showTable = 1; w.look(SEAT.x, SEAT.y, SEAT.z + 0.16, true); w.look(SEAT.x, SEAT.y, SEAT.z); w.dust(16);
    g.playMusic('title', 0.8); g.snd.ambience('room'); this.fill(); g.ticks.add((dt) => this.tick(dt)); g.gfx.post.fade = 1; void g.dir.tween(420, (k) => { g.gfx.post.fade = 1 - k; });
    this.root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: 'backwards' }); this.plate.animate([{ transform: 'translateY(-520px) rotate(5deg)' }, { transform: `rotate(${SIGN.turn - 2.4}deg)`, offset: 0.55 }, { transform: `rotate(${SIGN.turn + 1}deg)`, offset: 0.8 }, { transform: `rotate(${SIGN.turn}deg)` }], { duration: 760, easing: 'ease-out' });
    this.nav = new Nav(g, this.root, { key: (k) => { this.idle = 0; if (k === 'light') { this.cord.tug(); return true; } return round(this.nav, [...this.menu.querySelectorAll<HTMLElement>('button')], k); }, first: () => this.menu.querySelector<HTMLElement>('button') }); const off = g.listen({ move: () => { this.idle = 0; }, down: (p) => { this.idle = 0; if (g.input.mode === 'touch') { L.gaze = { x: (p.x - 1350) / 900, y: (p.y - 440) / 600 }; this.left = Math.max(this.left, 0.01); } } });
    if (open) void this.over(() => album(g, open)); else void this.greet(); await new Promise<void>((r) => { this.leave = r; }); off();
  }
  private async greet(): Promise<void> {
    const g = this.g, hour = new Date().getHours(), at3 = (hour === 3 || g.q.get('clock') === '3') && !seen3; await g.wait(1500); if (this.dark || this.leaving || this.said || !this.nav?.on) return; if (at3) { seen3 = true; g.world.lumi.jump(0.7); g.snd.hum('gasp'); return this.say(THREE, 4.5); }
    const l = g.run ? WAITING : g.data.endings.length ? HELLO : g.data.nights.length ? null : NEW; if (l) { const x = g.bag('title.hello', l); if (x) { g.snd.hum(g.run ? 'sly' : 'happy'); this.say(x, 3.4); } }
  }
  private say(x: { en: string; es: string }, secs = 3): void { if (!this.nav?.on || this.leaving) return; this.said++; this.g.ui.put('speech', x); this.g.ui.fadeAfter('speech', secs); }

  // ---------------------------------------------------------------- the menu
  private fill(): void {
    const g = this.g, d = g.data, r = d.run, done = d.endings.length > 0, m = this.menu; m.replaceChildren(); let n = 0; const add = (text: string, fn: () => void, o: { sub?: string; icon: Doodle; go?: string; small?: boolean; bulbs?: Run | null; look?: Pose; danger?: boolean }): HTMLElement => {
      const s = ++n, e = h(`button.tm-entry${o.small ? '.small' : text.length > 20 ? '.long' : ''}${o.sub ? '.two' : ''}`, { onclick: () => { if (!this.leaving) { this.idle = 0; g.snd.sfx('ui_ok'); fn(); } }, ...(o.go ? { 'data-go': o.go } : {}), ...(o.danger ? { 'data-danger': '' } : {}), style: `--i:${s};--x:${[0, 26, -4, 18, 6, 22, 0][s % 7]}px;--r:${[-1.4, 0.8, -0.6, 1.1, -0.9, 0.7, -1.2][s % 7]}deg` });
      e.append(h('span.sw', { html: svg(760, 116, swash(760, 116, { seed: s + 4, fill: PINK, edge: INK, dry: 13 }), 'preserveAspectRatio="none"') }), doodlePic(o.icon, o.small ? 50 : 62, 'currentColor', 12, s, 'ic'), h('span.tx', null, lettering(text, s)));
      if (o.sub) e.append(h('small', null, o.sub, o.bulbs ? h('span.count', { html: count(o.bulbs) }) : null)); e.addEventListener('pick', () => { this.idle = 0; this.perch(e); if (!this.dark && !this.busy && !this.takeOff && o.look) g.world.lumi.pose(o.look); }); (o.small ? low : m).append(e); return e;
    };
    const low = h('div.low'); m.classList.toggle('many', done); m.classList.toggle('few', !done); const never = !r && !done && !d.nights.length; m.classList.toggle('first', never);
    if (r) add(g.tr(M.cont), () => this.go(r, true), { icon: 'cards', go: 'continue', bulbs: r, sub: about(g, r), look: { eyes: 'happy', ant: 'up', wings: 'open' } });
    add(g.tr(never ? M.first : M.newWeek), () => void this.fresh(() => newRun(seed())), { icon: 'moon', go: 'new', look: { eyes: r ? 'cross' : 'happy', ant: r ? 'flat' : 'up', wings: 'calm' } });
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
  private settle(): void { const g = this.g, w = g.world, L = w.lumi; const was = !!this.takeOff; this.undress(); L.gaze = null; w.look(SEAT.x, SEAT.y, SEAT.z, was); L.pose(REST); if (was) { L.snap(); L.snapIn(); g.snd.sfx('wing_flap', { vol: 0.5 }); w.dust(8); } }

  // ---------------------------------------------------------------- every frame
  private tick(dt: number): void {
    const g = this.g, w = g.world; this.cord.step(dt); if (this.leaving) return; const p = g.input.p; this.watch(p.x > -999 ? p : null); if (g.input.mode === 'mouse' && p.x > -999 && !this.takeOff && !this.dark) { w.cam.x.to = (SEAT.x + ((p.x - 960) / 960) * 9) * SEAT.z; w.cam.y.to = (SEAT.y + ((p.y - 540) / 540) * 6) * SEAT.z; }
    if (this.left > 0 && (this.left -= dt) <= 0) { if (this.dark) { const l = Math.random() < 0.8 ? g.bag('title.dark', DARK) : null; if (l) { g.ui.put('writing', l); g.ui.fadeAfter('writing', 3.4); g.snd.sfx('scratch', { vol: 0.3 }); } w.look(-352, -34, 1.12); } else this.settle(); }
    if (this.busy || g.robot) return; this.idle += dt; if (this.idle > 25 && !this.tapped && !this.dark && !this.takeOff && this.nav!.on) { this.tapped = true; void this.knock(); }
  }
  /** The eyes on the wings look at the pointer, or at her when there is none. */
  private watch(p: { x: number; y: number } | null): void {
    const [cx, cy] = onLogo(LOGO.bulb[0], 110), dx = (p ? p.x : 1380) - cx, dy = (p ? p.y : 420) - cy, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 420); const x = Math.round((dx / l) * k * 9), y = Math.round((dy / l) * k * 5); if (x === this.seen[0] && y === this.seen[1]) return; this.seen = [x, y]; this.plate.style.setProperty('--ex', `${x}px`); this.plate.style.setProperty('--ey', `${y}px`);
  }
  private seen: [number, number] = [0, 0];
  /** Nobody touches anything: she taps on the glass between you and her. Once. */
  private async knock(): Promise<void> {
    const g = this.g, w = g.world, L = w.lumi; this.busy = true; L.pose({ eyes: 'wide', ant: 'up', wings: 'calm', body: 'lean' }); w.look(SEAT.x + 26, SEAT.y - 34, 1.62); g.snd.hum('curious'); await g.wait(620); const f = h('div.tm-finger', { html: svg(460, 640, finger()) }), glass = h('div.tm-glass'); this.root.append(glass, f); await g.wait(260);
    for (let i = 0; i < 2; i++) { f.animate([{ transform: 'translate(0,0) rotate(-14deg)' }, { transform: 'translate(-34px,-40px) rotate(-17deg) scale(1.05)', offset: 0.45 }, { transform: 'translate(0,0) rotate(-14deg)' }], { duration: 260, easing: 'ease-in-out' }); await g.wait(120); g.snd.sfx('tap', { vol: 1 }); w.shake(0.35); glass.append(h('i', { html: svg(360, 360, ripples(i)) })); await g.wait(240); }
    const l = g.bag('title.idle', IDLE); if (l) this.say(l, 4); await g.wait(1500); f.classList.add('away'); await g.wait(1800); f.remove(); glass.remove(); w.look(SEAT.x, SEAT.y, SEAT.z); L.pose(REST); this.busy = false;
  }
}
const lightsOf = (b: readonly Bulb[]): number => b.filter((x) => x.on).length;
function about(g: Game, r: Run): string { const k = lights(r), one = k === 1; return r.endless ? g.tr(one ? M.contEndless1 : M.contEndless, { n: r.night, k }) : r.night === 0 ? g.tr(M.contFirst) : g.tr(one ? M.contSub1 : M.contSub, { n: r.night, k }); }
/** The bulbs on the string, the way they were. */
function count(r: Run): string { return svg(8 * 28 + 6, 36, Array.from({ length: Math.max(1, r.bulbs.length) }, (_, i) => { const b = r.bulbs[i], x = 16 + i * 28; return !b ? '' : spot(x, 20, 12.5, INK, i) + spot(x, 19, 8.6, b.on ? '#ffc861' : '#3a2d61', i + 2) + (b.on ? spot(x - 2.6, 16, 2.6, '#fff', i) : ''); }).join('')); }
const flashOf = (): HTMLElement => { const e = h('div.tm-flash'); setTimeout(() => e.remove(), 420); return e; };

// ---------------------------------------------------------------- drawings
/** A blackout curtain, drawn aside. The menu stands on it, and the cord next to it looks as if it belonged to it. */
function curtain(): string {
  const right: P2[] = [[862, -30], [846, 120], [812, 280], [796, 420], [806, 560], [838, 700], [856, 850], [848, 980], [872, 1120]], E = right.map((p) => [...p] as P2), box = (dx: number): string => poly([[-40, -30], ...curve(E.map(([x, y]) => [x + dx, y]), 8), [-40, 1120]]);
  // Folds: long strokes that fall from the rail, a few of them catch the light of the room.
  const fold = (x0: number, x1: number, w: number, c: string, sd: number, y0 = -30, y1 = 1120): string => line(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [x0 + (x1 - x0) * t + Math.sin(t * 5.4 + sd) * 13, y0 + (y1 - y0) * t, w * (0.25 + 0.9 * Math.sin(Math.PI * (0.08 + 0.84 * t)))] as P3; }), c, sd, 0.5);
  let o = at(box(0), INK) + clip(box(0), at(box(-9), '#4b1a4f') + at(box(-20), '#170c2c') + at(box(-58), '#0a0613')); for (const [x0, x1, w, c, sd, y0, y1] of [[760, 716, 30, '#170c2c', 2, -30, 1120], [700, 640, 13, '#1f1138', 4, 420, 1120], [610, 560, 34, '#140b26', 5, -30, 1120], [470, 452, 14, '#1c1034', 6, 520, 1120], [380, 330, 38, '#130a24', 7, -30, 1120], [250, 214, 12, '#1c1034', 8, 460, 1120], [150, 96, 34, '#130a24', 9, -30, 1120], [40, 10, 20, '#1a0f30', 3, 300, 1120]] as const) o += clip(box(-14), fold(x0, x1, w, c, sd, y0, y1));
  return o + line(E.map(([x, y], i) => [x, y, [2, 5, 9, 6, 3, 8, 10, 5, 2][i]] as P3), PINK, 3, 0.6) + line(E.slice(1, 5).map(([x, y], i) => [x - 34, y + 20, [0, 4, 3, 0][i]] as P3), '#7a2a6a', 5, 0.5) + line(E.slice(4, 8).map(([x, y], i) => [x - 40, y + 30, [0, 5, 4, 0][i]] as P3), '#7a2a6a', 6, 0.5);
}
/** What is left on the table from last time: a pair and the odd one. They lie flat, so they are seen from the side. */
function litter(g: Game): HTMLElement { const u = g.world.art.urls as Record<string, string>, k = Object.keys(u).filter((x) => x !== 'blackout'), one = k[3 % k.length]; const card = (n: string, x: number, y: number, r: number): HTMLElement => h('i', { style: `left:${x}px;top:${y}px;transform:perspective(900px) rotateX(58deg) rotate(${r}deg);background-image:${u[n]}` }); return h('div.tm-litter', null, card(one, 836, 834, -26), card(one, 890, 852, -10), card('blackout', 1016, 842, 19)); }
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

/** The cord: a tassel on a line that gives a little. When the line is slack it bows to one side, so it never folds, whatever anybody does to it. */
class Cord {
  readonly el: HTMLElement; readonly knob: HTMLElement; private path: SVGPathElement; private core: SVGPathElement; private hold: { x: number; y: number } | null = null; private armed = true; private moved = 0; private t = 0; private tugAt = 0; private rest = 0; private bow = 0; private bowV = 0; private vx = 0; private vy = 0;
  /** It comes out from behind the wing and falls down next to the curtain. */ private readonly top = { x: onLogo(...LOGO.cord)[0], y: onLogo(...LOGO.cord)[1] }; private readonly len = 318; private x = this.top.x + 26; private y = this.top.y + this.len - 2;
  constructor(private g: Game, private onPull: () => void) {
    this.el = h('div.tm-cord', { html: `<svg width="1920" height="1080" viewBox="0 0 1920 1080"><path fill="${INK}"/><path fill="#ff9dc0"/></svg>` }); [this.path, this.core] = [...this.el.querySelectorAll('path')] as [SVGPathElement, SVGPathElement];
    this.knob = h('button.tm-knob', { 'aria-label': 'lamp', html: svg(150, 210, tassel()) }, h('span.tag', { html: svg(250, 96, `<path d="${ink([[8, 50, 3], [30, 40, 5], [52, 46, 4]], 2)}" fill="${INK}"/><g transform="translate(34 4)">${paper(212, 84, { seed: 6, fill: '#fff3dc', drop: 6, line: 4.5, bow: 0.6 })}</g>`) }, h('i', null, g.tr(M.tag)))); this.el.append(this.knob);
    const k = this.knob, at = (e: PointerEvent): { x: number; y: number } => g.stage.map(e.clientX, e.clientY); let id = -1, y0 = 0, x0 = 0; this.draw();
    k.addEventListener('pointerdown', (e) => { id = e.pointerId; try { k.setPointerCapture(id); } catch { /* works without */ } const q = at(e); x0 = q.x; y0 = q.y; this.moved = 0; this.hold = q; g.snd.sfx('ui_move', { vol: 0.4, rate: 0.7 }); }); k.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const q = at(e); this.moved = Math.max(this.moved, Math.hypot(q.x - x0, q.y - y0)); this.hold = q; });
    const up = (e: PointerEvent): void => { if (e.pointerId !== id) return; id = -1; this.hold = null; if (this.moved < 16) this.tug(); }; k.addEventListener('pointerup', up); k.addEventListener('pointercancel', up); k.addEventListener('click', (e) => { if (e.detail === 0) this.tug(); });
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
      h('div.langs', null, ...(['en', 'es'] as const).map((l) => h(`button.lang${s.lang === l ? '.yes' : ''}`, { 'data-lang': l, onclick: () => { if (s.lang !== l) { s.lang = l; g.apply(); draw(); nav?.focus(root.querySelector<HTMLElement>(`[data-lang="${l}"]`), true); } g.snd.sfx('stamp'); g.snd.sfx('pencil'); } }, h('span', { html: s.lang === l ? svg(400, 120, swash(400, 120, { seed: l === 'en' ? 3 : 8, fill: PINK, edge: INK, run: 0.25 })) : '' }), lettering(l === 'en' ? 'English' : 'Español', l === 'en' ? 2 : 4)))),
      row(flip(() => s.flash, (v) => { s.flash = v; g.apply(); if (v) { w.flicker(0.5); } }, g.tr(M.flash), g, 2), g.tr(M.flashSub)), row(flip(() => s.shake, (v) => { s.shake = v; g.apply(); if (v) { w.shake(0.7); root.firstElementChild?.animate([{ transform: 'translate(-9px,4px) rotate(-2deg)' }, { transform: 'translate(8px,-5px) rotate(-.6deg)' }, { transform: 'rotate(-1.4deg)' }], { duration: 260 }); } }, g.tr(M.shake), g, 3), g.tr(M.shakeSub)),
      h('p.phones', null, pic(phones(), 128, 122), h('span', null, g.tr(M.phones))), h('p.later', null, g.tr(M.later))), btn(g.tr(M.go), () => { g.first('start'); g.store(); g.snd.sfx('ui_ok'); done(); }, { seed: 7, fill: INK, edge: PINK, go: 'start', cls: 'start' }));
  };
  const row = (x: HTMLElement, sub: string): HTMLElement => { x.querySelector('.lb')!.append(h('small', null, sub)); return x; };
  const eyes = (): void => { const p = g.input.p; w.lumi.gaze = p.x > -999 ? { x: (p.x - 1360) / 900, y: (p.y - 330) / 600 } : { x: -0.5, y: 0.3 }; }; g.ticks.add(eyes);
  draw(); nav = new Nav(g, root, { first: () => root.querySelector<HTMLElement>(`[data-lang="${s.lang}"]`) }); root.animate([{ transform: 'translateY(900px) rotate(6deg)' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,1.2,.4,1)' }); await over; nav.end(); g.snd.sfx('window_open'); root.animate([{ transform: 'none' }, { transform: 'translateY(1100px) rotate(-7deg)' }], { duration: 320, easing: 'ease-in', fill: 'forwards' }); await g.dir.tween(420, (k) => { g.gfx.post.fade = k; }); root.remove(); g.ticks.delete(eyes); w.outside = w.peek = false; w.showTable = w.showBulbs = 1; w.dusk = 0;
}
const phones = (): string => { const cup = (f: number): string => solid(([[2, 60], [18, 54], [27, 62], [28, 92], [20, 104], [4, 100], [-4, 80]] as P2[]).map(([x, y]) => [64 + f * (30 + x), y] as P2), PINK, area([[f > 0 ? 112 : 34, 50], [f > 0 ? 130 : 52, 60], [f > 0 ? 124 : 46, 110], [f > 0 ? 100 : 24, 110]], '#a3215f') + line([[64 + f * 38, 66, 0], [64 + f * 34, 78, 6], [64 + f * 38, 92, 0]], '#ffb3cf', 3), 8, f > 0 ? 3 : 6); return line([[26, 66, 9], [25, 36, 13], [62, 13, 15], [103, 34, 14], [103, 66, 10]], INK, 2) + line([[28, 44, 0], [46, 24, 4], [70, 17, 0]], '#b7a9d6', 3) + cup(-1) + cup(1) + line([[20, 106, 4], [18, 116, 5], [34, 118, 5], [44, 112, 1]], INK, 5); };
