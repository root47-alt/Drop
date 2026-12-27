import { iconUrl } from '../../art/icons.ts';
import { items } from '../../content/index.ts';
import type { BulbId, RuleId, T } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import { clamp } from '../../engine/ease.ts';
import { tr } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { MAX_TRICKS, SOCKETS, glare, lights, type Bulb } from '../../game/run.ts';
import { snug, whole } from '../../ui/loud.ts';
import { P } from '../../ui/strings_phone.ts';
import { actingFor } from '../../game/talk.ts';
import { trickText } from '../hud.ts';
import { INK, PINK, dot, g as grp, lined, ln, outline, pen, ring, path, sh, sheet, svg, tape, wob, type Sheet } from './draw.ts';
import { blotch, box, oncemore, skin, type Live } from './shell.ts';
import { wareUrl } from './gifts.ts';
import { pocket } from './things.ts';

/** Beside the phone: what you have, and the one decision of the evening on torn papers. The first click lifts a paper, the second one means it. Everything you have says what it is when you point at it. */
export interface Plan { id: string; title: T; /** What you get. */ gain: () => T; /** The small picture in front of it. */ mark?: () => string; /** Why it is something else than usual. It hears how many sockets are still going to light up by themselves. */ note?: (waiting: number) => string | null; /** What it does to the two of you. */ why: T; warn?: () => string | null; /** The warning takes the place of `why`: there is no room for both. */ instead?: boolean; draw: string; /** Tape, holes, stains: drawn over the paper in its own size. */ extra?: string; paper: Sheet; at: { x: number; y: number; r: number; w: number; h: number }; /** The drawing sits left or right. */ left?: boolean }
/** What one more light would do to her: she needs light to act. Nothing to say while it changes nothing, or before you know the rule. */
export function moreActs(g: Game, kind: BulbId = 'warm'): string | null { const r = g.run!, was = glare(r), n = glare({ ...r, bulbs: [...r.bulbs, { kind, on: true }] }), k = actingFor(n); return (!r.endless && (r.night < 2 || r.night > 4)) || k <= actingFor(was) ? null : g.tr(P.acts[k - 1], { n }); }
export class Plans {
  readonly el = h('div.ph-side'); private bulbs: HTMLElement[] = []; private dust = h('div.ph-dust.hit', null, h('i', { style: { backgroundImage: iconUrl('dust', 140) } }), h('b')); private pockets = h('div.ph-pockets'); private string = h('div.ph-string'); private papers = new Map<string, HTMLElement>(); private armed = ''; private lead = h('div.ph-lead'); chosen = ''; private time = 0;
  /** Sockets that somebody has filled since last night, and what was in them before. They light up one after the other, as soon as `light` is called. */
  private held = new Map<number, Bulb | undefined>(); private due = Infinity; private tip = h('div.ph-tip.off'); /** What the small paper is about, and how long a finger gets to read it. */ private about: HTMLElement | null = null; /** Writes it once more: a bulb may light up while you read how many there are. */ private retell: (() => boolean) | null = null; private stay = 0; private kept = '';
  constructor(readonly g: Game, live: Live, readonly plans: Plan[], lead: () => string[], rules: readonly RuleId[] = [], filled: readonly (Bulb | undefined | null)[] = []) {
    // Before the second evening there are no tricks, so there is nothing to ask about yet.
    const r = g.run!; if (r.night < 2 && !r.tricks.length && !r.endless && !r.again) this.el.classList.add('bare');
    this.string.innerHTML = svg(850, 150, cord()); for (let i = 0; i < SOCKETS; i++) { const [x, y] = socket(i), b = h('i.bulb.hit', { style: { left: `${x - 42}px`, top: `${y - 6}px` } }, h('i.glow'), h('i.pic')); if (!i) b.append(h('i.shade', { html: svg(110, 70, SHADE) })); this.bulbs.push(b); this.string.append(b); }
    filled.forEach((old, i) => { if (old !== null) this.held.set(i, old); }); this.string.dataset.clear = this.held.size ? '1' : '2'; this.el.append(this.string, this.dust, this.pockets, this.lead, this.tip); this.hint(this.dust, () => [tr(P.dust), tr(P.dustTip)]); this.bulbs.forEach((b, i) => this.hint(b, () => this.bulb(i))); live.do(() => { const [big, small] = lead(); this.lead.replaceChildren(h('b', null, big), ...(small ? [h('small', null, small)] : [])); skin(this.lead, (w, hh) => tape(w, hh, 4, '#ff9cc4')); }); rules.forEach((id, i) => this.rule(id, i, live)); for (const p of plans) this.paper(p, live); this.refresh(true);
  }
  /** Insomnia: what already hangs on the wall, so that you know what you are buying for. */
  private rule(id: RuleId, i: number, live: Live): void { const b = h('div.ph-rule', { style: { left: `${20 + (i % 2) * 404 + 8 * wob(i, 2)}px`, top: `${236 + (i >> 1) * 236 + 14 * wob(i, 5)}px`, transform: `rotate(${(2.6 * wob(i, 7)).toFixed(1)}deg)` } }, h('i', { style: { backgroundImage: iconUrl(id, 200) } }), h('span')); this.el.append(b); live.do(() => { b.lastElementChild!.textContent = tr(items.rules[id].name); skin(b, (w, hh) => sheet(w, hh, i + 51, { torn: 'b', fill: ['#fff6e4', '#e7dcff', '#fff0bf', '#ffd3e2'][i % 4], ink: 5, amp: 7 }) + grp(tape(120, 40, i + 2, '#dfe5c8', 'bars'), `translate(${w / 2 - 60} -14) rotate(${3 * wob(i, 9)})`)); }); }
  private paper(p: Plan, live: Live): void {
    const { x, y, r, w, h: hh } = p.at, b = h('button.ph-plan', { onclick: () => this.tap(p), onpick: () => { if (this.armed && this.armed !== p.id) this.arm(''); }, 'data-go': p.id, style: { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${hh}px` } }, h('div.skin', { html: svg(w, hh, sheet(w, hh, p.id.length * 3 + 5, p.paper)) }), h('div.mark', { html: svg(w, hh, MARK(w, hh)) }), h('div.pic', { html: svg(300, 260, grp(p.draw, 'translate(150 130)')) }), h('div.extra', { html: svg(w, hh, p.extra ?? '') }), h('div.tx', null, h('div.t'), h('div.e'), h('div.y'), h('div.y.warn')), h('div.shade', { html: svg(w, hh, path(outline(w, hh, p.id.length * 3 + 5, p.paper), '#1c0f38', 'opacity=".66"')) }), h('div.go', null, h('span'))); b.style.setProperty('--r', `${r}deg`); if (p.left) b.classList.add('left'); this.papers.set(p.id, b); this.el.append(b);
    live.do(() => { b.querySelector('.t')!.textContent = tr(p.title); b.querySelector('.y')!.replaceChildren(...whole(tr(p.why))); this.gains(); b.querySelector('.go span')!.replaceChildren(...oncemore(this.g)); if (b.isConnected) this.fit(b, hh); });
  }
  /** The next paper covers the lower edge. A longer translation gives way: first the sentences, then the title, and then all of it moves up a little. */
  private fit(b: HTMLElement, hh: number): void { const tx = b.querySelector<HTMLElement>('.tx')!, all = [['.warn', 34], ['.y', 34], ['.t', 48]] as const, part = (k: string): HTMLElement => b.querySelector<HTMLElement>(k)!; for (const [k] of all) part(k).style.fontSize = ''; for (const [k, least] of all) snug(part(k), hh - 60, Infinity, least, tx); tx.style.top = `${30 - clamp(tx.offsetHeight - (hh - 78), 0, 16)}px`; }
  /** A small paper about what you point at, with the mouse, with keys or with a finger. */
  private hint(e: HTMLElement, what: () => [string, string] | null): void {
    const write = (): boolean => { const x = this.chosen ? null : what(); if (!x) return false; this.tip.replaceChildren(h('b', null, x[0]), h('span', null, ...whole(x[1]))); this.tip.classList.remove('off'); skin(this.tip, (w, hh) => sheet(w, hh, 23, { torn: 'b', fill: '#fff6e4', ink: 5, amp: 7 })); return true; };
    const show = (): void => { if (!write()) return; this.about = e; this.retell = write; this.stay = 5; this.tip.animate([{ transform: 'translateY(-14px) rotate(-1.4deg)' }, { transform: 'none' }], { duration: 160, easing: 'cubic-bezier(.2,1.6,.4,1)' }); };
    e.addEventListener('pick', show); e.addEventListener('click', () => { if (this.about !== e) show(); e.animate([{ transform: 'rotate(-9deg)' }, { transform: 'rotate(7deg)' }, { transform: 'none' }], { duration: 220 }); });
  }
  /** What hangs there. The plain ones are your lights, all together. */
  private bulb(i: number): [string, string] | null { const r = this.g.run!, see = (k: number): Bulb | undefined => (this.held.has(k) ? this.held.get(k) : r.bulbs[k]), b = see(i), n = lights({ ...r, bulbs: r.bulbs.map((x, k) => see(k) ?? { ...x, on: false }) }); return !b ? null : !b.on ? [tr(P.out), tr(P.outTip)] : b.kind === 'warm' ? [tr(n > 1 ? P.lit : P.lit1, { n }), tr(P.litTip)] : [tr(items.bulbs[b.kind].name), tr(items.bulbs[b.kind].rule)]; }
  private gains(): void { for (const p of this.plans) { const e = this.papers.get(p.id)?.querySelector('.e'); if (e) { const n = p.note?.(this.held.size); e.replaceChildren(...(p.mark ? [h('i', { html: p.mark() })] : []), tr(p.gain()), ...(n ? [h('small', null, n)] : [])); } const w = this.papers.get(p.id)?.querySelector('.warn'); if (w) { w.textContent = p.warn?.() ?? ''; w.previousElementSibling!.classList.toggle('off', !!p.instead && !!w.textContent); } } }
  private tap(p: Plan): void { if (this.chosen) return; if (this.armed !== p.id) { this.arm(p.id); return; } if (this.time < 0.24 && !this.g.ui.fast) return; /* the second half of a double click: nobody has read the stamp yet */ this.chosen = p.id; this.tip.classList.add('off'); this.g.snd.sfx('stamp'); }
  /** One paper is in your hand, the others step back. */
  arm(id: string): void { this.armed = id; this.time = 0; if (id) this.g.snd.sfx('page'); for (const [k, b] of this.papers) { const on = k === id; b.classList.toggle('armed', on); b.classList.toggle('dim', !!id && !on); b.toggleAttribute('data-go', !id || on); if (!id || on) b.dataset.go = k; if (on) { b.querySelector('.go span')!.replaceChildren(...oncemore(this.g)); skin(b.querySelector<HTMLElement>('.go')!, (w, hh) => GO(w, hh)); } } }
  get holding(): boolean { return !!this.armed; }
  /** The refilled sockets light up now. */
  light(): void { this.due = Math.min(this.due, 0.1); }
  /** For keys: the string, what is in your pockets, and the papers, from top to bottom. */
  rows(): HTMLElement[][] { return [this.bulbs, [this.dust, ...(this.pockets.children as unknown as HTMLElement[])], ...[...this.papers.values()].map((e) => [e])].map((l) => l.filter((e) => e.matches('.hit, button'))); /* an empty socket has nothing to say */ }
  step(dt: number): void {
    if (this.about && !this.about.classList.contains('sel') && (this.g.input.mode !== 'touch' || (this.stay -= dt) <= 0)) { this.about = null; this.tip.classList.add('off'); }
    if (this.armed && !this.chosen && (this.time += dt) > 9) this.arm(''); if (this.held.size && !this.chosen && (this.due -= dt) <= 0) { const i = Math.min(...this.held.keys()); this.held.delete(i); this.due = 0.17; this.g.snd.sfx('bulb_on', { vol: 0.3, rate: 0.94 + 0.05 * i }); this.refresh(); if (!this.held.size) this.string.dataset.clear = '2'; }
  }
  /** Copies lights, dust and tricks from the run. */
  refresh(quiet = false): void {
    const r = this.g.run!; this.bulbs.forEach((b, i) => { const s = this.held.has(i) ? this.held.get(i) : r.bulbs[i], was = b.dataset.k ?? '', k = s ? `${s.kind}${s.on ? 1 : 0}` : ''; if (k === was && !quiet) return; b.dataset.k = k; b.classList.toggle('on', !!s?.on); b.classList.toggle('none', !s); b.classList.toggle('hit', !!s); b.querySelector<HTMLElement>('.pic')!.style.backgroundImage = s ? wareUrl(s.kind, s.on) : ''; b.style.setProperty('--c', s ? HUE[s.kind] : '#000'); if (!quiet && s?.on) b.animate([{ transform: 'rotate(-26deg) scale(1.5)' }, { transform: 'rotate(18deg) scale(1.12)' }, { transform: 'rotate(-8deg)' }, { transform: 'none' }], { duration: 700, easing: 'ease-out' }); });
    const n = this.dust.lastElementChild!; if (n.textContent !== String(r.dust)) { n.textContent = String(r.dust); if (!quiet) this.dust.animate([{ transform: 'scale(1.35) rotate(-6deg)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,1.7,.4,1)' }); }
    const now = r.tricks.join(), had = this.kept ? this.kept.split(',').length : 0; if (now !== this.kept || quiet) {
      this.kept = now; this.pockets.replaceChildren(...Array.from({ length: MAX_TRICKS }, (_, i) => { const t = r.tricks[i], e = h(`i${t ? '.has.hit' : ''}`, null, t ? h('i.pic', { style: { backgroundImage: wareUrl(t) } }) : null, h('i.rim', { html: svg(90, 100, pocket(i, !!t)) })); if (t) this.hint(e, () => [tr(items.tricks[t].name), trickText(this.g, t)]); return e; }));
      if (!quiet && r.tricks.length > had) this.pockets.children[r.tricks.length - 1]?.animate([{ transform: 'scale(1.7) rotate(18deg)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,1.7,.4,1)' });
    } this.gains(); if (this.about?.isConnected) this.retell?.();
  }
  /** Where a bought thing lands. */
  target(kind: 'bulb' | 'trick', i: number): HTMLElement { return kind === 'bulb' ? this.bulbs[i] : (this.pockets.children[i] as HTMLElement); }
  /** The chosen paper goes into your pocket, the rest falls off the desk. */
  go(): void { const i0 = [...this.papers.keys()].indexOf(this.chosen); [...this.papers.values()].forEach((b, i) => { b.inert = true; const c = getComputedStyle(b).transform, m = c === 'none' ? '' : c; if (i === i0) b.animate([{ transform: m || 'none' }, { transform: `${m} scale(1.12) rotate(-3deg)`, offset: 0.35 }, { transform: `${m} translate(-420px, 500px) rotate(-26deg) scale(.5)`, opacity: 0 }], { duration: 620, easing: 'ease-in', fill: 'forwards' }); else b.animate([{ transform: m || 'none' }, { transform: `${m} translate(${wob(i, 4) * 160 + 120}px, 1000px) rotate(${wob(i, 7) * 40}deg)` }], { duration: 480 + i * 60, easing: 'ease-in', fill: 'forwards' }); }); for (const e of [this.string, this.dust, this.pockets, this.lead, ...this.el.querySelectorAll('.ph-rule')]) e.animate([{ translate: '0 0' }, { translate: '0 -760px' }], { duration: 420, easing: 'ease-in', fill: 'forwards' }); }
  enter(): void { [...this.papers.values()].forEach((b, i) => b.animate([{ transform: `translate(${900 + i * 60}px, ${60 - i * 40}px) rotate(${14 - i * 9}deg)` }, { transform: `rotate(${this.plans[i].at.r}deg)` }], { duration: 420, delay: (this.plans.length > 1 ? 420 : 120) + i * 120, easing: 'cubic-bezier(.2,1.25,.4,1)', fill: 'backwards' })); for (const [i, e] of [this.string, this.lead, this.dust, this.pockets, ...this.el.querySelectorAll('.ph-rule')].entries()) e.animate([{ translate: '0 -760px' }, { translate: '0 0' }], { duration: 420, delay: i * 50, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'backwards' }); }
  first(): HTMLElement | undefined { return this.papers.get(this.plans[0].id); }
}
const HUE = { warm: '#ffb35c', rose: '#ff5c99', mint: '#73ffad', violet: '#9e73ff', night: '#5999ff', gold: '#ffbd1a', moon: '#ccdbff' } as const;
const socket = (i: number): [number, number] => [58 + i * 105, 12 + 15 * Math.sin(((i + 0.5) / SOCKETS) * 3.1416) + (i % 2 ? 6 : 0)];
/** The same string that hangs over the table, laid out straight. */
function cord(): string { const p = Array.from({ length: SOCKETS }, (_, i) => socket(i)); let s = ln([[-20, 4, 6], ...p.map(([x, y], i) => [x, y, 6 + (i % 3)] as [number, number, number]), [870, 0, 6]], INK, 3) + ln([[-20, 1, 1.4], ...p.map(([x, y]) => [x, y - 3, 1.8] as [number, number, number]), [870, -3, 1.2]], '#6a4aa0', 3); p.forEach(([x, y], i) => { s += lined([[x - 15, y - 3], [x + 14, y - 4], [x + 17, y + 23], [x - 17, y + 24]], '#2b2440', 6, i + 2, { smooth: false }); }); return s; }
const SHADE = lined([[34, 6], [78, 5], [104, 56], [8, 58]], '#f0709f', 7, 3, { smooth: false }) + sh([[36, 9], [50, 9], [36, 54], [14, 54]], '#ff9dc0', false) + [18, 38, 58, 78, 96].map((x, i) => ln([[x, 57, 3], [x + 1, 68, 4]], '#ffd0e0', i, 0.5, 2)).join('');
/** A pink scribble around the paper you hold. */
const MARK = (w: number, hh: number): string => path(pen(ring(w / 2, hh / 2, w * 0.515, hh * 0.56, 15, 4, 12.2, -2.2), 3, 1.4), PINK) + dot(0, 0, 0.1);
const GO = (w: number, hh: number): string => { const p: [number, number][] = [[10, 16], [w * 0.4, 8], [w - 16, 12], [w - 8, hh * 0.5], [w - 18, hh - 14], [w * 0.5, hh - 9], [14, hh - 12], [6, hh * 0.45]]; return sh(p.map(([x, y]) => [x + 5, y + 7] as [number, number]), INK) + lined(p, PINK, 6, 4); };
/** Small pictures of what you get: a trick is a surprise, dust glitters, a bulb is a bulb. */
export const GAIN = {
  trick: (): string => svg(60, 60, blotTo(30, 27, '#fff') + ln([[20, 23, 4], [24, 13, 6], [36, 13, 7], [38, 25, 6], [30, 33, 6], [30, 39, 4]], INK, 2) + dot(30, 47, 4, INK, 1)),
  dust: (): string => svg(60, 60, [[24, 32, 1], [44, 16, 0.55], [47, 44, 0.42]].map(([x, y, k], i) => grp(lined([[0, -24], [5, -5], [22, 0], [5, 5], [0, 24], [-5, 5], [-22, 0], [-5, -5]], '#cfe7a0', 5, i + 2, { smooth: false }), `translate(${x} ${y}) scale(${k})`)).join('')),
  light: (): string => svg(60, 60, lined([[22, 14], [22, 20], [10, 32], [14, 48], [30, 55], [46, 48], [50, 32], [38, 20], [38, 14]], '#ffc861', 5, 3) + lined([[21, 3], [39, 2], [40, 17], [20, 18]], '#5a4b7e', 4, 2, { smooth: false }) + ln([[24, 30, 2], [27, 42, 3], [30, 33, 2.4], [34, 42, 3], [36, 30, 2]], '#d8701e', 2, 0.4, 1)),
};
const blotTo = (c: number, r: number, fill: string): string => blotch(c, r, 3, fill);
export { box };
