import type { EveningScript, Post, T } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import { damp } from '../../engine/ease.ts';
import { getLang, tr } from '../../engine/i18n.ts';
import { glue } from '../../engine/words.ts';
import type { Game } from '../../game.ts';
import type { Part } from '../../game/talk.ts';
import { loud, whole } from '../../ui/loud.ts';
import { scroller } from '../../ui/nav.ts';
import { P } from '../../ui/strings_phone.ts';
import { pace } from '../../ui/ui.ts';
import { BLUSH, CREAM, INK, LIP, MINT, PINK, WARM, blobPts, dot, g as grp, heartPts, lined, ln, path, pen, poly, ring, rnd, sh, shade, sheet, svg, tape, tone, uri, wob } from './draw.ts';
import { bare, drawn, skin, type App, type Live, type Phone } from './shell.ts';
import { feeler, heart, kiss, starSticker } from './things.ts';

/** Her two accounts. The loud one is a wall of stickers, the quiet one is a page in the dark that opens line by line. */
const picture = (name: string): HTMLImageElement => h('img', { src: `art/post/${name}.webp`, alt: '', draggable: false });
const place = (live: Live, at: T): HTMLElement => { const e = h('div.at', null, h('i', { html: svg(40, 48, lined([[20, 44], [6, 22], [8, 8], [20, 3], [33, 9], [34, 22]], PINK, 5, 3) + dot(20, 18, 5, CREAM)) }), h('span')); live.do(() => { e.lastElementChild!.textContent = tr(at); }); return e; };

// ---------------------------------------------------------------- @lumi.glows
export class Glows implements App {
  readonly id = 'glows'; readonly el = h('div'); private likes = 0;
  constructor(readonly g: Game, readonly phone: Phone, live: Live, e: EveningScript, face: HTMLCanvasElement) {
    this.el.style.backgroundImage = rays(e.day > 5); const pic = document.createElement('canvas'); pic.width = pic.height = 200; pic.getContext('2d')!.drawImage(face, 0, 0, 200, 200);
    this.el.append(h('div.top', null, h('div.me', null, pic, h('i', { html: svg(170, 170, ringOf(e.day > 5)) })), h('div.nm', null, 'lumi.glows'), e.day > 5 ? null : drawn(784, 190, sparkles(), 'spark')));
    // The sixth evening: she has nothing to announce. The wall is still pink, and there is nobody on it.
    if (e.day > 5) { const n = h('div.none'); live.do(() => { n.textContent = tr(e.glows[0].t); }); this.el.append(n, drawn(420, 300, grp(ln([[40, 40, 3], [180, 46, 6], [372, 34, 3]], '#c98fab', 2) + ln([[60, 250, 2], [220, 256, 5], [350, 244, 2]], '#c98fab', 3) + grp(kiss('#e7a5c0', 4), 'translate(210 150) rotate(-10) scale(1.7)')), 'empty')); return; }
    e.glows.forEach((p, i) => this.post(p, i, `d${e.day}${'ab'[i]}`, live)); phone.badge('glows', e.glows.length);
  }
  private post(p: Post, i: number, pic: string, live: Live): void {
    const like = h('span'), say = h('p'), b = h('button.ph-post', { onclick: () => this.like(b, i) }, h('div.shot', { html: svg(350, 372, sheet(350, 372, i + 31, { torn: '', fill: '#fffaf2', ink: 7, amp: 5 })) }, picture(pic), h('i.tape', { html: svg(170, 52, tape(170, 52, i + 3, i ? '#ffd873' : '#ff9cc4', i ? 'bars' : 'dots')) })), h('div.txt', null, say, p.at ? place(live, p.at) : null, h('div.by', null, h('i', { html: svg(60, 56, grp(heart(LIP, 3, 9), 'translate(30 28) scale(.56)')) }), like))); b.classList.add(i % 2 ? 'r' : 'l'); this.el.append(b);
    const x = b.querySelector<HTMLElement>('.txt')!;
    // A long text starts higher, so that nothing covers who likes it.
    live.do(() => { say.replaceChildren(...loud(p.t)); like.textContent = tr(P.liked); x.style.top = `${Math.max(2, (i ? 30 : 40) - Math.max(0, x.offsetHeight - 318))}px`; skin(x, (w, hh) => sheet(w, hh, i + 41, { torn: i ? 'l' : 'r', fill: '#fff6e4', ink: 5, amp: 7, shadow: 0.7 })); });
  }
  /** Hearts by nobody. She adds one herself, at once. */
  private like(b: HTMLElement, i: number): void {
    const s = drawn(120, 120, grp(kiss(LIP, ++this.likes), 'translate(60 60) scale(.92)'), 'like'); s.style.left = `${(i ? 420 : 40) + rnd(this.likes, 2) * 200}px`; s.style.top = `${30 + rnd(this.likes, 5) * 200}px`; const r = wob(this.likes, 8) * 30; s.style.transform = `rotate(${r}deg)`; b.append(s); s.animate([{ transform: `rotate(${r - 20}deg) scale(2.2)`, opacity: 0 }, { transform: `rotate(${r}deg) scale(.9)`, opacity: 1, offset: 0.6 }, { transform: `rotate(${r}deg)` }], { duration: 230 }); this.g.snd.sfx('bulb_kiss', { vol: 0.5, rate: 1 + this.likes * 0.03 }); if (b.querySelectorAll('.like').length > 6) b.querySelector('.like')!.remove();
  }
}
const ringOf = (soft: boolean): string => path(poly(blobPts(85, 85, 80, 3, 14, 0.03)) + poly([...blobPts(85, 85, 66, 5, 12, 0.03)].reverse()), INK, 'fill-rule="evenodd"') + path(poly(blobPts(85, 85, 75, 3, 14, 0.03)) + poly([...blobPts(85, 85, 66, 5, 12, 0.03)].reverse()), soft ? '#e7a5c0' : WARM, 'fill-rule="evenodd"');
const sparkles = (): string => grp(starSticker(WARM, 1), 'translate(706 132) rotate(14) scale(.7)') + [[640, 40, 1], [560, 168, 0.6], [196, 28, 0.7], [742, 40, 0.5]].map(([x, y, k], i) => grp(sh([[0, -26], [5, -5], [24, 0], [5, 5], [0, 26], [-5, 5], [-24, 0], [-5, -5]], i % 2 ? '#fff' : WARM, false), `translate(${x} ${y}) scale(${k})`)).join('') + grp(heart('#fff', 2, 9), 'translate(604 128) rotate(-16) scale(.5)');
/** Pink on pink, straight out of a magazine for lamps. */
function rays(soft: boolean): string { const a = soft ? '#f3bdd1' : '#ff4f95', b = soft ? '#eeb0c8' : '#ff78ae'; let s = sh([[0, 0], [788, 0], [788, 1200], [0, 1200]], a, false); for (let i = 0; i < 15; i++) { const t = (i / 15) * 6.283 + 0.1 * wob(i, 2), u = t + 0.2 + 0.05 * wob(i, 5); s += path(`M392 420L${(392 + Math.cos(t) * 1100).toFixed(0)} ${(420 + Math.sin(t) * 1100).toFixed(0)}L${(392 + Math.cos(u) * 1100).toFixed(0)} ${(420 + Math.sin(u) * 1100).toFixed(0)}Z`, b); } if (!soft) for (let i = 0; i < 8; i++) s += grp(path(pen([...heartPts, heartPts[0]].map((p) => [p[0], p[1], 9] as const), i, 0.8), '#ffb0cf'), `translate(${(60 + rnd(i, 3) * 670).toFixed(0)} ${(250 + i * 86).toFixed(0)}) rotate(${(wob(i, 4) * 40).toFixed(0)}) scale(${(0.4 + rnd(i, 6) * 0.5).toFixed(2)})`); return uri(788, 1200, s); }

// ---------------------------------------------------------------- @nolights
interface Shut { trust: number; post: Post; el: HTMLElement; open: boolean }
export class NoLights implements App {
  readonly id = 'nolights'; readonly el = h('div'); private list = h('div.ph-notes.hit'); private inner = h('div.in'); private shuts: Shut[] = []; private writing: { cs: HTMLElement[]; n: number; at: number } | null = null; private chain = h('div.ph-chain'); /** Posts you have not read yet. */ private fresh = 0; /** Locks you know about: they can be opened, and the tab has said so. */ private told = new Set<Shut>(); private goal: number | null = null;
  constructor(readonly g: Game, readonly phone: Phone, readonly live: Live, readonly e: EveningScript, readonly part: Part, readonly trust: () => number) {
    const fol = h('span'); live.do(() => { fol.textContent = tr(P.follower); }); this.el.append(drawn(788, 1200, dark()), h('div.top', null, h('div.nm', null, '@nolights'), h('div.fol', null, h('i', { html: svg(44, 44, grp(ln([[-14, 16, 3], [-10, 2, 6], [0, -2, 6], [10, 2, 6], [14, 16, 3]], MINT, 2) + dot(0, -12, 8, MINT, 2), 'translate(22 22)')) }), fol)), this.chain, this.list); this.list.append(this.inner); scroller(g, this.list); this.chain.addEventListener('click', () => this.rattle());
    const down = h('i.ph-below', { html: svg(90, 60, ln([[14, 14, 5], [45, 44, 10], [77, 12, 4]], INK, 3, 1) + ln([[16, 14, 3], [45, 42, 6], [75, 13, 2]], MINT, 3, 1)) }); down.addEventListener('click', () => { g.snd.sfx('ui_move'); this.list.scrollBy({ top: 420, behavior: 'smooth' }); }); this.el.append(down);
    // What she trained comes first: it is the only line here that wins hands, and a stranger reads one line.
    if (e.practised) this.post(e.practised[part as 'eyes'], '', part); e.nolights.forEach((p, i) => this.post(p, e.day === 3 && i === 1 ? 'd3c' : e.day === 6 && i === 2 ? 'd6a' : '')); for (const s of e.secret ?? []) this.shut(s.trust, s.post); this.fresh = this.inner.querySelectorAll('.ph-line').length; this.draw();
  }
  private post(p: Post, pic = '', part?: Part, top = false): HTMLElement {
    const say = h('p'), el = h(`div.ph-line${part ? '.part' : pic ? '.has' : ''}`, null, part ? h('i.doodle', { html: svg(150, 150, grp(PRACTICE[part as 'eyes'](), 'translate(75 75)')) }) : null, h('div.tx', null, pic ? h('div.pic', { html: svg(230, 246, print()) }, picture(pic)) : null, say, p.at ? h('small') : null)); this.live.do(() => { say.replaceChildren(...whole(bare(p.t))); const at = el.querySelector('small'); if (at && p.at) at.textContent = `@ ${tr(p.at)}`; });
    if (top) this.inner.prepend(el); else this.inner.append(el); return el;
  }
  /** What she says about you while you chat ends up here as well. */
  note(t: T): void { const el = this.post({ t }, '', undefined, true); el.classList.add('new'); if (this.phone.app !== 'nolights') this.phone.badge('nolights', ++this.fresh); else { /* you are looking at it: the page goes up to the new line */ this.g.snd.sfx('phone_post'); this.goal = 0; } }
  private shut(trust: number, post: Post): void { const el = h('button.ph-shut', { 'data-perch': 'right' }, h('i.lock'), h('div.bar'), h('small')); const s: Shut = { trust, post, el, open: false }; el.addEventListener('click', () => this.tap(s)); this.shuts.push(s); this.inner.append(el); this.live.do(() => this.paint(s)); }
  private paint(s: Shut): void {
    if (s.open) return; const n = this.trust(), can = n >= s.trust, left = Math.ceil(s.trust) - Math.floor(n), first = this.shuts.find((x) => !x.open && n < x.trust) === s; s.el.classList.toggle('can', can); s.el.toggleAttribute('data-go', can); if (can) s.el.dataset.go = 'open'; s.el.querySelector('.bar')!.innerHTML = svg(560, 52, scribble(s.trust * 7 + this.shuts.indexOf(s), can ? '#4d3f86' : '#2c2450'));
    s.el.querySelector('.lock')!.innerHTML = svg(110, 120, padlock(false, can ? WARM : '#7d74a6')); s.el.querySelector('small')!.replaceChildren(...whole(can ? tr(P.open) : glue(getLang(), tr(left > 1 ? P.links : P.link1, { n: left }), first ? tr(P.breaks) : '')));
  }
  /** Six links between you and her. One snaps for every step of trust. */
  private draw(): void {
    const n = this.trust(); let back = '', s = ''; for (let i = 0; i < 6; i++) { const free = n >= i + 1, half = !free && n > i, x = 62 + i * 98, y = 40 + 5 * Math.sin(i * 1.3), c = free ? MINT : half ? '#b3a6e6' : '#6f63a6'; s += free ? snapped(i, x, y, c) : grp(link(i, c, half), `translate(${x} ${y}) rotate(${wob(i, 3) * 4})`); if (n < i + 2 && !free) back += grp(joint(i, c), `translate(${x + 49} ${y})`); }
    this.chain.innerHTML = svg(760, 96, back + s + grp(padlock(n >= 6, n >= 6 ? MINT : '#9a8dd0'), 'translate(622 -16) rotate(7) scale(.98)')); for (const x of this.shuts) { this.paint(x); if (!x.open && n >= x.trust && !this.told.has(x)) { this.told.add(x); this.fresh++; } } if (this.phone.app !== 'nolights') this.phone.badge('nolights', this.fresh);
  }
  refresh(): void { this.draw(); }
  /** Somebody pulls at the chain: it holds, and the next lock down there says what it is waiting for. */
  private rattle(): void {
    this.g.snd.sfx('ui_deny', { vol: 0.6 }); this.g.snd.sfx('bulb_squeak', { vol: 0.3, rate: 0.7 }); this.chain.animate([{ transform: 'translate(-8px, 2px) rotate(-.6deg)' }, { transform: 'translate(9px, -3px) rotate(.8deg)' }, { transform: 'translate(-4px, 1px)' }, { transform: 'none' }], { duration: 260 });
    const s = this.shuts.find((x) => !x.open); if (!s) return; this.goal = Math.max(0, Math.min(this.list.scrollHeight - this.list.clientHeight, s.el.offsetTop - 160)); s.el.animate([{ transform: 'none' }, { transform: 'translateX(12px) rotate(-1deg)' }, { transform: 'translateX(-6px)' }, { transform: 'none' }], { duration: 420, delay: 180 });
  }
  shown(): void { this.fresh = 0; for (const [i, e] of [...this.inner.children].entries()) e.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60 + i * 90, fill: 'backwards' }); }
  private tap(s: Shut): void {
    if (s.open) return; if (this.trust() < s.trust) { this.g.snd.sfx('ui_deny', { vol: 0.6 }); s.el.animate([{ transform: 'translateX(-7px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 200 }); return; }
    // The lock gives way, the scribble is wiped off, and the line writes itself.
    s.open = true; this.g.snd.sfx('bulb_squeak', { vol: 0.5, rate: 1.3 }); this.g.snd.sfx('scratch', { delay: 260, vol: 0.5 }); this.phone.r.kick(5); const lock = s.el.querySelector<HTMLElement>('.lock')!, bar = s.el.querySelector<HTMLElement>('.bar')!; lock.innerHTML = svg(110, 120, padlock(true, WARM)); lock.animate([{ transform: 'rotate(-14deg) scale(1.3)' }, { transform: 'rotate(8deg) scale(1.1)', offset: 0.4 }, { transform: 'translateY(160px) rotate(60deg)', opacity: 0 }], { duration: 620, easing: 'ease-in', fill: 'forwards' }); bar.animate([{ clipPath: 'inset(-10px -10px -10px 0)' }, { clipPath: 'inset(-10px -10px -10px 100%)' }], { duration: 520, delay: 160, easing: 'ease-in-out', fill: 'forwards' });
    const e = this.post(s.post); s.el.after(e); e.classList.add('told'); s.el.inert = true; const p = e.querySelector('p')!; const cs: HTMLElement[] = [], letters = (t: string): HTMLElement[] => [...t].map((c) => { const e = h('span', null, c); cs.push(e); return e; }); p.replaceChildren(...whole(tr(s.post.t)).flatMap((n) => { if (typeof n === 'string') return letters(n); (n as HTMLElement).replaceChildren(...letters(n.textContent ?? '')); return [n]; })); for (const c of cs) c.style.opacity = '0'; this.writing = { cs, n: 0, at: -0.45 }; this.goal = Math.max(0, e.offsetTop + e.offsetHeight - this.list.clientHeight + 40); s.el.classList.add('gone'); if (this.g.input.mode === 'keys') this.g.navs.at(-1)?.focus(this.list, true);
  }
  step(dt: number): void {
    const w = this.writing; if (w) { w.at += dt * (this.g.ui.fast ? 20 : 1); while (w.n < w.cs.length && w.at > 0) { w.cs[w.n++].style.opacity = '1'; w.at -= 1 / pace('writing'); } if (w.n >= w.cs.length) this.writing = null; }
    if (this.goal !== null) { this.list.scrollTop = damp(this.list.scrollTop, this.goal, 0.08, dt); if (Math.abs(this.list.scrollTop - this.goal) < 2) this.goal = null; }
  }
  hurry(): boolean { const w = this.writing; if (!w) return false; for (; w.n < w.cs.length; w.n++) w.cs[w.n].style.opacity = '1'; this.writing = null; return true; }
  get first(): HTMLElement { return this.shuts.find((s) => !s.open && this.trust() >= s.trust)?.el ?? this.list; }
}
/** Night, seen from a tree. */
function dark(): string { let s = sh([[0, 0], [788, 0], [788, 1200], [0, 1200]], '#0c0916', false); for (let i = 0; i < 26; i++) s += dot(rnd(i, 1) * 784, rnd(i, 2) * 1050, 1.6 + rnd(i, 3) * 2.4, i % 5 ? '#4a4170' : MINT, i); s += ln([[800, 190, 26], [700, 214, 18], [600, 196, 11], [520, 214, 5]], '#1a1430', 2) + ln([[690, 210, 9], [650, 250, 6], [640, 290, 2]], '#1a1430', 3) + [[590, 178], [552, 226], [628, 262], [664, 176], [520, 200]].map(([x, y], i) => sh([[x, y - 15], [x + 13, y], [x, y + 16], [x - 10, y]], i % 2 ? '#241c42' : '#1f1838')).join(''); return s; }
const padlock = (open: boolean, c: string): string => ln(open ? [[34, 56, 9], [33, 34, 10], [54, 16, 11], [78, 26, 10], [82, 40, 5]] : [[34, 58, 9], [33, 36, 10], [55, 18, 11], [76, 36, 10], [77, 58, 9]], INK, 2) + ln(open ? [[34, 54, 3], [34, 36, 4], [54, 21, 4], [76, 29, 3]] : [[34, 56, 3], [34, 37, 4], [55, 23, 4], [75, 37, 4], [76, 56, 3]], c, 3) + lined([[20, 54], [90, 52], [93, 104], [18, 106]], c, 7, 4, { smooth: false }) + dot(55, 74, 8, INK, 2) + ln([[55, 76, 7], [56, 93, 4]], INK, 1);
/** A link from the front, and the one between two of them from the side. The one that is about to go has a crack. */
const link = (i: number, c: string, half: boolean): string => { const r = (w: number): [number, number, number][] => [[-34, -17, w], [0, -20, w], [34, -16, w], [45, 0, w * 1.1], [33, 17, w * 1.25], [0, 20, w * 1.3], [-34, 17, w * 1.2], [-45, 0, w], [-34, -17, w], [-20, -19, w]]; return ln(r(17), '#05040a', i) + ln(r(9.5), c, i + 4) + ln([[-28, 17, 1], [2, 21, 4], [30, 17, 1]], tone(c), i) + ln([[-26, -19, 1], [-6, -21, 3], [12, -20, 1]], '#fff', i).replace('/>', ' opacity=".55"/>') + (half ? ln([[-4, -30, 2], [3, -20, 5], [-3, -14, 5], [4, -7, 2]], '#05040a', 2, 0.4, 2) + ln([[14, -31, 1], [10, -27, 3]], WARM, 2) + ln([[-14, -32, 1], [-11, -27, 3]], WARM, 3) : ''); };
const joint = (i: number, c: string): string => ln([[-23, 1, 15], [0, -1, 20], [23, 1, 15]], '#05040a', i) + ln([[-21, 0, 8], [0, -2, 12], [21, 0, 8]], tone(c, -0.35), i + 2) + ln([[-16, 3, 1], [2, 3, 4], [18, 3, 1]], tone(c), i);
/** A broken link: snapped right through, and its two halves have let go of each other. */
const snapped = (i: number, x: number, y: number, c: string): string => {
  const half = (f: number, p: [number, number, number][], a: number): string => { const q = (w: number, d = 0): [number, number, number][] => p.map(([u, v, k]) => [f * u, v + d, w * k]); return grp(ln(q(17), '#05040a', i + f) + ln(q(9.5), c, i + 4 + f) + ln([[f * 40, 11, 1], [f * 28, 18, 4], [f * 14, 21, 1]], tone(c), i) + ln([[f * 38, -13, 1], [f * 24, -19, 3], [f * 12, -20, 1]], '#fff', i + f).replace('/>', ' opacity=".6"/>'), `rotate(${(a + 5 * wob(i, 3 + f)).toFixed(1)} ${f * 45} 0)`); };
  return grp(half(-1, [[9, -22, 0.4], [16, -19, 1.05], [34, -17, 1], [45, 0, 1.1], [34, 17, 1.25], [17, 20, 1.2], [3, 18, 0.5]], 17) + half(1, [[13, -18, 0.5], [18, -20, 1.1], [34, -16, 1], [45, 0, 1.1], [33, 17, 1.25], [20, 20, 1.15], [11, 23, 0.4]], -21) + ln([[-3, -34, 1], [-2, -26, 3.4]], WARM, i) + ln([[-15, -36, 1], [-10, -29, 3]], WARM, i + 1) + ln([[10, -37, 1], [6, -30, 3]], WARM, i + 2), `translate(${x} ${y + 4}) rotate(${wob(i, 3) * 4})`);
};
/** A small print with a pale rim, and a strip of tape that has seen better days. */
const print = (): string => { const o: [number, number][] = [[5, 8], [120, 4], [225, 9], [222, 124], [226, 238], [112, 242], [7, 239], [9, 120]]; return path(poly(o) + poly([[20, 22], [19, 204], [209, 206], [211, 24]]), '#cdd4b4', 'fill-rule="evenodd"') + shade(o, 9, '#98a084', 3, false) + ln([...o, o[0], o[1]].map(([x, y], i) => [x, y, i > 2 && i < 7 ? 6.5 : 3.2] as const), '#05040a', 3, 0.7, 1) + ln([[20, 22, 3], [19, 204, 4], [19, 204, 4], [209, 206, 4], [209, 206, 4], [211, 24, 3], [211, 24, 3], [20, 22, 3]], '#05040a', 5, 0.7, 1) + sh([[78, -8], [150, -14], [154, 14], [82, 20]], '#8f84bd', false, 'opacity=".9"') + ln([[82, 20, 1], [120, 17, 4], [154, 14, 1]], '#05040a', 2); };
/** A line that has been crossed out so well that nobody can read it. */
function scribble(seed: number, c: string): string { const w = 440 + 110 * rnd(seed, 1), p = Array.from({ length: 27 }, (_, i) => [6 + (i / 26) * (w - 12), 27 + (i % 2 ? 13 : -12) + 4 * wob(i, seed), 7 + 5 * rnd(i, seed)] as [number, number, number]); return ln(p, c, seed, 0.8, 4) + ln(p.map(([x, , t], i) => [x + 9, 27 + (i % 2 ? -9 : 11) * rnd(i, seed + 3), t * 0.7] as const), c, seed + 9, 0.8, 4); }
/** What she trained today, as a doodle in the margin. */
const PRACTICE: Record<'eyes' | 'antennae' | 'wings', () => string> = {
  eyes: () => ln([[-46, 2, 3], [-24, -20, 7], [4, -26, 8], [30, -16, 7], [48, 6, 3]], MINT, 1) + ln([[-40, 6, 2], [-10, 26, 5], [24, 20, 5], [46, 6, 2]], MINT, 2) + ln(ring(2, -1, 17, 17, 6, 3, 9), PINK, 2) + ln([[-24, -22, 4], [-34, -38, 1]], MINT) + ln([[4, -28, 4], [4, -46, 1]], MINT) + ln([[30, -18, 4], [42, -34, 1]], MINT),
  antennae: () => grp(feeler(-1, MINT, 2) + feeler(1, PINK, 5), 'translate(0 52) scale(.86)'),
  wings: () => ln([[0, -20, 5], [2, 34, 7]], MINT) + ln([[-4, -8, 4], [-34, -40, 7], [-58, -22, 7], [-40, 6, 5], [-6, 8, 3]], MINT, 2) + ln([[-6, 10, 3], [-40, 20, 6], [-34, 42, 6], [-6, 24, 3]], MINT, 3) + ln([[6, -8, 4], [36, -42, 7], [60, -22, 7], [40, 6, 5], [6, 8, 3]], MINT, 4) + ln([[8, 10, 3], [42, 20, 6], [34, 44, 6], [8, 24, 3]], MINT, 5) + ln(ring(-38, -18, 6, 6, 4, 2, 7), PINK) + ln(ring(40, -18, 6, 6, 4, 4, 7), PINK),
};
export { BLUSH };
