import type { EveningScript, Reply, T, YourTurn } from '../../content/types.ts';
import { clear, h } from '../../engine/dom.ts';
import { damp } from '../../engine/ease.ts';
import { tr } from '../../engine/i18n.ts';
import { weigh } from '../../engine/words.ts';
import type { Game } from '../../game.ts';
import { iconUrl } from '../../art/icons.ts';
import { caps, loud, settle, whole } from '../../ui/loud.ts';
import { scroller } from '../../ui/nav.ts';
import { P } from '../../ui/strings_phone.ts';
import { INK, LIP, PINK, blobPts, dot, g as grp, hatch, heartPts, lined, ln, path, pen, poly, ring, rnd, sh, sheet, svg, tone, uri, wob } from './draw.ts';
import { NERVOUS, arriving, blotch, bubble, gone, oncemore, ready, skin, snug, strip, type App, type Live, type Phone } from './shell.ts';
import { feeler, heart } from './things.ts';

/** The chat: her messages come in one after the other, you answer once, she answers back. Noa and the unknown number have their own threads. */
export type Who = 'lumi' | 'noa' | 'them'; type By = Who | 'you';
const NOTE = /^@nolights:\s*/; const isNote = (x: T): boolean => NOTE.test(x.en);

class Thread {
  readonly el = h('div.ph-log.hit'); private inner = h('div.in'); private queue: { by: By; t: T; hand: boolean; key: boolean }[] = []; private left = 0; private dots: HTMLElement | null = null; private follow = true; private n = 0; unread = 0; last: HTMLElement | null = null; /** Somebody is typing. */ busy = false;
  constructor(readonly g: Game, readonly who: Who, private live: Live, private soft: boolean, private o: { seen: () => boolean; onNote: (t: T) => void; onLine: () => void }) { this.el.append(this.inner); this.el.classList.add(who); scroller(g, this.el); this.el.addEventListener('wheel', () => { this.follow = false; }); this.el.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') this.follow = false; }); this.el.addEventListener('click', () => this.hurry()); }
  /** With `hand` she writes it herself: small letters, no brush stroke behind them. A `key` line is one of the few that a long night is about: it is big, and it waits for you. */
  say(lines: readonly T[], by: By = this.who, wait = 0.35, hand = false, key = false): void { if (!this.queue.length && !this.dots) this.left = wait; this.queue.push(...lines.map((t) => ({ by, t, hand, key }))); }
  get idle(): boolean { return !this.queue.length && !this.dots; }
  /** A tap shows what is being typed at once. */
  hurry(): boolean { if (!this.queue.length) return false; this.left = Math.min(this.left, 0.02); if (!this.dots && this.queue.length) this.rush = 1; return true; } private rush = 0;
  step(dt: number): void {
    if (this.follow) { const to = this.el.scrollHeight - this.el.clientHeight; if (Math.abs(to - this.el.scrollTop) > 1) this.el.scrollTop = damp(this.el.scrollTop, to + 2, 0.045, dt); } this.busy = !!this.dots;
    if (!this.queue.length || (this.left -= dt * (this.g.ui.fast ? 12 : this.g.ui.speed > 4 ? 4 : 1)) > 0) return; const l = this.queue[0];
    if (isNote(l.t)) { this.queue.shift(); this.o.onNote(l.t); this.left = 0.5; return; }
    if (!this.dots && l.by !== 'you' && !this.rush) { this.dot(l.by); this.left = 0.45 + Math.min(1.25, weigh(tr(l.t)) * 0.017); return; }
    this.queue.shift(); this.dots?.remove(); this.dots = null; this.rush = 0; this.put(l.by, l.t, l.hand, l.key); this.left = 0.55; if (!this.o.seen()) this.unread++; this.o.onLine();
  }
  /** Everything that was still on its way is there. */
  flush(): void { this.dots?.remove(); this.dots = null; for (const l of this.queue) if (!isNote(l.t)) this.put(l.by, l.t, l.hand, l.key); this.queue = []; }
  /** One more line of a long night. Nobody could read that fast, so only its shape is there. */
  scribble(i: number, lamp = false): void {
    const you = !lamp && (i % 5 === 1 || i % 5 === 4), pic = lamp || i % 5 === 3, w = lamp ? 250 : pic ? 176 : 230 + Math.round(rnd(i, 4) * 370), hh = lamp ? 236 : pic ? 176 : 74 + (rnd(i, 7) > 0.6 ? 40 : 0), c = you ? INK : i % 2 ? PINK : '#ffe3ee'; let s = you ? strip(w, hh, i) : this.soft || lamp ? '' : bubble(w, hh, i, COLOR.lumi.fill, COLOR.lumi); const line = (y: number, l: number): void => { const p: [number, number, number][] = [], n = Math.round(l / 17); for (let k = 0; k <= n; k++) p.push([38 + k * 17, y + (k % 2 ? 8 : -8) * (0.5 + rnd(k, i)), 5 + 3 * rnd(k, i + 1)]); s += ln(p, this.soft && !you ? '#dfe5c8' : c, i, 0.8, 4); };
    if (lamp) s += street(i); else if (pic) s += grp(i % 10 === 3 ? BULB(c) : path(pen([...heartPts, heartPts[0]].map((p) => [p[0], p[1], 9] as const), 2, 0.7), PINK), 'translate(92 88) scale(1.3)'); else { line(36, w - 82); if (hh > 90) line(76, (w - 82) * 0.6); }
    const row = h(`div.ph-row.${you ? 'you' : 'lumi'}`, null, h('div.ph-b.raw', { style: { width: `${w}px`, height: `${hh}px` }, html: svg(w, hh, s) })); this.inner.append(row); row.animate([{ transform: 'translateY(40px) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'cubic-bezier(.2,1.6,.4,1)' }); while (this.inner.childElementCount > 14) { const h0 = this.el.scrollHeight; this.inner.firstElementChild!.remove(); this.el.scrollTop -= h0 - this.el.scrollHeight; } this.follow = true;
  }
  /** The three dots, without a word behind them. */
  think(on: boolean): void { if (on === !!this.dots) return; if (on) this.dot('lumi'); else { this.dots?.remove(); this.dots = null; } this.busy = on; }
  private dot(by: By): void { this.dots = h(`div.ph-row.${by}.wait`, null, h('div.ph-b', { html: svg(150, 80, (this.soft ? '' : bubble(150, 80, 3, COLOR[by].fill, COLOR[by])) + [46, 78, 110].map((x, i) => grp(dot(x, 42, 8, by === 'lumi' ? PINK : INK, i), '', `d${i}`)).join('')) })); this.inner.append(this.dots); this.follow = true; }
  put(by: By, t: T, hand = false, key = false): HTMLElement {
    const own = by === 'lumi' && (this.soft || hand), b = h('div.ph-b'), row = h(`div.ph-row.${by}${own ? '.soft' : ''}${own && !this.soft ? '.own' : ''}${key ? '.big.held' : ''}`, null, b), n = ++this.n; this.inner.append(row); this.live.do(() => { const s = h('span', null, ...(by === 'lumi' ? (own ? whole(tr(t)) : loud(t)) : caps(t))); b.replaceChildren(s); if (own) return; settle(b); snug(b, s); skin(b, (w, hh) => by === 'you' ? strip(w, hh, n + 2) : by === 'them' ? label(w, hh, n) : bubble(w, hh, n, COLOR[by].fill, COLOR[by])); });
    b.style.transform = `rotate(${(wob(n, by.length) * 1.1).toFixed(2)}deg)`; if (by !== 'you') row.animate([{ transform: 'translate(-30px, 34px) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,1.7,.4,1)' }); this.follow = true; this.last = row; return row;
  }
  /** Two blue ticks under her last words. */
  seen(): void { const e = h('div.ph-ticks', null, h('i', { html: svg(74, 44, TICKS('#3aa0ff')) }), h('span')); this.live.do(() => { e.lastElementChild!.textContent = tr(P.read); }); this.inner.append(e); this.follow = true; e.animate([{ transform: 'scale(1.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220 }); }
}
const COLOR: Record<By, { fill: string; edge?: string; ink?: number }> = { lumi: { fill: INK, edge: '#c22463' }, noa: { fill: '#ffd873', ink: 5 }, them: { fill: '#e6e4ea', ink: 3 }, you: { fill: '#fff6e4', ink: 5 } };
/** Always the same street lamp, never from the same side. */
const street = (i: number): string => {
  const a = Math.round(26 * wob(i, 3)), x = 124 + 34 * wob(i, 5), k = 0.8 + 0.5 * rnd(i, 6), n = ['#2a2766', '#3a2160', '#1f2f63'][i % 3], o: [number, number][] = [[12, 10], [238, 5], [244, 226], [8, 230]], q: [number, number][] = [[24, 22], [226, 18], [231, 208], [21, 211]];
  return sh(o.map(([x, y]) => [x + 6, y + 9] as [number, number]), INK, false, 'opacity=".45"') + `<clipPath id="lp${i}"><path d="${poly(o)}"/></clipPath><g clip-path="url(#lp${i})">` + sh(q, n, false) + hatch(34, 26, 180, 60, 10, i, tone(n), 9, 0.7)
    + grp(sh([[-13, -44], [13, -46], [66, 78], [-62, 80]], '#ffd56b', false, 'opacity=".9"') + sh([[-6, -44], [6, -45], [34, 78], [-32, 79]], '#fff0b0', false, 'opacity=".9"') + ln([[52, 96, 10], [50, -30, 9], [42, -62, 8], [18, -72, 8], [0, -60, 6]], INK, i) + dot(0, -44, 17, '#fffbe6', i) + ln([[-26, -50, 5], [-12, -64, 10], [0, -68, 12], [14, -64, 10], [26, -52, 5]], INK, i + 1), `translate(${x.toFixed(0)} 122) rotate(${a}) scale(${k.toFixed(2)})`) + '</g>'
    + path(poly(o) + poly([...q].reverse()), '#fff6e4', 'fill-rule="evenodd"') + lined(o, 'none', 5, i, { smooth: false }) + lined(q, 'none', 3.4, i + 3, { smooth: false });
};
const BULB = (c: string): string => ln([[-8, -30, 6], [-9, -16, 6], [-24, 4, 7], [-15, 26, 7], [13, 27, 7], [23, 4, 7], [9, -16, 6], [8, -31, 6], [-8, -30, 6]], c, 2) + ln([[-8, 0, 4], [0, 11, 4], [8, -1, 4]], c);
export const TICKS = (c: string): string => ln([[4, 22, 4], [16, 36, 6], [42, 6, 3]], c, 1, 0.5, 1) + ln([[28, 28, 3], [36, 37, 6], [64, 7, 3]], c, 2, 0.5, 1);
/** The unknown number writes on collection labels: a frame inside a frame, ruled by somebody with very steady hands. */
const label = (w: number, hh: number, n: number): string => sheet(w, hh, n + 20, { torn: '', fill: '#efece4', ink: 3.4, amp: 3, shadow: 0.6 }) + ln([[24, 23, 2], [w - 24, 22, 2], [w - 24, 22, 2], [w - 23, hh - 23, 2], [w - 23, hh - 23, 2], [23, hh - 22, 2], [23, hh - 22, 2], [24, 23, 2]], '#6d6780', 1, 0.2, 1);

export interface ChatOpt { script: EveningScript; chat: readonly T[]; noa: readonly (T | YourTurn)[]; soft: boolean; level: number; face: HTMLCanvasElement; /** Her, as big as the wall behind the messages. */ poster: HTMLCanvasElement | null; onReply: (r: Reply, i: number) => void; onRead: () => void; onNote: (t: T) => void; onOffer: () => void; canPay: () => boolean; /** The answers have come, or they are gone. */ turn?: (mine: boolean) => void }
/** What you may answer, from top to bottom. The index -1 leaves her on read. */
export class Chat implements App {
  readonly id = 'chat'; readonly el = h('div'); private threads = new Map<Who, Thread>(); private who: Who = 'lumi'; private heads = new Map<Who, HTMLElement>(); private name = h('div.nm'); private state = h('div.st'); private strips = h('div.ph-strips'); /** What you could write to Noa. */ private mine = h('div.ph-strips.mine'); /** And to a number you do not know. */ private nope = h('div.ph-strips.nope'); private hungUp = false; private talk: (T | YourTurn)[] = []; private wall = h('div.ph-wall'); private head = h('div.ph-head', { 'data-clear': '1' }); private offered = false; private later = 0; answered = false; private shownStrips = false;
  constructor(readonly g: Game, readonly phone: Phone, readonly live: Live, readonly o: ChatOpt) {
    const e = o.script, head = this.head; if (o.poster) { o.poster.className = 'ph-her'; this.wall.append(o.poster); } this.el.append(this.wall); if (o.soft) this.el.classList.add('soft');
    const mk = (w: Who): Thread => { const t = new Thread(g, w, live, w === 'lumi' && o.soft, { seen: () => phone.app === 'chat' && this.who === w, onNote: o.onNote, onLine: () => this.came(w) }); this.threads.set(w, t); this.el.append(t.el); return t; };
    mk('lumi').say(o.chat, 'lumi', 0.5); mk('noa'); if (e.unknown) mk('them'); this.el.append(head, h('div.ph-who', null, this.name, this.state)); for (const w of this.threads.keys()) this.face(w); phone.over.append(this.strips, this.mine, this.nope); this.select('lumi', true); live.do(() => this.names());
  }
  private face(w: Who): void {
    const pic = w === 'lumi' ? copy(this.o.face, 300) : w === 'noa' ? h('img', { src: 'art/av/noa.webp', alt: '', draggable: false }) : h('div', { html: svg(300, 300, STRANGER) }); const b = h('button.ph-face', { onclick: () => { if (this.who === w) this.threads.get(w)!.hurry(); else this.select(w); } }, h('div.pic', null, pic), h('i', { html: svg(220, 220, frame(w, w === 'lumi' ? this.o.level : -1, this.o.soft)) }), h('span.ph-badge.off')); if (w === 'them') b.classList.add('off'); this.heads.set(w, b); this.el.append(b);
  }
  private came(w: Who): void { this.phone.pass(1 + (++this.msgs * 7) % 3); const seen = this.phone.app === 'chat' && this.who === w; if (w === 'lumi') { if (this.first) { this.first = false; this.phone.buzz(1); } else this.phone.buzz(0.45); this.g.snd.sfx('phone_get', { vol: seen ? 0.8 : 0.5 }); } else if (!seen) { this.phone.buzz(w === 'them' ? 1.4 : 0.8); this.g.snd.sfx('phone_get', { vol: 0.5, rate: w === 'them' ? 0.7 : 1.1 }); } else this.g.snd.sfx('phone_get', { vol: 0.6, rate: w === 'them' ? 0.7 : 1.1 }); this.count(); }
  private first = true; private msgs = 0;
  private count(): void { let n = 0; for (const [w, t] of this.threads) { const b = this.heads.get(w)!.querySelector<HTMLElement>('.ph-badge')!; if (this.phone.app === 'chat' && this.who === w) t.unread = 0; b.classList.toggle('off', !t.unread); b.textContent = String(t.unread); if (t.unread) b.style.backgroundImage = uri(72, 72, blotch(36, 34, 7)); n += t.unread; } this.phone.badge('chat', n); }
  select(w: Who, quiet = false): void {
    if (!quiet) { this.g.snd.sfx('ui_move', { vol: 0.6 }); this.phone.brief(); } this.who = w; let k = 0; for (const [x, b] of this.heads) { b.classList.remove('s0', 's1', 's2'); b.classList.add(x === w ? 's0' : `s${++k}`); b.dataset.perch = x === w ? '' : k === 1 ? 'side' : 'right'; /* not on the clock, and not on the next face */ } for (const [x, t] of this.threads) gone(t.el, x !== w); this.el.dataset.who = w; const soft = w === 'lumi' && this.o.soft; this.head.innerHTML = svg(784, 172, headShape(w, soft)); this.wall.style.backgroundImage = wallpaper(w, soft); this.names(); this.count(); this.layout();
  }
  private names(): void { this.name.textContent = tr(this.who === 'lumi' ? P.lumi : this.who === 'noa' ? P.noa : P.stranger); this.name.classList.toggle('long', this.who === 'them'); this.status(); }
  private status(): void { const t = this.threads.get(this.who)!, s = this.who === 'them' ? '' : tr(t.busy ? P.typing : P.online); if (this.state.textContent !== s) this.state.textContent = s; this.state.classList.toggle('typing', t.busy); }
  shown(): void { this.count(); this.layout(); }
  hidden(): void { this.layout(); }
  /** The strips are there when it is your turn, and only over her chat. */
  private layout(): void { const on = this.phone.app === 'chat' && this.who === 'lumi' && this.strips.childElementCount > 0, off = this.phone.app === 'chat' && this.who === 'them' && !!this.offer; gone(this.strips, !on || this.up); const own = this.phone.app === 'chat' && this.who === 'noa' && this.mine.childElementCount > 0; gone(this.mine, !own || this.up); this.threads.get('noa')!.el.classList.toggle('two', own); gone(this.nope, !off); if (this.offer) { gone(this.offer, !off); this.armed = 0; this.price(); } this.threads.get('lumi')!.el.classList.toggle('short', on && this.strips.childElementCount > 2); this.threads.get('lumi')!.el.classList.toggle('mid', on && this.strips.childElementCount < 3); }

  step(dt: number): void {
    if (this.armed && (this.armed = Math.max(0, this.armed - dt)) === 0) this.price(); for (const t of this.threads.values()) t.step(dt); this.status(); const L = this.threads.get('lumi')!; if (this.up) { this.through(dt, L); return; }
    if (L.idle && !this.shownStrips && !this.answered) this.offerReplies(); if (this.late2 && L.idle && (this.pause -= dt * (this.g.ui.fast ? 12 : 1)) <= 0) this.late2();
    if (this.talk.length && this.threads.get('noa')!.idle && !this.mine.childElementCount) this.noa();
    // Noa and the stranger write once she has said her first words. They do not wait for your answer.
    if (this.shownStrips || this.answered) { this.later += dt * (this.g.ui.fast ? 12 : 1); if (this.later > 1.6 && !this.offered) { this.offered = true; this.talk = [...this.o.noa]; } if (this.later > 6 && this.o.script.unknown && !this.offer && !this.hungUp) this.stranger(); }
  }
  hurry(): boolean { return this.threads.get(this.who)!.hurry(); }
  /** You stay up. The papers are gone, the two of you write until the clock is ashamed. */
  late(day: number): void { this.up = true; this.select('lumi', true); this.night = 0; this.day = day; const L = this.threads.get('lumi')!; L.flush(); L.el.classList.remove('short', 'mid'); } private up = false; private night = 0; private nights = 0; private day = 0;
  /** It goes differently every time, the way the story tells it: nineteen pictures of one lamp, eleven minutes of dots, or nothing left to say. */
  private through(dt: number, L: Thread): void {
    if ((this.night -= dt) > 0 || this.day === 6) return; const n = this.nights++; if (this.day === 5) { this.night = n % 2 ? 0.8 : 1.2 + rnd(n, 3); L.think(!(n % 2)); return; } if (this.day === 1 && n > 18) return;
    this.night = this.day === 1 ? 0.3 : 0.18 + 0.6 * rnd(n, 9); L.scribble(n, this.day === 1); this.g.snd.sfx(n % 5 === 2 && this.day > 1 ? 'phone_send' : 'phone_get', { vol: 0.16 });
  }
  /** One of the few lines this night is about: a message like every other one, but the scribbling stops for it, and it stays until you have read it. */
  async line(t: T, hand: boolean): Promise<void> { const L = this.threads.get('lumi')!; this.night = Infinity; L.think(false); L.say([t], 'lumi', 0.1, hand, true); await this.g.dir.until(() => L.idle); }
  /** You have read it, and the two of you go on writing. */
  went(): void { this.threads.get('lumi')!.last?.classList.remove('held'); this.night = 0.5; }
  /** Nothing is being typed any more. */
  get calm(): boolean { return this.threads.get('lumi')!.idle; }
  /** Back to the one paper that still lies there. */
  once(): void { this.up = false; this.select('lumi', true); this.late2?.(); }
  /** She has written, and now it is your turn. */
  get asked(): boolean { return this.shownStrips; }
  /** From somebody else back to her. False when you are with her already. */
  home(): boolean { if (this.who === 'lumi') return false; this.select('lumi'); return true; }
  get log(): HTMLElement { return this.threads.get(this.who)!.el; }
  /** Where the keys begin: at your answers, but never on something that costs a week. */
  get start(): HTMLElement { return (this.who === 'them' ? null : this.firstReply()) ?? this.log; }
  firstReply(): HTMLElement | null { if (this.who === 'them') return this.offer; const b = this.who === 'noa' ? this.mine : this.strips; return ready(b) ? b.querySelector<HTMLElement>('button:not([inert])') : null; }

  // ------------------------------------------------------------ your turn
  private offerReplies(): void {
    this.shownStrips = true; this.born = performance.now(); this.o.script.replies.forEach((r, i) => this.strip(r, i)); const b = h('button.ph-onread', { 'data-perch': 'side', onclick: (e: MouseEvent) => { if (!this.early(e)) this.leave(); } }, h('i', { html: svg(74, 44, TICKS('#57a8ff')) }), h('span')); this.strips.append(b); this.live.do(() => { b.lastElementChild!.textContent = tr(P.onRead); skin(b, (w, hh) => bubble(w, hh, 8, INK, { tail: 0, edge: '#3b6fb0' })); }); this.enter(b, 3); this.layout(); this.o.turn?.(true);
  }
  /** They fly in exactly where a finger in a hurry is still tapping. Nobody has read them yet, so nobody has chosen one. */
  private early(e: MouseEvent): boolean { const b = e.currentTarget as HTMLElement; return !this.g.ui.fast && (e.timeStamp - (this.births.get(b) ?? this.born) < 450 || arriving(b)); } private born = 0; private births = new WeakMap<HTMLElement, number>();
  private strip(r: Reply, i: number, then?: () => void): HTMLElement { const b = this.paper(this.strips, r.t, i, () => { this.answer(r, i, b); then?.(); }); return b; }
  private paper(to: HTMLElement, t: T, i: number, send: () => void): HTMLElement { const b = h('button.ph-strip', { 'data-perch': 'end' /* on the left stands the key for the next tab */, onclick: (e: MouseEvent) => { if (!this.early(e)) send(); }, 'data-go': 'reply' }, h('span')); to.append(b); this.births.set(b, performance.now()); this.live.do(() => { b.firstElementChild!.replaceChildren(...whole(tr(t))); settle(b); skin(b, (w, hh) => strip(w, hh, i + 11, '#fff6e4', 6)); }); this.enter(b, i); return b; }
  private enter(b: HTMLElement, i: number): void { b.animate([{ transform: `translate(${i % 2 ? 60 : -60}px, 260px) rotate(${i % 2 ? 9 : -9}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { id: 'in', duration: 300, delay: i * 60, easing: 'cubic-bezier(.2,1.35,.4,1)', fill: 'backwards' }); if (!i) this.g.snd.sfx('page', { vol: 0.5 }); }
  private clearStrips(but?: HTMLElement): void { this.answered = true; this.fall(this.strips, but); this.o.turn?.(false); }
  private fall(from: HTMLElement, but?: HTMLElement): void { for (const [i, e] of [...from.children].entries()) { if (e === but) continue; (e as HTMLElement).inert = true; const a = e.animate([{ transform: 'none' }, { transform: `translate(${wob(i, 3) * 90}px, 420px) rotate(${wob(i, 5) * 24}deg)` }], { duration: 300, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => { e.remove(); this.layout(); }; } }
  /** Your paper flies into the chat and stays there. */
  private answer(r: Reply, i: number, from: HTMLElement): void {
    if (this.answered && this.secondLeft === null) return; const L = this.threads.get('lumi')!; this.clearStrips(from); this.send(L, r.t, from); this.secondLeft = null; this.layout(); this.o.turn?.(false); this.o.onReply(r, i); L.say(r.back, 'lumi', 0.7);
  }
  private send(to: Thread, t: T, from: HTMLElement): void {
    const a = from.getBoundingClientRect(); from.remove(); const row = to.put('you', t), z = this.g.stage.scale, b = row.firstElementChild!.getBoundingClientRect(), dx = (a.left - b.left) / z, dy = (a.top - b.top) / z; row.firstElementChild!.animate([{ transform: this.g.stage.turned ? `translate(${dy}px, ${-dx}px)` : `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.2,.4,1)' });
    this.g.snd.sfx('phone_send'); this.phone.r.kick(10); this.phone.pass(1);
  }
  /** The talk with Noa goes on: what comes next from Noa, or your two papers. They only change what Noa writes back. */
  private noa(): void {
    const n = this.threads.get('noa')!, x = this.talk.shift()!; if (!('you' in x)) { n.say([x], 'noa', 0.1); return; }
    x.you.forEach((y, i) => { const b = this.paper(this.mine, y.t, i, () => { if (b.inert || !b.isConnected) return; this.fall(this.mine, b); this.send(n, y.t, b); this.layout(); n.say(y.back, 'noa', 0.6); this.o.turn?.(false); }); }); this.layout(); if (this.who === 'noa') this.o.turn?.(true);
  }
  private leave(): void { if (this.answered) return; const L = this.threads.get('lumi')!; this.clearStrips(); this.g.snd.sfx('ui_back'); L.seen(); this.o.onRead(); L.say(this.o.script.onRead.back, 'lumi', 1.2); }
  /** Evening 6: after the honest no, one more paper comes and can be sent as well. Not before she has answered: a second tap on the no must never take it back. */
  private secondLeft: Reply | null = null; private late2: (() => void) | null = null; private pause = 0;
  second(r: Reply): Promise<void> { this.pause = 1.3; return new Promise((done) => { this.late2 = () => { this.late2 = null; this.secondLeft = r; this.born = performance.now(); this.strip(r, 0, done).classList.add('second'); this.layout(); this.o.turn?.(true); }; }); }

  // ------------------------------------------------------------ the unknown number
  /** It costs a week, so it takes two taps that belong together. */
  private offer: HTMLElement | null = null; private armed = 0; private at = 0;
  private stranger(): void {
    const u = this.o.script.unknown!, t = this.threads.get('them')!; this.heads.get('them')!.classList.remove('off'); t.say(u.t, 'them', 0.1);
    const b = h('button.ph-offer', { onclick: (e: MouseEvent) => { if (!this.o.canPay()) { this.g.snd.sfx('ui_deny'); b.animate([{ transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'none' }], { duration: 160 }); this.price(); return; } if (!this.armed) { this.armed = 9; this.at = e.timeStamp; this.g.snd.sfx('ui_ok', { rate: 0.7 }); this.price(); return; } if (e.timeStamp - this.at >= NERVOUS) this.o.onOffer(); else this.at = e.timeStamp; } }, h('b'), h('span.cost', null, h('i', { style: { backgroundImage: iconUrl('dust', 120) } }), String(u.cost)), h('small')); this.offer = b; this.phone.over.append(b); this.live.do(() => this.price());
    // Or you say that they have the wrong number. They take that very politely.
    const no = this.paper(this.nope, P.wrong, 1, () => { if (this.hungUp || !no.isConnected) return; this.hungUp = true; this.send(t, P.wrong, no); this.offer = null; b.inert = true; b.animate([{ transform: 'none' }, { transform: 'translate(60px, 460px) rotate(14deg)' }], { duration: 340, easing: 'ease-in', fill: 'forwards' }).onfinish = () => b.remove(); this.layout(); t.say([u.no], 'them', 0.9); this.o.turn?.(false); }); this.layout(); this.count();
  }
  private price(): void { const b = this.offer, can = this.o.canPay(); if (!b) return; if (!can) this.armed = 0; b.classList.toggle('armed', this.armed > 0); b.classList.toggle('poor', !can); b.firstElementChild!.replaceChildren(...whole(tr(this.o.script.unknown!.offer))); b.lastElementChild!.replaceChildren(...(!can ? [tr(P.poor)] : this.armed ? oncemore(this.g) : [])); skin(b, (w, hh) => tag(w, hh)); if (b.offsetHeight) b.style.top = `${916 - b.offsetHeight}px`; /* it grows upwards: below it hangs your other answer */ }
  end(): void { this.strips.remove(); this.mine.remove(); this.nope.remove(); this.offer?.remove(); }
}
/** A paper tag with a hole and a pin through it. */
const tag = (w: number, hh: number): string => sheet(w, hh, 6, { torn: '', fill: '#efece4', ink: 5, amp: 4 }) + ln([[26, 25, 2.4], [w - 28, 24, 2.4], [w - 28, 24, 2.4], [w - 26, hh - 26, 2.4], [w - 26, hh - 26, 2.4], [26, hh - 25, 2.4], [26, hh - 25, 2.4], [26, 25, 2.4]], '#6d6780', 1, 0.2, 1) + ln([[w - 66, -16, 3], [w - 74, 26, 6], [w - 80, 60, 2]], '#8d89a0', 2) + dot(w - 66, 14, 13, INK, 1) + dot(w - 67, 12, 9, LIP, 1);
const copy = (c: HTMLCanvasElement, s: number): HTMLCanvasElement => { const e = document.createElement('canvas'); e.width = e.height = s; e.getContext('2d')!.drawImage(c, 0, 0, s, s); return e; };
/** Nobody. */
const STRANGER = sh([[0, 0], [300, 0], [300, 300], [0, 300]], '#4b4a58', false) + sh([[150, 58], [196, 78], [206, 128], [182, 172], [240, 210], [268, 310], [32, 310], [60, 210], [118, 172], [94, 128], [104, 78]], '#24232e') + ln([[190, 30, 5], [158, 190, 7], [150, 236, 2]], '#b9b7c6', 2) + dot(192, 28, 17, LIP, 3);
/** The strip at the top: a ribbon that hangs lower on the left, where the name stands. Its lower edge lies in its own shadow. */
export function headShape(who: Who, soft: boolean): string {
  const c = who === 'noa' ? '#2f7f86' : who === 'them' ? '#55525f' : soft ? '#241a48' : '#f0498c', p: [number, number][] = [[-14, -10], [798, -10], [796, 118], [700, 128], [560, 124], [420, 138], [300, 156], [210, 164], [90, 158], [-14, 160]], low = p.slice(2);
  return sh(p.map(([x, y]) => [x, y + 14] as [number, number]), INK) + sh(p, c) + path(poly([...low, ...[...low].reverse().map(([x, y], i) => [x, y - 13 - 7 * rnd(i, 5)])]), tone(c)) + (soft ? '' : ln([[236, 142, 1], [330, 132, 6], [430, 118, 2]], tone(c, -0.5), 3) + ln([[560, 110, 1], [650, 112, 5], [730, 104, 1]], tone(c, -0.5), 5)) + hatch(660, 50, 130, 74, 11, 4, tone(c), 7, 0.9) + hatch(20, 96, 120, 58, 8, 7, tone(c), 7, 0.9);
}
/** The frame of a profile picture. She keeps adding to hers. */
export function frame(w: Who, level: number, soft: boolean): string {
  const c = w === 'lumi' ? (soft ? '#dfe5c8' : PINK) : w === 'noa' ? '#ffc861' : '#77758a'; const o = blobPts(110, 118, 94, 3, 14, 0.035), i = blobPts(110, 118, 79, 5, 12, 0.03); let s = path(poly(o) + poly([...i].reverse()), INK, 'fill-rule="evenodd"') + path(poly(blobPts(110, 118, 89, 3, 14, 0.035)) + poly([...i].reverse()), c, 'fill-rule="evenodd"') + ln(ring(110, 118, 79, 79, 5, 4, 6.5), INK, 2);
  if (w !== 'lumi' || soft) return s; if (level > 2) s += grp(heart(LIP, 3, 8), 'translate(186 190) rotate(14) scale(.62)'); if (level > 1) s = grp(feeler(-1, LIP, 2), 'translate(70 44) rotate(-30) scale(.6)') + grp(feeler(1, LIP, 4), 'translate(150 42) rotate(28) scale(.6)') + s; if (level > 3) s += grp(heart(PINK, 5, 8), 'translate(32 184) rotate(-20) scale(.5)') + grp(heart('#ff9cc4', 6, 9), 'translate(18 70) rotate(-34) scale(.36)'); return s;
}
/** Behind the messages. Hers: hearts, lamps and moths in the same pink, by a hand that could not stop. Noa's: buses, cups and question marks. The unknown number has hung up a collection, in rows, each with its label. */
export function wallpaper(who: Who, soft: boolean): string {
  if (who === 'them') { const c = '#403d4d', d = '#383544'; return uri(196, 196, sh([[-9, -9], [205, -9], [205, 205], [-9, 205]], '#2d2a37', false) + grp(MOTH(c) + ln([[1, -46, 2], [0, -6, 4]], '#5b576c', 2) + dot(1, -48, 5, '#6a657d', 2), 'translate(98 84) scale(1.25)') + ln([[66, 146, 3], [98, 147, 4], [130, 146, 3]], d, 3) + ln([[78, 158, 3], [98, 159, 4], [116, 158, 2]], d, 4) + ln([[4, 0, 3], [3, 98, 5], [4, 196, 3]], d, 5) + ln([[0, 186, 3], [98, 187, 5], [196, 186, 3]], d, 6)); }
  const S = 392, c = who === 'noa' ? '#317b80' : soft ? '#2c2158' : '#ea7dab', back = who === 'noa' ? '#3b8c8f' : soft ? '#1a1238' : '#f596bd', bulb = ln([[-8, -26, 4], [-9, -14, 4], [-22, 4, 5], [-14, 24, 5], [12, 25, 5], [21, 4, 5], [9, -14, 4], [8, -27, 4], [-8, -26, 4]], c, 2) + ln([[-7, 2, 3], [0, 10, 3], [7, 1, 3]], c), moth = MOTH(c), hrt = path(pen([...heartPts, heartPts[0]].map((p) => [p[0], p[1], 7] as const), 2, 0.7), c), moon = ln([[8, -24, 3], [-18, -14, 5], [-20, 12, 5], [6, 24, 3], [-4, 2, 3], [8, -24, 2]], c);
  const bus = ln([[-34, 14, 3], [-36, -14, 5], [-24, -22, 5], [22, -23, 5], [35, -8, 5], [36, 14, 5], [-34, 15, 3]], c, 2) + dot(-18, 17, 8, c, 2) + dot(19, 17, 8, c, 3) + ln([[-24, -12, 4], [-8, -13, 4]], c) + ln([[4, -13, 4], [20, -12, 4]], c, 4), cup = ln([[-20, -14, 4], [-16, 20, 5], [12, 21, 5], [17, -15, 5], [-20, -13, 3]], c, 3) + ln([[17, -8, 3], [30, -4, 5], [26, 10, 5], [14, 11, 3]], c, 4) + ln([[-8, -24, 2], [-4, -32, 4], [-8, -40, 2]], c, 5) + ln([[5, -24, 2], [9, -33, 4], [4, -42, 2]], c, 6), ask = ln([[-14, -14, 4], [-8, -28, 6], [10, -28, 6], [14, -12, 6], [0, 2, 6], [0, 14, 4]], c, 7) + dot(0, 27, 4.5, c, 2);
  const it = who === 'noa' ? [bus, ask, cup, ask, bus, cup] : soft ? [moon, dot(0, 0, 5, c), moon, dot(0, 0, 4, c), dot(0, 0, 6, c), dot(0, 0, 3, c)] : [hrt, bulb, moth, hrt, bulb, moth]; const spot = [[70, 66], [252, 40], [342, 176], [164, 190], [52, 300], [268, 322]]; let s = sh([[-9, -9], [S + 9, -9], [S + 9, S + 9], [-9, S + 9]], back, false); spot.forEach(([x, y], i) => { s += grp(it[i], `translate(${x} ${y}) rotate(${Math.round(wob(i, 9) * 30)}) scale(${(0.76 + 0.34 * rnd(i, 4)).toFixed(2)})`); }); return uri(S, S, s);
}
const MOTH = (c: string): string => ln([[0, -12, 4], [0, 18, 5]], c) + ln([[0, -6, 3], [-26, -20, 5], [-32, 2, 5], [0, 6, 3]], c, 2) + ln([[0, -6, 3], [26, -20, 5], [32, 2, 5], [0, 6, 3]], c, 3) + ln([[0, 6, 3], [-20, 22, 4], [-6, 24, 4]], c) + ln([[0, 6, 3], [20, 22, 4], [6, 24, 4]], c);
export { clear, iconUrl };
