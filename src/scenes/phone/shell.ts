import '../../ui/phone.css';
import { clear, h } from '../../engine/dom.ts';
import { Spring, damp } from '../../engine/ease.ts';
import { onLang, tr, type T } from '../../engine/i18n.ts';
import { vibrate } from '../../engine/input.ts';
import { weigh } from '../../engine/words.ts';
import type { Game } from '../../game.ts';
import { whole } from '../../ui/loud.ts';
import { cap } from '../../ui/parts.ts';
import { P } from '../../ui/strings_phone.ts';
import { BLUSH, INK, LIP, MINT, NIGHT, PINK, WARM, dot, drift, g as grp, hatch, heartPts, lined, ln, path, poly, rnd, sh, shade, svg, tape, tone, uri, wob } from './draw.ts';
import { PHONE, charm, crack, eyeSticker, feeler, glue, heartSticker, kiss, phoneBack, phoneFront, plaster, scratched, starSticker } from './things.ts';

/** The phone itself: case, glass, tabs, badges, the banner of the other account, the charm that swings. What is on the screen comes from the apps. */

// ---------------------------------------------------------------- helpers for everything on the desk
/** Gives an element its hand-cut shape. It has to have its size already. */
export function skin(el: HTMLElement, f: (w: number, h: number) => string): void { const w = el.offsetWidth, hh = el.offsetHeight; if (w && hh) el.style.backgroundImage = uri(w, hh, f(w, hh)); }
/** What @nolights says, without her name in front of it. */
export const bare = (t: T): string => tr(t).replace(/^@nolights\s*[:：]\s*/, '');
/** Things that are drawn again when the language changes, and once more when they are on the desk and have a size. */
export class Live { private all: (() => void)[] = []; private off = onLang(() => this.again()); again(): void { for (const f of [...this.all]) f(); } do(f: () => void): void { this.all.push(f); f(); } end(): void { this.off(); this.all = []; } }
export const box = (e: Element): DOMRect => e.getBoundingClientRect();
/** A torn strip is as long as what is written on it. The browser alone would keep the full width as soon as a text has two lines. */
export function snug(el: HTMLElement, text: HTMLElement): void { el.style.width = ''; const w = text.offsetWidth, hh = el.offsetHeight; if (!w) return; const c = getComputedStyle(el); el.style.width = `${Math.ceil(w + parseFloat(c.paddingLeft) + parseFloat(c.paddingRight)) + 8}px`; if (el.offsetHeight > hh) el.style.width = ''; }
export const drawn = (w: number, hh: number, inner: string, cls = ''): HTMLElement => h('div.ph-svg', { html: svg(w, hh, inner), class: cls, style: { width: `${w}px`, height: `${hh}px` } });
/** One stroke of a full brush with a flick of a tail: clean where it starts, split hairs where it ends. The same hand that paints her words in the room. With `ink` it is a scrap of paper instead, for people who have paper. */
export function bubble(w: number, hh: number, seed: number, fill: string, o: { edge?: string; ink?: number; tail?: 1 | -1 | 0 } = {}): string {
  const p: [number, number][] = [], n = Math.max(3, Math.round(w / 64)), m = Math.max(2, Math.round(hh / 40)), t = o.tail ?? -1, l = t < 0 ? 20 : 8, r = w - (t > 0 ? 20 : 8), q = 9, y0 = (i: number): number => q + 3.4 * wob(i, seed) - 3 * Math.sin((i / n) * 3.14), y1 = (i: number): number => hh - q - 2 + 3.4 * wob(i, seed + 2) + 2 * Math.sin((i / n) * 3.14);
  const tail: [number, number][] = t < 0 ? [[l + 5, 32], [1, 11 + 6 * rnd(1, seed)], [l + 24, 13]] : [[r - 6, 26], [w - 1, 13], [r - 26, 13]];
  if (o.ink) {
    for (let i = 0; i <= n; i++) p.push([l + 12 + ((r - l - 24) * i) / n, y0(i)]); for (let i = 1; i < m; i++) p.push([r - 1 + 3 * wob(i, seed + 1), q + ((hh - q * 2) * i) / m]); for (let i = n; i >= 0; i--) p.push([l + 12 + ((r - l - 24) * i) / n, y1(i)]); for (let i = m - 1; i > 0; i--) p.push([l + 1 + 3 * wob(i, seed + 3), q + ((hh - q * 2) * i) / m]);
    return sh(p.map(([x, y]) => [x + 5, y + 8] as [number, number]), INK, true, 'opacity=".4"') + (t ? lined(tail, fill, o.ink, seed, { smooth: false, off: 0, shade: 0 }) : '') + lined(p, fill, o.ink, seed, { off: 0, shade: Math.min(9, hh * 0.09) }) + (t ? sh(tail.map(([x, y]) => [x - t * 5, y + 3] as [number, number]), fill, false) : '');
  }
  // The right end: bristles that let go of the paper one after the other.
  const k = Math.max(5, Math.round(hh / 17)) | 1, d = Math.min(17, w * 0.06); for (let i = 0; i <= n; i++) p.push([l + 9 + ((r - l - 9 - d) * i) / n, y0(i)]); for (let i = 1; i < k; i++) p.push([r - (i % 2 ? d * 0.5 * rnd(i, seed) : d * (1.1 + 0.8 * rnd(i, seed + 4))), y0(n) + ((y1(n) - y0(n)) * i) / k]); for (let i = n; i >= 0; i--) p.push([l + 9 + ((r - l - 9 - d) * i) / n, y1(i)]); for (let i = m - 1; i > 0; i--) p.push([l + 1 + 3 * wob(i, seed + 3), q + ((hh - q * 2) * i) / m]);
  let hair = ''; for (let i = 0; i < Math.max(3, k >> 1); i++) { const y = y0(n) + 6 + rnd(i, seed + 7) * (y1(n) - y0(n) - 12), x = r - d * 1.2; hair += ln([[x - 8, y, 4], [x + d * (0.9 + 0.7 * rnd(i, seed + 8)), y + 3 * wob(i, seed), 1]], fill, seed + i, 0.6, 1); }
  return (o.edge ? path(poly(p.map(([x, y]) => [x + 5, y + 7])), o.edge) : '') + (t ? sh(tail, fill, false) : '') + path(poly(p), fill) + hair;
}
/** A strip of paper with one zigzag end. Something you can say. */
export const strip = (w: number, hh: number, seed: number, fill = '#fff6e4', ink = 5): string => {
  const p: [number, number][] = [], n = Math.max(3, Math.round(w / 90)), at = (x: number, y: number, i: number, k: number): void => { p.push([x + 2.5 * wob(i, seed + k), y + 2.6 * wob(i, seed + k + 4)]); }; for (let i = 0; i <= n; i++) at(10 + ((w - 24) * i) / n, 9, i, 1); const z = Math.max(5, Math.round(hh / 19)) | 1; for (let i = 1; i < z; i++) p.push([w - 13 + (i % 2 ? 6 : -6) + 4 * wob(i, seed), 9 + ((hh - 22) * i) / z]); for (let i = n; i >= 0; i--) at(10 + ((w - 24) * i) / n, hh - 13, i, 7);
  const d = poly(p), dark = tone(fill, 0.8), x0 = w * (0.62 + 0.24 * rnd(3, seed)), t = Math.min(26, w * 0.05), low = p.slice(-(n + 1)).map(([x, y], i) => [x, y, 5 + 5 * rnd(i, seed + 9)] as const);
  return path(d, INK, 'opacity=".5" transform="translate(6 9)"') + path(d, fill) + (w > 300 ? path(poly([[x0, 11], [x0 + t * 0.8, 11], [x0 + t * 0.3, hh * 0.5], [x0 + t * 0.9, hh - 15], [x0 + t * 0.2, hh - 15], [x0 - 2, hh * 0.5]]), dark, 'opacity=".4"') : '') + ln(low.map(([x, y, b]) => [x, y - b * 0.4, b] as const), dark, seed + 3, 0.8, 1) + ln([...p, p[0], p[1]].map(([x, y], i) => [x, y, ink * (i > n && i < p.length ? 1.12 : 0.62) * (0.78 + 0.4 * rnd(i, seed))] as const), INK, seed, 0.6, 1);
};

export type AppId = 'chat' | 'glows' | 'nolights' | 'shop';
/**
 * Takes a part of the phone away or brings it back. Never with `inert` or `visibility` on a parent: Chromium (seen in 159) can leave a child that is or was animated
 * with the old inherited value, and then a paper stays invisible or cannot be pressed for the rest of the evening. A clip is not inherited. The keys ask `ready`.
 */
export const gone = (el: HTMLElement, on: boolean): void => { el.classList.toggle('ph-gone', on); };
export const ready = (e: HTMLElement): boolean => !e.closest('.ph-gone, .ph-dead');
/** Two taps closer than this are one nervous finger. Compare `timeStamp` of the events, which is the time of the finger: a slow phone works off two calm taps in one go. */
export const NERVOUS = 260;
/** Do it once more, in the words of whatever the player holds. */
export const oncemore = (g: Game): Node[] => { const m = g.input.mode; return m === 'keys' ? [cap('ok'), document.createTextNode(tr(P.moreKeys))] : [document.createTextNode(tr(m === 'mouse' ? P.moreClick : P.more))]; };
/** Still flying in. What moves under a finger was not chosen by it, however slow the machine is. */
export const arriving = (e: Element): boolean => e.getAnimations().some((a) => a.id === 'in');
export interface App { readonly id: AppId; readonly el: HTMLElement; /** It has come to the front. */ shown?(): void; hidden?(): void; step?(dt: number): void; /** A tap: finish what is running. True when there was something to finish. */ hurry?(): boolean }
const TAB: Record<AppId, { c: string; icon: () => string }> = {
  chat: { c: '#ff8fb8', icon: () => lined([[-40, -30], [0, -38], [40, -30], [44, 4], [26, 26], [-4, 28], [-24, 46], [-24, 25], [-44, 8]], '#fff6e4', 7, 3) + grp(lined(heartPts, PINK, 9, 2), 'translate(0 -4) scale(.5)') },
  glows: { c: PINK, icon: () => grp(kiss('#fff3f7', 2), 'rotate(-14) scale(.86)') },
  nolights: { c: '#1b1433', icon: () => sh([[-24, -22], [-32, 6], [-12, 32], [18, 30], [34, 10], [10, 12], [-6, -6], [2, -32]], MINT) + dot(22, -20, 4, MINT, 1) + dot(34, -4, 2.6, MINT, 2) + dot(8, -40, 2.4, MINT, 3) },
  shop: { c: WARM, icon: () => ln([[0, -50, 5], [0, -30, 6]], INK) + lined([[-13, -32], [13, -32], [15, -14], [31, 8], [25, 34], [0, 44], [-25, 34], [-31, 8], [-15, -14]], '#fff3c4', 7, 4) + ln([[-9, -6, 3], [-6, 14, 4], [0, 4, 3], [6, 14, 4], [9, -6, 3]], '#d8701e', 2, 0.4, 1) },
};
const STAGE = { x: 134, y: 26, r: -2.6 };

export class Phone {
  readonly el = h('div.ph-phone'); readonly screen = h('div.ph-screen'); /** Lies over the frame: paper strips that are too long for the screen. */ readonly over = h('div.ph-over');
  app: AppId = 'chat'; readonly apps = new Map<AppId, App>(); private clock = h('span.clock'); private tabs = new Map<AppId, HTMLElement>(); private count = new Map<AppId, number>(); private swing = h('div.ph-charm'); private sw = new Spring(0, 0, 26, 0.07);
  readonly x = new Spring(STAGE.x, STAGE.x, 90, 0.72); readonly y = new Spring(1240, 1240, 90, 0.72); readonly r = new Spring(9, 9, 80, 0.6); readonly s = new Spring(1, 1, 90, 0.8); private buzzing = 0; private t = 0; private lastY = 1240; private full = 100;
  private next = h('div.ph-keys', null, cap('next')); private banners: { text: T; tap: () => void }[] = []; private banner: { el: HTMLElement; left: number } | null = null;

  constructor(readonly g: Game, readonly live: Live, o: { level: number; battery: number; clock: string; wear?: boolean }) {
    this.full = o.battery; this.time = o.clock; this.born = this.now; const deco = h('div.ph-deco'), marks = decorate(o.level); this.el.append(h('div.ph-keys', { style: { top: '76px' } }, cap('prev')), this.next, drawn(PHONE.w, PHONE.h, phoneBack() + marks.back, 'case'), this.screen, drawn(PHONE.w, PHONE.h, phoneFront() + crack(), 'glass'), deco, this.over, this.swing);
    this.screen.append(h('div.ph-bar', null, this.clock, this.bat, this.pct));
    live.do(() => { deco.innerHTML = svg(PHONE.w, PHONE.h, decorate(o.level).front); this.dismiss(); }); this.swing.innerHTML = `<svg viewBox="-110 -10 220 240" width="220" height="240">${charm(o.level)}</svg>`; this.place();
  }
  add(a: App): void {
    this.apps.set(a.id, a); a.el.classList.add('ph-app', a.id); gone(a.el, a.id !== this.app); this.screen.append(a.el); const T0 = TAB[a.id], i = this.apps.size - 1;
    const b = h('button.ph-tab', { onclick: () => this.open(a.id), onpick: () => { if (this.g.input.mode === 'keys' && this.app !== a.id) this.open(a.id); }, style: { top: `${132 + i * 166}px` } }, h('i.off0', { html: svg(176, 160, tabShape(T0.c, i + 2) + grp(T0.icon(), 'translate(72 80)')) }), h('span.ph-badge.off')); this.live.do(() => { b.ariaLabel = tr(P.app[a.id]); });
    this.tabs.set(a.id, b); this.el.insertBefore(b, this.el.firstChild); this.next.style.top = `${142 + this.apps.size * 166}px`; for (const e of this.el.querySelectorAll<HTMLElement>('.ph-keys')) e.hidden = this.apps.size < 2; b.classList.toggle('on', a.id === this.app); this.badge(a.id, this.count.get(a.id) ?? 0); a.hidden?.();
  }
  open(id: AppId): void {
    const a = this.apps.get(id); if (!a) return; const old = this.apps.get(this.app), was = this.app; this.app = id; if (id !== was) { this.g.snd.sfx('ui_open', { vol: 0.5 }); if (old) gone(old.el, true); old?.hidden?.(); a.el.animate([{ transform: 'translateY(60px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 190, easing: 'cubic-bezier(.2,1.4,.4,1)' }); this.r.kick(id > was ? 14 : -14); }
    gone(a.el, false); for (const [k, b] of this.tabs) b.classList.toggle('on', k === id); if (id !== 'chat') this.badge(id, 0); if (id === 'nolights') { this.banners = []; this.dismiss(); } a.shown?.();
  }
  /** To the next tab, for the pad. */
  turn(d: number): void { const l = [...this.apps.keys()]; this.open(l[(l.indexOf(this.app) + d + l.length) % l.length]); }
  tab(id: AppId): HTMLElement | undefined { return this.tabs.get(id); }
  badge(id: AppId, n: number): void {
    const b = this.tabs.get(id)?.querySelector<HTMLElement>('.ph-badge'), old = this.count.get(id) ?? 0; this.count.set(id, n); if (!b || (old === n && !b.classList.contains('off'))) return; const up = n > old; b.classList.toggle('off', !n); b.textContent = String(n); if (n) { b.style.backgroundImage = uri(72, 72, blotch(36, 34, 5)); if (up) b.animate([{ transform: 'scale(1.9) rotate(20deg)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,1.8,.4,1)' }); }
  }
  /**
   * A finger beside the screen, on the case or on what hangs from it. Nothing depends on it, but it gives way, swings and makes a sound: some people have to touch everything.
   * The point is one of the stage and is turned back into the phone's own millimetres, as it lies crooked.
   */
  poke(p: { x: number; y: number }): void {
    if (this.asleep) return; const a = (-this.r.x * Math.PI) / 180, dx = (p.x - this.x.x - 450) / this.s.x, dy = (p.y - this.y.x - 600) / this.s.x, x = 450 + dx * Math.cos(a) - dy * Math.sin(a), y = 600 + dx * Math.sin(a) + dy * Math.cos(a);
    if (x > 822 && x < 950 && y > 30 && y < 250) { this.sw.kick(x > 886 ? 6 : -6); this.g.snd.sfx('bulb_squeak', { vol: 0.35, rate: 1.4 }); }
    else if (x > 0 && x < PHONE.w && y > 0) { const k = x > PHONE.w / 2 ? 1 : -1; this.r.kick(20 * k); this.sw.kick(-2.4 * k); this.g.snd.sfx('tap', { vol: 0.4, rate: 0.75 }); }
  }
  /** A message has come in. */
  buzz(k = 1): void { this.buzzing = 0.32; this.sw.kick(2.4 * k); this.g.snd.sfx('phone_buzz', { vol: 0.5 * k }); if (this.g.data.settings.shake) vibrate(Math.round(26 * k)); }
  /** The other account says something. It slides out of the frame and leaves by itself. Not while you are reading that account: there the line appears on the page. */
  notify(text: T, tap: () => void): void { if (this.app !== 'nolights') this.banners.push({ text, tap }); }
  /** You are reading something else now. It is written down in her feed anyway. */
  brief(): void { if (this.banner) this.banner.left = Math.min(this.banner.left, 1); }
  private slide(): void {
    const b = this.banners.shift(); if (!b) return; const born = performance.now(), e = h('button.ph-banner', { onclick: (ev: MouseEvent) => { if (ev.timeStamp - born < 450 || arriving(e)) return; b.tap(); this.dismiss(); } }, h('i', { html: svg(100, 100, grp(TAB.nolights.icon(), 'translate(50 50) scale(.95)')) }), h('b', null, '@nolights'), h('span', null, ...whole(bare(b.text)))); this.el.append(e); skin(e, (w, hh) => bubble(w, hh, 4, '#0d0a18', { tail: 0, edge: '#5a4b8c' })); e.animate([{ transform: 'translateY(-240px) rotate(-3deg)' }, { transform: 'translateY(12px) rotate(1deg)', offset: 0.7 }, { transform: 'none' }], { id: 'in', duration: 420, easing: 'ease-out' }); this.g.snd.sfx('phone_post'); this.sw.kick(1.6); this.banner = { el: e, left: 4.2 + weigh(tr(b.text)) * 0.045 };
  }
  private dismiss(): void { const b = this.banner; if (!b) return; this.banner = null; this.el.classList.remove('note'); b.el.inert = true; const a = b.el.animate([{ transform: 'none' }, { transform: 'translateY(-260px) rotate(-2deg)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => b.el.remove(); }
  /** The messages make room for it, as far as it is tall. */
  private push(): void { const b = this.banner; if (b) { this.el.style.setProperty('--push', `${b.el.offsetHeight - 140}px`); this.el.classList.add('note'); } }
  /** In front of you. */
  enter(): void { this.x.to = STAGE.x; this.y.to = STAGE.y; this.r.to = STAGE.r; this.s.to = 1; }
  /** Taps go through it to the story. */
  private dead(on: boolean): void { this.el.classList.toggle('ph-dead', on); }
  /** Down and out of sight. */
  leave(): void { this.y.to = 1320; this.r.to = 12; this.dismiss(); this.asleep = true; this.dead(true); } /** Out of sight nobody writes. */ private asleep = false;
  /** Lies in the middle, lit, while the two of you write. The clock on it runs. With `open` you can still answer. */
  aside(open = false): void { this.asleep = false; this.still = open; this.dead(!open); for (const b of this.tabs.values()) b.inert = true; for (const e of this.el.querySelectorAll('.ph-keys')) e.remove(); this.open('chat'); this.near(open ? 0.8 : 0.66); this.r.to = 3; this.dismiss(); this.banners = []; this.el.classList.add('aside'); }
  /** Smaller, so that the story has room below it, or right in front of you when there is something to read on it. */
  near(k: number): void { this.x.to = 492; this.y.to = k < 0.7 ? -74 : k > 0.8 ? -20 : -40; this.s.to = k; this.r.to = k > 0.8 ? 1.4 : 3; }
  // ------------------------------------------------------------ what time it is
  /** Minutes since midnight, and where the clock is running to. The battery only gives in when you stay up: until then it says what it said when you picked the phone up, and @nolights can read it from the tree. */
  private now = 0; private goal = 0; private born = 0; private since = Infinity; private bat = h('span.bat'); private pct = h('span.pct'); private left = -1;
  set time(t: string) { const [a, b] = t.split(':').map(Number), m = a * 60 + b; this.now = this.goal = m < this.born ? m + 1440 : m; this.face(); }
  /** A message takes a few minutes. */
  pass(mins: number): void { if (!this.still) this.goal += mins; } /** At 3:04 nothing moves any more. */ private still = false;
  /** So long after the phone came up. If you have been writing for longer than that already, the clock just stands. */
  run(mins: number): void { this.since = this.now; this.goal = Math.max(this.goal, this.born + mins); }
  private tock(dt: number): void { if (this.now >= this.goal) return; this.now = Math.min(this.goal, this.now + dt * Math.max(9, (this.goal - this.now) * 0.95)); this.face(); }
  private face(): void {
    const m = Math.floor(this.now) % 1440, s = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; if (s !== this.clock.textContent) this.clock.textContent = s;
    // One per cent for nine minutes, and she keeps the last one alive.
    const n = Math.max(1, this.full - Math.max(0, Math.floor((this.now - this.since) / 9))); if (n !== this.left) { this.left = n; this.pct.textContent = String(n); this.bat.innerHTML = svg(120, 40, battery(n)); }
  }
  snap(): void { for (const s of [this.x, this.y, this.r, this.s]) s.snap(s.to); this.place(); }
  step(dt: number): void {
    this.t += dt; this.tock(dt); for (const s of [this.x, this.y, this.r, this.s]) s.step(dt); this.buzzing = Math.max(0, this.buzzing - dt); this.sw.kick(((this.y.x - this.lastY) * 0.02 + this.r.v * 0.003) * Math.min(1, dt * 60)); this.lastY = this.y.x; this.sw.step(dt); this.place(); if (!this.asleep) for (const a of this.apps.values()) a.step?.(dt);
    if (this.banner) { if ((this.banner.left -= dt * (this.g.ui.fast ? 20 : 1)) <= 0) this.dismiss(); } else if (this.banners.length && this.y.x < 400) { this.slide(); this.push(); }
  }
  private place(): void { const q = this.g.data.settings.shake && this.buzzing > 0 ? Math.sin(this.t * 95) * 5 * (this.buzzing / 0.32) : 0; this.el.style.transform = `translate(${(this.x.x + q).toFixed(2)}px, ${this.y.x.toFixed(2)}px) rotate(${(this.r.x + q * 0.05).toFixed(3)}deg) scale(${this.s.x.toFixed(4)})`; this.swing.style.transform = `rotate(${(-this.r.x + this.sw.x * 14 + 1.4 * Math.sin(this.t * 1.3)).toFixed(2)}deg)`; }
}

// ---------------------------------------------------------------- small drawings
export const blotch = (c: number, r: number, seed = 1, fill = LIP): string => { const p = (k: number): [number, number][] => Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.283, q = r * (1 + 0.06 * wob(i, seed) + (rnd(i, seed + 2) > 0.88 ? 0.1 : 0)) + k; return [c + Math.cos(a) * q, c + Math.sin(a) * q]; }); return sh(p(0), INK) + sh(p(-6), fill) + shade(p(-6), r * 0.32, tone(fill), seed); };
/** An index tab that sticks out from behind the phone. The phone throws its shadow on it. */
function tabShape(c: string, seed: number): string {
  const p: [number, number][] = [[20, 26], [44, 12], [104, 8], [176, 11], [178, 80], [176, 150], [100, 153], [38, 148], [15, 128], [9, 76]];
  return sh(p.map(([x, y]) => [x + 5, y + 9] as [number, number]), INK, true, 'opacity=".45"') + lined(p, c, 9, seed, { shade: 15 }) + ln([[27, 50, 2], [36, 28, 6], [66, 20, 3]], '#fff', seed).replace('/>', ' opacity=".7"/>') + hatch(136, 14, 40, 134, 9, seed, INK, 7, 0.16);
}
function battery(n: number): string { const k = Math.max(0.06, n / 100), low = n < 20; return sh([[9, 9], [9 + 84 * k, 8], [10 + 84 * k, 31], [9, 32]], low ? PINK : MINT, false) + lined([[5, 6], [100, 4], [101, 35], [6, 36]], 'none', 5, 3, { smooth: false }) + ln([[108, 13, 7], [109, 27, 7]], INK); }
/** The more attached she is, the less of your phone is yours. */
function decorate(level: number): { back: string; front: string } {
  const at = (s: string, x: number, y: number, r = 0, k = 1): string => grp(s, `translate(${x} ${y}) rotate(${r}) scale(${k})`); let f = '', b = ''; const es = tr({ en: 'MINE', es: 'MÍO' });
  if (level < 1) return { back: '', front: at(glue(2), 70, 84, -18, 1.2) + at(glue(5), 838, 640, 30) };
  f += at(kiss(LIP, 1), 74, 80, -20, 1.24);
  if (level > 1) f += at(heartSticker(PINK, 2), 842, 566, 14, 0.8) + at(starSticker(WARM, 1), 236, 40, -12, 0.66); if (level > 2) { f += grp(scratched(es, true), 'translate(884 486) skewY(9) scale(.86 1.02)') + at(kiss('#ff5a92', 5), 866, 936, 62, 1.05); b += at(feeler(-1, LIP, 3), 330, 26, -34, 1.1) + at(feeler(1, LIP, 6), 520, 24, 30, 1.1); }
  if (level > 3) { f += at(plaster(), 812, 98) + at(heartSticker('#ff7fb0', 4), 30, 852, -16, 0.62) + at(eyeSticker(2), 28, 470, -10, 0.7) + scribbles(); } if (level > 4) for (const [x, y, r, k] of [[30, 268, -20, 0.8], [858, 330, 12, 1], [14, 962, 10, 1.1], [420, 40, -4, 0.8], [622, 34, 9, 0.6]]) f += at(eyeSticker(x), x, y, r, k);
  return { back: b, front: f };
}
/** Little hearts in lipstick all along the frame. */
function scribbles(): string { let s = ''; for (let i = 0; i < 9; i++) { const left = i % 2, x = left ? 34 : 846, y = 210 + i * 88 + 10 * wob(i, 4); s += grp(ln([[0, 12, 3], [-15, -4, 5], [-10, -14, 5], [0, -5, 4], [10, -14, 5], [14, -4, 5], [0, 13, 3]], i % 3 ? LIP : BLUSH, i, 0.8, 5), `translate(${x} ${y}) rotate(${20 * wob(i, 6)})`); } return s; }
export { clear, damp, drift, tape, NIGHT };
