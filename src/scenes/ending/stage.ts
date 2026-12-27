import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import { inOutQuad, outBack, outCubic, smooth, type Ease } from '../../engine/ease.ts';
import type { Tex } from '../../engine/gfx.ts';
import type { Game } from '../../game.ts';
import type { Bulb } from '../../game/run.ts';
import { CREAM, INK, data, doodle, group, outline, poly, sheetBack, svg, wob, type P2 } from '../../ui/scrap.ts';
import { whole } from '../../ui/loud.ts';
import { E } from '../../ui/strings_ending.ts';
import { pose, type PlayOpt } from '../play.ts';
import { bubble } from '../phone/shell.ts';
import { eyelids, type Eye } from './eye.ts';
import { idheld } from './buzz.ts';
import { led, radio } from './minute.ts';

/** Everything an ending needs besides the room and her: things that lie, drop, fly and pop up. They lie under the lines, so the words stay readable. */
export interface At { x: number; y: number; k: number; r: number; a: number }
/** One thing on the stage. x and y are its middle. */
export class Prop {
  at: At; private left = false; private moves = 0; private owner: Partial<Record<keyof At, number>> = {};
  constructor(readonly g: Game, readonly el: HTMLElement, at: Partial<At> = {}) { this.at = { x: 960, y: 540, k: 1, r: 0, a: 1, ...at }; this.set({}); }
  set(o: Partial<At>): this { Object.assign(this.at, o); const { x, y, k, r, a } = this.at; this.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${r}deg) scale(${k})`; this.el.style.opacity = String(a); return this; }
  /** The newest movement wins: a slow one that is still under way when the player clicks on would otherwise put the thing back where it was. */
  to(o: Partial<At>, ms = 320, ease: Ease = outBack, last = false): Promise<void> { if (this.left && !last) return Promise.resolve(); const f = { ...this.at }, me = ++this.moves, keys = Object.keys(o) as (keyof At)[]; for (const k of keys) this.owner[k] = me; return this.g.dir.tween(this.g.ui.fast ? Math.min(ms, 120) : ms, (t) => { if (this.left && !last) return; const n: Partial<At> = {}; for (const k of keys) if (this.owner[k] === me) n[k] = f[k] + (o[k]! - f[k]) * t; this.set(n); }, ease); }
  async out(o: Partial<At> = {}, ms = 240): Promise<void> { if (this.left) return; this.left = true; await this.to({ a: 0, ...o }, ms, inOutQuad, true); this.el.remove(); }
}
export interface Panel extends Prop { inner: HTMLElement }
/** Draws a picture of a thousand strokes once, so that it can move without being drawn again in every frame. `k` is how close the camera will come. */
export const bake = (src: string, w: number, hh: number, k = 1): Promise<HTMLCanvasElement> => new Promise((res) => { const i = new Image(), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(hh * k); c.style.width = `${w}px`; c.style.height = `${hh}px`; i.onload = () => { c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height); res(c); }; i.onerror = () => res(c); i.src = src; });

export class Stage {
  readonly box = h('div.en-stage'); /** The button that skips the scene. */ corner: HTMLElement | null = null; /** The player has had enough of this scene. */ over = false; private closed = false; private undos: (() => void)[] = []; private runs = new Set<() => void>(); private d; private seed = 1; private strips: Prop[] = []; private eye: Eye | null = null; private shutNow = 0; readonly w; readonly L;
  /** Her handwriting at the moment: letters in the air, a page of her guest book, or the words under a picture. */ hand: 'air' | 'page' | 'post' = 'air';
  constructor(readonly g: Game, readonly o: PlayOpt = {}) {
    this.w = g.world; this.L = g.world.lumi; g.ui.hud.append(this.box); this.d = g.dir; const look = (): void => { if (this.closed) return; if (g.dir !== this.d) this.close(); else requestAnimationFrame(look); }; requestAnimationFrame(look);
  }
  /** Runs at the end of the scene, and also when the player leaves it through the menu. */
  undo(f: () => void): void { this.undos.push(f); }
  close(): void { if (this.closed) return; if (this.g.dir === this.d) for (const e of [...this.runs]) e(); this.runs.clear(); this.closed = true; this.write('air'); for (const f of this.undos.reverse()) f(); this.L.gape = 0; this.L.aside.x.snap(0); this.L.aside.y.snap(0); this.L.aside.s.snap(1); this.eye?.el.remove(); this.box.remove(); }
  /** Makes something out of a drawing that can stand behind her. */
  solid(c: HTMLCanvasElement): Tex { const t = this.g.gfx.tex(c); this.undo(() => { if (this.w.stand?.tex === t) this.w.stand = null; this.g.gfx.free(t); }); return t; }
  tick(f: (dt: number) => void): () => void { this.g.ticks.add(f); const off = (): void => { this.g.ticks.delete(f); }; this.undo(off); return off; }
  /** Belongs to the scene: what still runs when the scene ends jumps to its end, so that a slow sunrise never shines into the next scene. */
  tween(ms: number, f: (k: number) => void, ease: Ease = inOutQuad): Promise<void> { let on = true; const end = (): void => { if (on) { on = false; f(ease(1)); } }; this.runs.add(end); return this.g.dir.tween(this.g.ui.fast ? Math.min(ms, 160) : ms, (k) => { if (on) f(k); }, ease).then(() => { on = false; this.runs.delete(end); }); }
  /** Until the line that is being written is written. */
  typed(): Promise<void> { return this.g.dir.until(() => !Object.values(this.g.ui.lines).some((l) => l.typing)); }

  /** Until that share of the words that are being written can be read. */
  said(share: number): Promise<void> { const e = this.g.ui.lines; return this.g.dir.until(() => { const l = Object.values(e).find((x) => x.typing); return !l || l.el.querySelectorAll('.c.in').length >= share * l.el.querySelectorAll('.c').length; }); }

  // ---------------------------------------------------------------- the room
  /** The room as it is when the picture comes up. Without `her` nobody is in it. */
  room(o: { bulbs?: readonly Bulb[] | number; dawn?: number; noon?: number; dusk?: number; candle?: number; moon?: number; open?: boolean; table?: number; wear?: number; her?: Pose; peek?: Pose } = {}): void {
    const { w, L } = this, r = this.g.run; w.clearCards(); w.ritual = 0; w.finger = null; w.holding = -1; w.hush = 0; w.dawn = o.dawn ?? 0; w.noon = o.noon ?? 0; w.dusk = o.dusk ?? 0; w.candle = o.candle ?? 0; w.moon = o.moon ?? 0; w.fly = -1; w.rain = 0; w.windowOpen = !!o.open; w.showTable = o.table ?? 1; w.showBulbs = 1; const list = r?.bulbs ?? []; w.setBulbs(typeof o.bulbs === 'number' ? list.map((b, i) => ({ ...b, on: i < (o.bulbs as number) })) : (o.bulbs ?? list), true); for (const b of w.bulbs) { b.stake = 0; b.hold = 0; b.hot = 0; }
    L.hands = 'arms'; L.gape = 0; L.hang = 0; L.handSmile = 0; L.smear = 0; L.mouthAlpha = 1; L.gaze = null; L.still = false; L.blush = 0; L.wet = 0; w.things.clear(); L.costume = null; L.drawn = null; L.tilt(0); L.wear = o.wear ?? 5 - (r?.wings ?? 5); w.outside = !o.her; w.peek = !!o.peek; L.pose({ body: o.her ? 'sit' : 'gone', eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm', ...(o.her ?? o.peek) }); if (o.peek) L.show = 1; L.snap(); w.look(0, 0, 1, true); if (w.black) w.cut();
  }
  /** She stands at the window with her back to you: open the wings, and off the sill. */
  async leap(y = 0): Promise<void> { const { g, w, L } = this; L.pose({ wings: 'open' }); g.snd.sfx('wing_open'); await g.wait(420); if (this.over) return; g.snd.sfx('wing_flap'); w.dust(20); await this.tween(360, (k) => { L.aside.y.snap(y - 240 * k * k); L.show = 1 - smooth(0.35, 0.9, k); }); L.aside.x.snap(0); L.aside.y.snap(0); await pose(g, { body: 'gone', eyes: 'closed' }); }
  /** Now she is on the other side of the glass, and one sees her eyes. */
  outside(p: Pose): void { const { w, L } = this; w.fly = -1; w.outside = w.peek = true; L.pose({ body: 'gone', ...p }); L.snap(); void this.tween(420, (k) => { L.show = k; }); }
  /** Black until something lifts it. */
  dark(): void { this.w.black = true; this.g.gfx.post.fade = 1; }
  async lift(ms = 700): Promise<void> { const p = this.g.gfx.post; if (!this.w.black && p.fade <= 0) return; this.w.black = false; const f = p.fade; await this.g.dir.tween(this.g.ui.fast ? Math.min(ms, 160) : ms, (k) => { if (!this.closed && !this.w.black) p.fade = f * (1 - k); }, inOutQuad); }
  /** Your eyelids: 0 open, 1 shut. */
  get shut(): number { return this.shutNow; }
  set shut(k: number) { if (k > 0 && !this.eye) { this.eye = eyelids(); this.box.after(this.eye.el); } this.shutNow = k; this.eye?.set(k); if (this.eye) this.eye.el.style.display = k > 0.002 ? '' : 'none'; }
  lids(to: number, ms = 900): Promise<void> { const f = this.shut; return this.tween(ms, (k) => { this.shut = f + (to - f) * k; }); }
  flash(k = 0.8, c: [number, number, number] = [1, 1, 1], ms = 500): void { const p = this.g.gfx.post, q = this.g.data.settings.flash ? k : k * 0.25; p.flash = c; p.flashK = q; void this.g.dir.tween(ms, (t) => { p.flashK = q * (1 - t); }, outCubic); }
  /** Puts another picture where the room is, for as long as the scene lasts. */
  async scenery(src: string | HTMLCanvasElement, w = 2304, hh = 1317): Promise<void> { const c = typeof src === 'string' ? await bake(src, w, hh) : src; if (this.closed) return; const t = this.w.tex, own = { night: t.night, noon: t.noon }, mine = this.g.gfx.tex(c); t.night = t.noon = mine; let on = true; this.home = () => { if (on) { on = false; Object.assign(t, own); this.g.gfx.free(mine); } }; this.undo(this.home); }
  home: () => void = () => {};
  /** Another table, for as long as the scene lasts. */
  async board(src: string, w: number, hh: number): Promise<void> { const c = await bake(src, w, hh); if (this.closed) return; const t = this.g.gfx.tex(c); this.w.board = t; this.undo(() => { if (this.w.board === t) this.w.board = null; this.g.gfx.free(t); }); }
  /** Other clothes: the two painted pieces of her in which one sees cloth. */
  clothes(c: { arms: HTMLCanvasElement; front: HTMLCanvasElement } | null): void { if (!c || this.closed) return; const r = this.L.tex, own = { arms: r.arms, front: r.front }, mine = { arms: this.g.gfx.tex(c.arms), front: this.g.gfx.tex(c.front) }; Object.assign(r, mine); let on = true; this.undress = () => { if (on) { on = false; Object.assign(r, own); this.g.gfx.free(mine.arms); this.g.gfx.free(mine.front); } }; this.undo(this.undress); }
  /** Back into the black dress. */ undress: () => void = () => {};

  // ---------------------------------------------------------------- things
  put(html: string | HTMLElement, at: Partial<At> = {}, cls = ''): Prop { const e = h(`div.en-prop${cls ? '.' + cls.split(' ').join('.') : ''}`, typeof html === 'string' ? { html } : null, typeof html === 'string' ? null : html); this.box.append(e); return new Prop(this.g, e, at); }
  /** Comes in from somewhere and lands with a small bounce. */
  drop(html: string | HTMLElement, from: Partial<At>, to: Partial<At>, ms = 380, cls = ''): Prop { const p = this.put(html, { ...to, ...from }, cls); void p.to({ x: p.at.x, y: p.at.y, k: 1, r: 0, a: 1, ...to }, ms); return p; }
  /** A picture inside a crooked ink frame, like in a comic. */
  panel(inner: string | HTMLElement, w: number, hh: number, at: Partial<At> = {}, seed = 3): Panel {
    const c: P2[] = [[8 + wob(1, seed) * 6, 10], [w - 8, 8 + wob(2, seed) * 7], [w - 10 + wob(3, seed) * 6, hh - 10], [10, hh - 8 + wob(4, seed) * 6]], box = h('div.en-in', typeof inner === 'string' ? { html: inner } : null, typeof inner === 'string' ? null : inner); box.style.clipPath = `polygon(${c.map(([x, y]) => `${x}px ${y}px`).join(',')})`;
    const p = this.put(h('div.en-panel', { style: { width: `${w}px`, height: `${hh}px` } }, h('i.en-shade', { html: svg(w + 30, hh + 30, `<path d="${poly(c.map(([x, y]) => [x + 14, y + 18]))}" fill="${INK}" opacity=".7"/>`) }), box, h('i.en-frame', { html: svg(w, hh, outline(c, 10, INK, seed, false)) })), at) as Panel; p.inner = box; return p;
  }
  /** The clock by the bed. `day`: the sun is on it. */
  clock(time: string, at: Partial<At> = {}, day = false): Prop & { time: (t: string) => void } { let now = time; const b = h('b', { html: led(time, day) }), p = this.put(h('div.en-clock', null, h('i', { html: radio() }), b), at) as Prop & { time: (t: string) => void }; p.time = (t) => { if (now === t) return; now = t; b.innerHTML = led(t, day); b.animate([{ opacity: 0.2, transform: 'translateY(6px)' }, {}], { duration: 260 }); this.g.snd.sfx('ui_move', { vol: 0.5, rate: 0.7 }); }; return p; }
  /** Her ID, the same card that she leaves on the first night. */
  id(at: Partial<At> = {}, cls = ''): Prop { return this.put(idheld(this.g), at, cls); }
  /** A photo is taken. */
  snapshot(): void { this.g.snd.sfx('t_photo'); this.flash(0.55, [1, 1, 1], 320); }

  // ---------------------------------------------------------------- paper that talks
  /** From now on she writes like this. The words themselves go through the same voice as always, so speed, skipping and automatic reading keep working. */
  write(how: 'air' | 'page' | 'post'): void { this.hand = how; const e = this.g.ui.lines.writing.el; e.classList.remove('en-page', 'en-caption', 'en-mid'); e.style.backgroundImage = ''; if (how === 'page') e.classList.add('en-page'); if (how === 'post') e.classList.add('en-caption'); }
  /** A fresh sheet for the next line. The same number gives the same sheet again. */
  leaf(seed = ++this.seed): void { if (this.hand === 'page') this.g.ui.lines.writing.el.style.backgroundImage = sheetBack(600, 344, { seed, torn: 'l', ruled: 62, drop: 11, line: 5 }); }
  /** A post from @nolights. The caption is written on it by the voice 'post'. */
  post(pic: string, time: string, at: Partial<At> = {}, big = false): Prop {
    const img = pic.startsWith('<') ? h('div.en-shot', { html: pic }) : h('div.en-shot', null, h('img', { src: pic, alt: '' })); const p = this.put(h(`div.en-post${big ? '.en-big' : ''}`, { style: { backgroundImage: sheetBack(big ? 780 : 640, big ? 940 : 760, { seed: 4 + this.seed++, line: 5, drop: 0, fill: '#0f0b1c', ink: '#dfe5c8', flecks: 0 }) } }, h('i.en-who', { html: svg(76, 76, group(doodle('moth', CREAM, 3), 0, 0, 0.76)) }), h('b', null, this.g.tr(E.nolights)), h('small', null, time), img), { x: 482, y: 1600, r: -9, ...at }); /* clear of the menu button in the corner */ this.write('post'); this.g.ui.lines.writing.el.classList.toggle('en-mid', big); this.g.snd.sfx('phone_post'); void p.to({ y: big ? 508 : 452, r: big ? -1.6 : -2.4 }, 420); return p;
  }
  /** A message in the chat that is open on the big phone, in the same bubbles as in the evenings. Older ones move up, under the head. */
  strip(text: string, time: string, mine = false): Prop {
    const w = mine ? 640 : 716, i = this.seed++, e = h(`div.en-strip${mine ? '.mine' : ''}`, { style: { width: `${w}px` } }, h('small', null, time), h('span', null, ...whole(text), h('i.en-more'))); this.strips.at(-1)?.el.classList.remove('last'); const p = this.put(e, { x: mine ? 1230 : 700, y: 760, r: mine ? 3 : -3, k: 0.6 }, 'last'), hh = e.offsetHeight; e.style.backgroundImage = `url("${data(svg(w, hh, bubble(w, hh, i, mine ? '#fff6e4' : '#ffd873', { ink: 6, tail: mine ? 1 : -1 })))}")`; this.g.snd.sfx(mine ? 'phone_send' : 'phone_buzz');
    for (const q of this.strips) { const y = q.at.y - hh - 6; void q.to({ y, a: y - q.el.offsetHeight / 2 < 262 ? 0 : 1 }, 260, outCubic); } this.strips.push(p); void p.to({ x: mine ? 966 : 900, y: 884 - hh / 2, r: wob(i, 7) * 0.8, k: 1 }, 280); return p;
  }
  clear(): void { for (const p of this.strips) void p.out({ y: p.at.y - 60 }); this.strips = []; }
}
