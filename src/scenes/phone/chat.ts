import type { EveningScript, Reply, T } from '../../content/types.ts';
import { clear, h } from '../../engine/dom.ts';
import { damp } from '../../engine/ease.ts';
import { tr } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { iconUrl } from '../../art/icons.ts';
import { scroller } from '../../ui/nav.ts';
import { P } from '../../ui/strings_phone.ts';
import { INK, LIP, PINK, blobPts, dot, g as grp, heartPts, lined, ln, path, pen, poly, ring, rnd, sh, sheet, svg, uri, wob } from './draw.ts';
import { blotch, bubble, loud, skin, strip, type App, type Live, type Phone } from './shell.ts';
import { feeler, heart } from './things.ts';

/** The chat: her messages come in one after the other, you answer once, she answers back. Noa and the unknown number have their own threads. */
type Who = 'lumi' | 'noa' | 'them'; type By = Who | 'you';
const NOTE = /^@nolights:\s*/; const isNote = (x: T): boolean => NOTE.test(x.en);

class Thread {
  readonly el = h('div.ph-log.hit'); private inner = h('div.in'); private queue: { by: By; t: T }[] = []; private left = 0; private dots: HTMLElement | null = null; private follow = true; private n = 0; unread = 0; last: HTMLElement | null = null; /** Somebody is typing. */ busy = false;
  constructor(readonly g: Game, readonly who: Who, private live: Live, private soft: boolean, private o: { seen: () => boolean; onNote: (t: T) => void; onLine: () => void }) { this.el.append(this.inner); this.el.classList.add(who); scroller(g, this.el); this.el.addEventListener('wheel', () => { this.follow = false; }); this.el.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') this.follow = false; }); this.el.addEventListener('click', () => this.hurry()); }
  say(lines: readonly T[], by: By = this.who, wait = 0.35): void { if (!this.queue.length && !this.dots) this.left = wait; this.queue.push(...lines.map((t) => ({ by, t }))); }
  get idle(): boolean { return !this.queue.length && !this.dots; }
  /** A tap shows what is being typed at once. */
  hurry(): boolean { if (!this.queue.length) return false; this.left = Math.min(this.left, 0.02); if (!this.dots && this.queue.length) this.rush = 1; return true; } private rush = 0;
  step(dt: number): void {
    if (this.follow) { const to = this.el.scrollHeight - this.el.clientHeight; if (Math.abs(to - this.el.scrollTop) > 1) this.el.scrollTop = damp(this.el.scrollTop, to + 2, 0.045, dt); } this.busy = !!this.dots;
    if (!this.queue.length || (this.left -= dt * (this.g.ui.fast ? 12 : this.g.ui.speed > 4 ? 4 : 1)) > 0) return; const l = this.queue[0];
    if (isNote(l.t)) { this.queue.shift(); this.o.onNote(l.t); this.left = 0.5; return; }
    if (!this.dots && l.by !== 'you' && !this.rush) { this.dot(l.by); this.left = 0.45 + Math.min(1.25, tr(l.t).length * 0.017); return; }
    this.queue.shift(); this.dots?.remove(); this.dots = null; this.rush = 0; this.put(l.by, l.t); this.left = 0.55; if (!this.o.seen()) this.unread++; this.o.onLine();
  }
  /** Everything that was still on its way is there. */
  flush(): void { this.dots?.remove(); this.dots = null; for (const l of this.queue) if (!isNote(l.t)) this.put(l.by, l.t); this.queue = []; }
  /** One more line of a long night. Nobody could read that fast, so only its shape is there. */
  scribble(i: number, lamp = false): void {
    const you = !lamp && (i % 5 === 1 || i % 5 === 4), pic = lamp || i % 5 === 3, w = lamp ? 250 : pic ? 176 : 230 + Math.round(rnd(i, 4) * 370), hh = lamp ? 236 : pic ? 176 : 74 + (rnd(i, 7) > 0.6 ? 40 : 0), c = you ? INK : i % 2 ? PINK : '#ffe3ee'; let s = you ? strip(w, hh, i) : this.soft ? '' : bubble(w, hh, i, COLOR.lumi.fill, COLOR.lumi); const line = (y: number, l: number): void => { const p: [number, number, number][] = [], n = Math.round(l / 17); for (let k = 0; k <= n; k++) p.push([38 + k * 17, y + (k % 2 ? 8 : -8) * (0.5 + rnd(k, i)), 5 + 3 * rnd(k, i + 1)]); s += ln(p, this.soft && !you ? '#dfe5c8' : c, i, 0.8, 4); };
    if (lamp) s += street(i); else if (pic) s += grp(i % 10 === 3 ? BULB(c) : path(pen([...heartPts, heartPts[0]].map((p) => [p[0], p[1], 9] as const), 2, 0.7), PINK), 'translate(92 88) scale(1.3)'); else { line(36, w - 82); if (hh > 90) line(76, (w - 82) * 0.6); }
    const row = h(`div.ph-row.${you ? 'you' : 'lumi'}`, null, h('div.ph-b.raw', { style: { width: `${w}px`, height: `${hh}px` }, html: svg(w, hh, s) })); this.inner.append(row); row.animate([{ transform: 'translateY(40px) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'cubic-bezier(.2,1.6,.4,1)' }); while (this.inner.childElementCount > 14) { const h0 = this.el.scrollHeight; this.inner.firstElementChild!.remove(); this.el.scrollTop -= h0 - this.el.scrollHeight; } this.follow = true;
  }
  /** The three dots, without a word behind them. */
  think(on: boolean): void { if (on === !!this.dots) return; if (on) this.dot('lumi'); else { this.dots?.remove(); this.dots = null; } this.busy = on; }
  private dot(by: By): void { this.dots = h(`div.ph-row.${by}.wait`, null, h('div.ph-b', { html: svg(150, 80, (this.soft ? '' : bubble(150, 80, 3, COLOR[by].fill, COLOR[by])) + [46, 78, 110].map((x, i) => grp(dot(x, 42, 8, by === 'lumi' ? PINK : INK, i), '', `d${i}`)).join('')) })); this.inner.append(this.dots); this.follow = true; }
  put(by: By, t: T): HTMLElement {
    const b = h('div.ph-b'), row = h(`div.ph-row.${by}${this.soft && by === 'lumi' ? '.soft' : ''}`, null, b), n = ++this.n; this.inner.append(row); this.live.do(() => { b.replaceChildren(...(by === 'lumi' && !this.soft ? loud(tr(t)) : [tr(t)])); if (this.soft && by === 'lumi') return; skin(b, (w, hh) => by === 'you' ? strip(w, hh, n + 2) : by === 'them' ? label(w, hh, n) : bubble(w, hh, n, COLOR[by].fill, COLOR[by])); });
    b.style.transform = `rotate(${(wob(n, by.length) * 1.1).toFixed(2)}deg)`; if (by !== 'you') row.animate([{ transform: 'translate(-30px, 34px) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,1.7,.4,1)' }); this.follow = true; this.last = row; return row;
  }
  /** Two blue ticks under her last words. */
  seen(): void { const e = h('div.ph-ticks', null, h('i', { html: svg(74, 44, TICKS('#3aa0ff')) }), h('span')); this.live.do(() => { e.lastElementChild!.textContent = tr(P.read); }); this.inner.append(e); this.follow = true; e.animate([{ transform: 'scale(1.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220 }); }
}
const COLOR: Record<By, { fill: string; edge?: string; ink?: number }> = { lumi: { fill: INK, edge: '#c22463' }, noa: { fill: '#ffd873', ink: 5 }, them: { fill: '#e6e4ea', ink: 3 }, you: { fill: '#fff6e4', ink: 5 } };
/** Always the same street lamp, never from the same side. */
const street = (i: number): string => { const a = Math.round(26 * wob(i, 3)), x = 124 + 34 * wob(i, 5), k = 0.8 + 0.5 * rnd(i, 6); return sh([[26, 24], [224, 18], [230, 212], [22, 216]], i % 3 ? '#2a2766' : '#3a2160', false) + grp(sh([[-16, -44], [16, -46], [70, 60], [-66, 62]], '#ffe9a8', false, 'opacity=".5"') + ln([[52, 92, 9], [50, -30, 8], [42, -62, 7], [18, -70, 7], [0, -58, 6]], INK, i) + dot(0, -44, 19, '#fff3c4', i) + ln([[-24, -52, 5], [0, -66, 10], [24, -54, 5]], INK, i + 1), `translate(${x} 122) rotate(${a}) scale(${k.toFixed(2)})`) + lined([[26, 24], [224, 18], [230, 212], [22, 216]], 'none', 8, i, { smooth: false, ink: '#fff6e4' }); };
const BULB = (c: string): string => ln([[-8, -30, 6], [-9, -16, 6], [-24, 4, 7], [-15, 26, 7], [13, 27, 7], [23, 4, 7], [9, -16, 6], [8, -31, 6], [-8, -30, 6]], c, 2) + ln([[-8, 0, 4], [0, 11, 4], [8, -1, 4]], c);
export const TICKS = (c: string): string => ln([[4, 22, 4], [16, 36, 6], [42, 6, 3]], c, 1, 0.5, 1) + ln([[28, 28, 3], [36, 37, 6], [64, 7, 3]], c, 2, 0.5, 1);
/** The unknown number writes on collection labels: a frame inside a frame, ruled by somebody with very steady hands. */
const label = (w: number, hh: number, n: number): string => sheet(w, hh, n + 20, { torn: '', fill: '#efece4', ink: 3.4, amp: 3, shadow: 0.6 }) + ln([[24, 23, 2], [w - 24, 22, 2], [w - 24, 22, 2], [w - 23, hh - 23, 2], [w - 23, hh - 23, 2], [23, hh - 22, 2], [23, hh - 22, 2], [24, 23, 2]], '#6d6780', 1, 0.2, 1);

export interface ChatOpt { script: EveningScript; chat: readonly T[]; noa: readonly T[]; soft: boolean; level: number; face: HTMLCanvasElement; onReply: (r: Reply, i: number) => void; onRead: () => void; onNote: (t: T) => void; onOffer: () => void; canPay: () => boolean; second?: Reply }
/** What you may answer, from top to bottom. The index -1 leaves her on read. */
export class Chat implements App {
  readonly id = 'chat'; readonly el = h('div'); private threads = new Map<Who, Thread>(); private who: Who = 'lumi'; private heads = new Map<Who, HTMLElement>(); private name = h('div.nm'); private state = h('div.st'); private strips = h('div.ph-strips'); private wall = h('div.ph-wall'); private offered = false; private later = 0; answered = false; private shownStrips = false;
  constructor(readonly g: Game, readonly phone: Phone, readonly live: Live, readonly o: ChatOpt) {
    const e = o.script, head = h('div.ph-head', { html: svg(784, 172, headShape(o.soft)) }); this.wall.style.backgroundImage = wallpaper(o.soft); if (o.level > 2 && !o.soft) { const w = o.face; w.className = `ph-her${o.level > 4 ? ' eye' : ''}`; this.wall.append(w); } this.el.append(this.wall); if (o.soft) this.el.classList.add('soft');
    const mk = (w: Who): Thread => { const t = new Thread(g, w, live, w === 'lumi' && o.soft, { seen: () => phone.app === 'chat' && this.who === w, onNote: o.onNote, onLine: () => this.came(w) }); this.threads.set(w, t); this.el.append(t.el); return t; };
    mk('lumi').say(o.chat, 'lumi', 0.5); mk('noa'); if (e.unknown) mk('them'); this.el.append(head, h('div.ph-who', null, this.name, this.state)); for (const w of this.threads.keys()) this.face(w); phone.over.append(this.strips); this.select('lumi', true);
  }
  private face(w: Who): void {
    const pic = w === 'lumi' ? copy(this.o.face, 300) : w === 'noa' ? h('img', { src: 'art/av/noa.webp', alt: '', draggable: false }) : h('div', { html: svg(300, 300, STRANGER) }); const b = h('button.ph-face', { onclick: () => { if (this.who === w) this.threads.get(w)!.hurry(); else this.select(w); } }, h('div.pic', null, pic), h('i', { html: svg(220, 220, frame(w, w === 'lumi' ? this.o.level : -1, this.o.soft)) }), h('span.ph-badge.off')); if (w === 'them') b.classList.add('off'); this.heads.set(w, b); this.el.append(b);
  }
  private came(w: Who): void { const seen = this.phone.app === 'chat' && this.who === w; if (w === 'lumi') { if (this.first) { this.first = false; this.phone.buzz(1); } else this.phone.buzz(0.45); this.g.snd.sfx('phone_get', { vol: seen ? 0.8 : 0.5 }); } else if (!seen) { this.phone.buzz(w === 'them' ? 1.4 : 0.8); this.g.snd.sfx('phone_get', { vol: 0.5, rate: w === 'them' ? 0.7 : 1.1 }); } else this.g.snd.sfx('phone_get', { vol: 0.6, rate: w === 'them' ? 0.7 : 1.1 }); this.count(); }
  private first = true;
  private count(): void { let n = 0; for (const [w, t] of this.threads) { const b = this.heads.get(w)!.querySelector<HTMLElement>('.ph-badge')!; if (this.phone.app === 'chat' && this.who === w) t.unread = 0; b.classList.toggle('off', !t.unread); b.textContent = String(t.unread); if (t.unread) b.style.backgroundImage = uri(72, 72, blotch(36, 34, 7)); n += t.unread; } this.phone.badge('chat', n); }
  select(w: Who, quiet = false): void {
    if (!quiet) this.g.snd.sfx('ui_move', { vol: 0.6 }); this.who = w; let k = 0; for (const [x, b] of this.heads) { b.classList.remove('s0', 's1', 's2'); b.classList.add(x === w ? 's0' : `s${++k}`); } for (const [x, t] of this.threads) t.el.toggleAttribute('inert', x !== w); this.el.dataset.who = w; this.names(); this.count(); this.layout();
  }
  private names(): void { this.name.textContent = this.who === 'lumi' ? 'Lumi' : this.who === 'noa' ? 'Noa' : tr(P.stranger); this.name.classList.toggle('long', this.who === 'them'); this.status(); }
  private status(): void { const t = this.threads.get(this.who)!, s = this.who === 'them' ? '' : tr(t.busy ? P.typing : P.online); if (this.state.textContent !== s) this.state.textContent = s; this.state.classList.toggle('typing', t.busy); }
  shown(): void { this.count(); this.layout(); }
  hidden(): void { this.layout(); }
  /** The strips are there when it is your turn, and only over her chat. */
  private layout(): void { const on = this.phone.app === 'chat' && this.who === 'lumi' && this.strips.childElementCount > 0, off = this.phone.app === 'chat' && this.who === 'them' && !!this.offer; this.strips.classList.toggle('away', !on); this.strips.inert = !on || this.up; if (this.offer) { this.offer.classList.toggle('away', !off); this.offer.inert = !off; this.armed = 0; this.price(); } this.threads.get('lumi')!.el.classList.toggle('short', on && this.strips.childElementCount > 2); this.threads.get('lumi')!.el.classList.toggle('mid', on && this.strips.childElementCount < 3); }

  step(dt: number): void {
    if (this.armed && (this.armed = Math.max(0, this.armed - dt)) === 0) this.price(); for (const t of this.threads.values()) t.step(dt); this.status(); const L = this.threads.get('lumi')!; if (this.up) { this.through(dt, L); return; }
    if (L.idle && !this.shownStrips && !this.answered) this.offerReplies();
    // Noa and the stranger write once she has said her first words. They do not wait for your answer.
    if (this.shownStrips || this.answered) { this.later += dt * (this.g.ui.fast ? 12 : 1); if (this.later > 1.6 && !this.offered) { this.offered = true; const n = this.threads.get('noa')!; for (const x of this.o.noa) n.say([x], 'noa', 0.1); } if (this.later > 6 && this.o.script.unknown && !this.offer) this.stranger(); }
  }
  hurry(): boolean { return this.threads.get(this.who)!.hurry(); }
  /** You stay up. The papers are gone, the two of you write until the clock is ashamed. */
  late(day: number): void { this.up = true; this.select('lumi', true); this.night = 0; this.day = day; this.strips.classList.add('gone'); const L = this.threads.get('lumi')!; L.flush(); L.el.classList.remove('short', 'mid'); } private up = false; private night = 0; private nights = 0; private day = 0;
  /** It goes differently every time, the way the story tells it: nineteen pictures of one lamp, eleven minutes of dots, or nothing left to say. */
  private through(dt: number, L: Thread): void {
    if ((this.night -= dt) > 0 || this.day === 6) return; const n = this.nights++; if (this.day === 5) { this.night = n % 2 ? 0.8 : 1.2 + rnd(n, 3); L.think(!(n % 2)); return; } if (this.day === 1 && n > 18) return;
    this.night = this.day === 1 ? 0.3 : 0.18 + 0.6 * rnd(n, 9); L.scribble(n, this.day === 1); this.g.snd.sfx(n % 5 === 2 && this.day > 1 ? 'phone_send' : 'phone_get', { vol: 0.16 });
  }
  /** Nothing is being typed any more. */
  get calm(): boolean { return this.threads.get('lumi')!.idle; }
  /** Back to the one paper that still lies there. */
  once(): void { this.up = false; this.select('lumi', true); this.strips.classList.remove('gone'); }
  get log(): HTMLElement { return this.threads.get(this.who)!.el; }
  firstReply(): HTMLElement | null { return this.strips.inert ? null : this.strips.querySelector('button'); }

  // ------------------------------------------------------------ your turn
  private offerReplies(): void {
    this.shownStrips = true; this.o.script.replies.forEach((r, i) => this.strip(r.t, i, () => this.answer(r, i))); const b = h('button.ph-onread', { onclick: () => this.leave() }, h('i', { html: svg(74, 44, TICKS('#57a8ff')) }), h('span')); this.live.do(() => { b.lastElementChild!.textContent = tr(P.onRead); }); this.strips.append(b); this.enter(b, 3); this.layout();
  }
  private strip(t: T, i: number, fn: () => void): HTMLElement { const b = h('button.ph-strip', { onclick: fn, 'data-go': 'reply' }, h('span')); this.strips.append(b); this.live.do(() => { b.firstElementChild!.textContent = tr(t); skin(b, (w, hh) => strip(w, hh, i + 11, '#fff6e4', 6)); }); this.enter(b, i); return b; }
  private enter(b: HTMLElement, i: number): void { b.animate([{ transform: `translate(${i % 2 ? 60 : -60}px, 260px) rotate(${i % 2 ? 9 : -9}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: i * 60, easing: 'cubic-bezier(.2,1.35,.4,1)', fill: 'backwards' }); if (!i) this.g.snd.sfx('page', { vol: 0.5 }); }
  private clearStrips(but?: HTMLElement): void { this.answered = true; for (const [i, e] of [...this.strips.children].entries()) { if (e === but) continue; (e as HTMLElement).inert = true; const a = e.animate([{ transform: 'none' }, { transform: `translate(${wob(i, 3) * 90}px, 420px) rotate(${wob(i, 5) * 24}deg)` }], { duration: 300, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => { e.remove(); this.layout(); }; } }
  /** Your paper flies into the chat and stays there. */
  private answer(r: Reply, i: number): void {
    if (this.answered && this.secondLeft === null) return; const from = this.strips.children[i] as HTMLElement | undefined, L = this.threads.get('lumi')!; const a = from?.getBoundingClientRect(); this.clearStrips(); from?.remove(); const row = L.put('you', r.t), z = this.g.stage.scale; if (a) { const b = row.firstElementChild!.getBoundingClientRect(); const dx = (a.left - b.left) / z, dy = (a.top - b.top) / z; row.firstElementChild!.animate([{ transform: this.g.stage.turned ? `translate(${dy}px, ${-dx}px)` : `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.2,.4,1)' }); }
    this.g.snd.sfx('phone_send'); this.phone.r.kick(10); this.secondLeft = null; this.layout(); this.o.onReply(r, i); L.say(r.back, 'lumi', 0.7);
  }
  private leave(): void { if (this.answered) return; const L = this.threads.get('lumi')!; this.clearStrips(); this.g.snd.sfx('ui_back'); L.seen(); this.o.onRead(); L.say(this.o.script.onRead.back, 'lumi', 1.2); }
  /** Evening 6: after the honest no, one paper stays and can be sent as well. */
  private secondLeft: Reply | null = null;
  second(r: Reply): Promise<void> { this.secondLeft = r; return new Promise((done) => { const b = this.strip(r.t, 0, () => { this.answer(r, 0); done(); }); b.classList.add('second'); this.layout(); }); }

  // ------------------------------------------------------------ the unknown number
  /** It costs a week, so it takes two taps that belong together. */
  private offer: HTMLElement | null = null; private armed = 0;
  private stranger(): void {
    const u = this.o.script.unknown!, t = this.threads.get('them')!; this.heads.get('them')!.classList.remove('off'); t.say(u.t, 'them', 0.1);
    const b = h('button.ph-offer', { onclick: () => { if (!this.o.canPay()) { this.g.snd.sfx('ui_deny'); b.animate([{ transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'none' }], { duration: 160 }); this.price(); return; } if (!this.armed) { this.armed = 9; this.g.snd.sfx('ui_ok', { rate: 0.7 }); this.price(); return; } if (this.armed < 8.74) this.o.onOffer(); } }, h('b'), h('span.cost', null, h('i', { style: { backgroundImage: iconUrl('dust', 120) } }), String(u.cost)), h('small')); this.offer = b; this.phone.over.append(b); this.live.do(() => this.price()); this.layout(); this.count();
  }
  private price(): void { const b = this.offer, can = this.o.canPay(); if (!b) return; if (!can) this.armed = 0; b.classList.toggle('armed', this.armed > 0); b.classList.toggle('poor', !can); b.firstElementChild!.textContent = tr(this.o.script.unknown!.offer); b.lastElementChild!.textContent = !can ? tr(P.poor) : this.armed ? tr(this.g.input.mode === 'keys' ? P.moreKeys : P.more) : ''; skin(b, (w, hh) => tag(w, hh)); }
  end(): void { this.strips.remove(); this.offer?.remove(); }
}
/** A paper tag with a hole and a pin through it. */
const tag = (w: number, hh: number): string => sheet(w, hh, 6, { torn: '', fill: '#efece4', ink: 5, amp: 4 }) + ln([[26, 25, 2.4], [w - 28, 24, 2.4], [w - 28, 24, 2.4], [w - 26, hh - 26, 2.4], [w - 26, hh - 26, 2.4], [26, hh - 25, 2.4], [26, hh - 25, 2.4], [26, 25, 2.4]], '#6d6780', 1, 0.2, 1) + ln([[w - 66, -16, 3], [w - 74, 26, 6], [w - 80, 60, 2]], '#8d89a0', 2) + dot(w - 66, 14, 13, INK, 1) + dot(w - 67, 12, 9, LIP, 1);
const copy = (c: HTMLCanvasElement, s: number): HTMLCanvasElement => { const e = document.createElement('canvas'); e.width = e.height = s; e.getContext('2d')!.drawImage(c, 0, 0, s, s); return e; };
/** Nobody. */
const STRANGER = sh([[0, 0], [300, 0], [300, 300], [0, 300]], '#4b4a58', false) + sh([[150, 58], [196, 78], [206, 128], [182, 172], [240, 210], [268, 310], [32, 310], [60, 210], [118, 172], [94, 128], [104, 78]], '#24232e') + ln([[190, 30, 5], [158, 190, 7], [150, 236, 2]], '#b9b7c6', 2) + dot(192, 28, 17, LIP, 3);
function headShape(soft: boolean): string { const p: [number, number][] = [[-10, -10], [794, -10], [792, 128], [640, 140], [420, 132], [210, 146], [-10, 134]]; return sh(p.map(([x, y]) => [x, y + 13] as [number, number]), INK) + sh(p, soft ? '#241a48' : '#ff5c9e') + (soft ? '' : ln([[230, 128, 2], [440, 118, 6], [640, 126, 2]], '#ffa3c6', 3) + ln([[14, 118, 2], [80, 126, 7], [190, 130, 2]], '#ffa3c6', 5)); }
/** The frame of a profile picture. She keeps adding to hers. */
function frame(w: Who, level: number, soft: boolean): string {
  const c = w === 'lumi' ? (soft ? '#dfe5c8' : PINK) : w === 'noa' ? '#ffc861' : '#77758a'; const o = blobPts(110, 118, 94, 3, 14, 0.035), i = blobPts(110, 118, 79, 5, 12, 0.03); let s = path(poly(o) + poly([...i].reverse()), INK, 'fill-rule="evenodd"') + path(poly(blobPts(110, 118, 89, 3, 14, 0.035)) + poly([...i].reverse()), c, 'fill-rule="evenodd"') + ln(ring(110, 118, 79, 79, 5, 4, 6.5), INK, 2);
  if (w !== 'lumi' || soft) return s; if (level > 2) s += grp(heart(LIP, 3, 8), 'translate(186 190) rotate(14) scale(.62)'); if (level > 1) s = grp(feeler(-1, LIP, 2), 'translate(70 44) rotate(-30) scale(.6)') + grp(feeler(1, LIP, 4), 'translate(150 42) rotate(28) scale(.6)') + s; if (level > 3) s += grp(heart(PINK, 5, 8), 'translate(32 184) rotate(-20) scale(.5)') + grp(heart('#ff9cc4', 6, 9), 'translate(18 70) rotate(-34) scale(.36)'); return s;
}
/** Behind the messages: hearts, lamps and moths in the same pink, by a hand that could not stop. */
function wallpaper(soft: boolean): string {
  const S = 392, c = soft ? '#2c2158' : '#ff86b4', bulb = ln([[-8, -26, 4], [-9, -14, 4], [-22, 4, 5], [-14, 24, 5], [12, 25, 5], [21, 4, 5], [9, -14, 4], [8, -27, 4], [-8, -26, 4]], c, 2) + ln([[-7, 2, 3], [0, 10, 3], [7, 1, 3]], c), moth = ln([[0, -12, 4], [0, 18, 5]], c) + ln([[0, -6, 3], [-26, -20, 5], [-32, 2, 5], [0, 6, 3]], c, 2) + ln([[0, -6, 3], [26, -20, 5], [32, 2, 5], [0, 6, 3]], c, 3) + ln([[0, 6, 3], [-20, 22, 4], [-6, 24, 4]], c) + ln([[0, 6, 3], [20, 22, 4], [6, 24, 4]], c), hrt = path(pen([...heartPts, heartPts[0]].map((p) => [p[0], p[1], 7] as const), 2, 0.7), c), moon = ln([[8, -24, 3], [-18, -14, 5], [-20, 12, 5], [6, 24, 3], [-4, 2, 3], [8, -24, 2]], c);
  const it = soft ? [moon, dot(0, 0, 5, c), moon, dot(0, 0, 4, c), dot(0, 0, 6, c), dot(0, 0, 3, c)] : [hrt, bulb, moth, hrt, bulb, moth]; const spot = [[70, 66], [252, 40], [342, 176], [164, 190], [52, 300], [268, 322]]; let s = sh([[0, 0], [S, 0], [S, S], [0, S]], soft ? '#1a1238' : '#ff9cc4', false); spot.forEach(([x, y], i) => { s += grp(it[i], `translate(${x} ${y}) rotate(${Math.round(wob(i, 9) * 30)}) scale(${(0.72 + 0.3 * rnd(i, 4)).toFixed(2)})`); }); return uri(S, S, s);
}
export { clear, iconUrl };
