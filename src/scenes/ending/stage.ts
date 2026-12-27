import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import { inOutQuad, outBack, outCubic, type Ease } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';
import type { Bulb } from '../../game/run.ts';
import { CREAM, INK, doodle, group, outline, poly, sheet, sheetBack, svg, wob, type P2 } from '../../ui/scrap.ts';
import { whole } from '../../ui/loud.ts';
import { E } from '../../ui/strings_ending.ts';
import { card } from '../../ui/cutin.ts';
import type { PlayOpt } from '../play.ts';
import { clock, farMoth } from './props.ts';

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

export class Stage {
  readonly box = h('div.en-stage'); /** The button that skips the scene. */ corner: HTMLElement | null = null; /** The player has had enough of this scene. */ over = false; private closed = false; private undos: (() => void)[] = []; private runs = new Set<() => void>(); private d; private seed = 1; private strips: Prop[] = []; readonly w; readonly L;
  /** Her handwriting at the moment: letters in the air, a page of her guest book, or the words under a picture. */ hand: 'air' | 'page' | 'post' = 'air';
  constructor(readonly g: Game, readonly o: PlayOpt = {}) {
    this.w = g.world; this.L = g.world.lumi; g.ui.hud.append(this.box); this.d = g.dir; const look = (): void => { if (this.closed) return; if (g.dir !== this.d) this.close(); else requestAnimationFrame(look); }; requestAnimationFrame(look);
  }
  /** Runs at the end of the scene, and also when the player leaves it through the menu. */
  undo(f: () => void): void { this.undos.push(f); }
  close(): void { if (this.closed) return; if (this.g.dir === this.d) for (const e of [...this.runs]) e(); this.runs.clear(); this.closed = true; this.write('air'); for (const f of this.undos.reverse()) f(); this.L.aside.x.snap(0); this.L.aside.y.snap(0); this.box.remove(); }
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
    const { w, L } = this, r = this.g.run; w.clearCards(); w.ritual = 0; w.finger = null; w.holding = -1; w.hush = 0; w.clutter = 0; w.dawn = o.dawn ?? 0; w.noon = o.noon ?? 0; w.dusk = o.dusk ?? 0; w.candle = o.candle ?? 0; w.moon = o.moon ?? 0; w.fly = -1; w.rain = 0; w.windowOpen = !!o.open; w.showTable = o.table ?? 1; w.showBulbs = 1; const list = r?.bulbs ?? []; w.setBulbs(typeof o.bulbs === 'number' ? list.map((b, i) => ({ ...b, on: i < (o.bulbs as number) })) : (o.bulbs ?? list), true); for (const b of w.bulbs) { b.stake = 0; b.hold = 0; b.hot = 0; }
    L.hands = 'arms'; L.hang = 0; L.handSmile = 0; L.smear = 0; L.mouthAlpha = 1; L.gaze = null; L.still = false; L.blush = 0; L.wet = 0; L.costume = null; L.drawn = null; L.tilt(0); L.wear = o.wear ?? 5 - (r?.wings ?? 5); w.outside = !o.her; w.peek = !!o.peek; L.pose({ body: o.her ? 'sit' : 'gone', eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm', ...(o.her ?? o.peek) }); if (o.peek) L.show = 1; L.snap(); w.look(0, 0, 1, true); if (w.black) w.cut();
  }
  /** Black until something lifts it. */
  dark(): void { this.w.black = true; this.g.gfx.post.fade = 1; }
  async lift(ms = 700): Promise<void> { const p = this.g.gfx.post; if (!this.w.black && p.fade <= 0) return; this.w.black = false; const f = p.fade; await this.g.dir.tween(this.g.ui.fast ? Math.min(ms, 160) : ms, (k) => { if (!this.closed && !this.w.black) p.fade = f * (1 - k); }, inOutQuad); }
  lids(to: number, ms = 900): Promise<void> { const p = this.g.gfx.post, f = p.lids; return this.tween(ms, (k) => { p.lids = f + (to - f) * k; }); }
  flash(k = 0.8, c: [number, number, number] = [1, 1, 1], ms = 500): void { const p = this.g.gfx.post, q = this.g.data.settings.flash ? k : k * 0.25; p.flash = c; p.flashK = q; void this.g.dir.tween(ms, (t) => { p.flashK = q * (1 - t); }, outCubic); }
  /** Puts another picture where the room is, for as long as the scene lasts. */
  scenery(src: string, w = 1920, hh = 1097): Promise<void> { return new Promise((res) => { const i = new Image(); i.onload = () => { if (this.closed) return; const c = document.createElement('canvas'); c.width = w; c.height = hh; c.getContext('2d')!.drawImage(i, 0, 0, w, hh); const t = this.w.tex, own = t.night; t.night = this.g.gfx.tex(c); let on = true; this.home = () => { if (on) { on = false; t.night = own; } }; this.undo(this.home); res(); }; i.onerror = () => res(); i.src = src; }); }
  home: () => void = () => {};

  // ---------------------------------------------------------------- things
  put(html: string | HTMLElement, at: Partial<At> = {}, cls = ''): Prop { const e = h(`div.en-prop${cls ? '.' + cls.split(' ').join('.') : ''}`, typeof html === 'string' ? { html } : null, typeof html === 'string' ? null : html); this.box.append(e); return new Prop(this.g, e, at); }
  /** Comes in from somewhere and lands with a small bounce. */
  drop(html: string | HTMLElement, from: Partial<At>, to: Partial<At>, ms = 380, cls = ''): Prop { const p = this.put(html, { ...to, ...from }, cls); void p.to({ x: p.at.x, y: p.at.y, k: 1, r: 0, a: 1, ...to }, ms); return p; }
  /** A picture inside a crooked ink frame, like in a comic. */
  panel(inner: string | HTMLElement, w: number, hh: number, at: Partial<At> = {}, seed = 3): Panel {
    const c: P2[] = [[8 + wob(1, seed) * 6, 10], [w - 8, 8 + wob(2, seed) * 7], [w - 10 + wob(3, seed) * 6, hh - 10], [10, hh - 8 + wob(4, seed) * 6]], box = h('div.en-in', typeof inner === 'string' ? { html: inner } : null, typeof inner === 'string' ? null : inner); box.style.clipPath = `polygon(${c.map(([x, y]) => `${x}px ${y}px`).join(',')})`;
    const p = this.put(h('div.en-panel', { style: { width: `${w}px`, height: `${hh}px` } }, h('i.en-shade', { html: svg(w + 30, hh + 30, `<path d="${poly(c.map(([x, y]) => [x + 14, y + 18]))}" fill="${INK}" opacity=".7"/>`) }), box, h('i.en-frame', { html: svg(w, hh, outline(c, 10, INK, seed, false)) })), at) as Panel; p.inner = box; return p;
  }
  clock(time: string, at: Partial<At> = {}): Prop & { time: (t: string) => void } { const b = h('b', null, time), p = this.put(h('div.en-clock', null, h('i', { html: clock() }), b), at) as Prop & { time: (t: string) => void }; p.time = (t) => { if (b.textContent === t) return; b.textContent = t; b.animate([{ opacity: 0.2, transform: 'translateY(6px)' }, {}], { duration: 260 }); this.g.snd.sfx('ui_move', { vol: 0.5, rate: 0.7 }); }; return p; }
  /** Her ID, the same card that she leaves on the first night. */
  id(at: Partial<At> = {}): Prop { return this.put(card(this.g, h('img', { src: 'art/cut/id.webp', alt: '' })), at); }
  /** Her silhouette on the way to the moon: `path` gives place and size, k from 0 to 1. */
  async fly(ms: number, path: (k: number) => Partial<At>): Promise<void> { const a = h('i', { html: farMoth(true) }), b = h('i', { html: farMoth(false) }), p = this.put(h('div.en-far', null, a, b), { ...path(0) }); this.box.prepend(p.el); let t = 0; const off = this.tick((dt) => { t += dt; const up = Math.floor(t * 7) % 2 === 0; a.style.display = up ? '' : 'none'; b.style.display = up ? 'none' : ''; }); await this.tween(ms, (k) => { p.set(path(k)); }, (k) => k); off(); p.el.remove(); }
  /** A photo is taken. */
  snapshot(): void { this.g.snd.sfx('t_photo'); this.flash(0.55, [1, 1, 1], 320); }

  // ---------------------------------------------------------------- paper that talks
  /** From now on she writes like this. The words themselves go through the same voice as always, so speed, skipping and automatic reading keep working. */
  write(how: 'air' | 'page' | 'post'): void { this.hand = how; const e = this.g.ui.lines.writing.el; e.classList.remove('en-page', 'en-caption', 'en-mid'); e.style.backgroundImage = ''; if (how === 'page') e.classList.add('en-page'); if (how === 'post') e.classList.add('en-caption'); }
  /** A fresh sheet for the next line. The same number gives the same sheet again. */
  leaf(seed = ++this.seed): void { if (this.hand === 'page') this.g.ui.lines.writing.el.style.backgroundImage = sheetBack(600, 344, { seed, torn: 'l', ruled: 62, drop: 11, line: 5 }); }
  /** A post from @nolights. The caption is written on it by the voice 'post'. */
  post(pic: string, time: string, at: Partial<At> = {}, big = false): Prop {
    const img = pic.startsWith('<') ? h('div.en-shot', { html: pic }) : h('div.en-shot', null, h('img', { src: pic, alt: '' })); const p = this.put(h(`div.en-post${big ? '.en-big' : ''}`, { style: { backgroundImage: sheetBack(big ? 780 : 640, big ? 940 : 760, { seed: 4 + this.seed++, line: 5, drop: 0, fill: '#0f0b1c', ink: '#dfe5c8', flecks: 0 }) } }, h('i.en-who', { html: svg(76, 76, group(doodle('moth', CREAM, 3), 0, 0, 0.76)) }), h('b', null, this.g.tr(E.nolights)), h('small', null, time), img), { x: 392, y: 1600, r: -9, ...at }); this.write('post'); this.g.ui.lines.writing.el.classList.toggle('en-mid', big); this.g.snd.sfx('phone_post'); void p.to({ y: big ? 508 : 452, r: big ? -1.6 : -2.4 }, 420); return p;
  }
  /** Something on a phone that wants to be read. Older ones move up. */
  strip(text: string, time: string, o: { mine?: boolean; who?: string; pic?: string } = {}): Prop {
    const g = this.g, w = 800, i = this.seed++, e = h(`div.en-strip${o.mine ? '.mine' : ''}`, { style: { width: `${w}px` } }, o.mine ? null : h('i.en-av', null, h('img', { src: o.pic ?? 'art/av/noa.webp', alt: '' }), h('i', { html: svg(92, 92, outline([[6, 8], [86, 5], [88, 86], [7, 88]], 5, INK, i, false)) })), h('div', null, h('small', null, `${o.who ?? g.tr(o.mine ? E.you : E.noa)}  ${time}`), h('span', null, ...whole(text), h('i.en-more'))));
    this.strips.at(-1)?.el.classList.remove('last'); const p = this.put(e, { x: 1700, y: 690, r: 5, k: 0.7 }, 'last'); e.style.backgroundImage = o.mine ? sheetBack(w, e.offsetHeight, { seed: i, fill: '#fff6e4', line: 5, drop: 8, flecks: 3 }) : sheetBack(w, e.offsetHeight, { seed: i, fill: '#ffd873', line: 5, drop: 8, flecks: 4 }); g.snd.sfx(o.mine ? 'phone_send' : 'phone_buzz'); const hh = e.offsetHeight + 8;
    for (const q of this.strips) void q.to({ y: q.at.y - hh, a: q.at.y - hh < 60 ? 0 : 1 }, 260, outCubic); this.strips.push(p); void p.to({ x: o.mine ? 1010 : 880, y: 806 - hh / 2, r: wob(i, 7) * 1.6, k: 1 }, 300); return p;
  }
  clear(): void { for (const p of this.strips) void p.out({ y: p.at.y - 60 }); this.strips = []; }
}
