import { iconUrl } from '../../art/icons.ts';
import { gifts, items, presents, watt } from '../../content/index.ts';
import { mug } from '../../art/mug.ts';
import type { BulbId, GiftId, ItemText, T, TrickId } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import { Spring } from '../../engine/ease.ts';
import { getLang, tr, type Lang } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { MAX_TRICKS, buy, canBuy, costOf, presentFor, type Ware } from '../../game/run.ts';
import { snug, whole } from '../../ui/loud.ts';
import { P } from '../../ui/strings_phone.ts';
import { CREAM, INK, LIP, MINT, PINK, WARM, dot, drift, g as grp, hatch, lined, ln, path, poly, rnd, sh, sheet, svg, tone, uri, wob } from './draw.ts';
import { cap } from '../../ui/parts.ts';
import { drawn, skin, strip, type App, type Live, type Phone } from './shell.ts';
import { trickText } from '../hud.ts';
import { wareUrl } from './gifts.ts';
import { moreActs } from './plans.ts';
import { kiss } from './things.ts';

/** A question out of your own mouth. Spanish has marks enough in the question itself. */
const SAID: Record<Lang, string> = { es: '@', en: '"@"', pt: '"@"', zh: '“@”', ja: '「@」' };
/** Watt's lamp shop: four things on hooks, a jar with your dust, a present for Lumi on the counter (from the third evening on), and one thing that is not for sale. You can ask about that one: five dust a question, one question a day. Pointing at a thing, or the first click: what it does. The button, or the second click: yours, and Watt says a word about it. */
interface Slot { w: Ware; el: HTMLElement; sold: boolean }
/** So much of the counter can be seen below the price tags. */
const COUNTER = 268;
export class Shop implements App {
  readonly id = 'shop'; readonly el = h('div'); private slots: Slot[] = []; private sel: Slot | null = null; /** Only looked at, not in your hand. */ private peek: Slot | null = null; private card = h('div.ph-card'); private buyB = h('button.ph-buy', { onclick: (e: MouseEvent) => this.pay(e.timeStamp) }); private jar = h('div.jar'); private level = new Spring(1, 1, 60, 0.35); private full: number; private seen = -1; private num = h('b'); /** The bulb with the lips. */ private old: Slot | null = null; /** What he said tonight, once you have paid for it. */ private told: T | null = null; private get every(): Slot[] { return this.old ? [...this.slots, this.old] : this.slots; }
  /** `onBuy` hears about every sale, with the thing that has to fly out of the phone. */
  constructor(readonly g: Game, readonly phone: Phone, readonly live: Live, readonly line: T, wares: Ware[], readonly onBuy: (w: Ware, from: HTMLElement) => void) {
    this.full = Math.max(6, g.run!.dust); this.level.snap(this.fill()); this.el.append(h('div.watt', null, h('img', { src: 'art/post/shop.webp', alt: '', draggable: false })), drawn(788, 1200, front(), 'front'), h('div.sign', null, 'WATT', h('small')));
    live.do(() => { this.el.querySelector('.sign small')!.textContent = tr(P.lamps); }); this.el.append(this.relic(), this.jar, this.num, this.card, this.buyB); wares.forEach((w, i) => this.hang(w, i)); this.stand(); live.do(() => this.show()); this.paintJar();
  }
  private text(w: Ware): ItemText { return w.kind === 'bulb' ? items.bulbs[w.id] : w.kind === 'trick' ? items.tricks[w.id] : w.kind === 'gift' ? presents.find((x) => x.id === w.id)! : { name: watt.asks[w.id].q, rule: P.askCost }; }
  /** The next question you have not asked yet. What he has told you once stays told, also in the next week. */
  private next(): number { return watt.asks.findIndex((_, i) => !this.g.data.taught.includes(`watt.${i}`)); }
  /** One present for her stands on the counter, between the jar and his elbow. */
  private stand(): void {
    const id = presentFor(this.g.run!), x = presents.find((p) => p.id === id); if (!id || !x) return; const pic = h('i.pic'), s: Slot = { w: { kind: 'gift', id, cost: x.cost }, sold: false, el: h('button.ware.forher', { onclick: (e: MouseEvent) => this.tap(s, e.timeStamp), onpick: (e: CustomEvent) => this.pick(s, e), onpointerleave: () => this.look(null, s) }, pic, h('span.tag')) };
    this.slots.push(s); this.el.append(s.el); this.live.do(() => { this.price(s); void presentPic(id).then((u) => { pic.style.backgroundImage = u; }); });
  }
  private hang(w: Ware, i: number): void {
    const s: Slot = { w, sold: false, el: h('button.ware', { onclick: (e: MouseEvent) => this.tap(s, e.timeStamp), onpick: (e: CustomEvent) => this.pick(s, e), onpointerleave: () => this.look(null, s), style: { left: `${20 + i * 188}px`, top: `${436 + (i % 2) * 12}px` } }, h('i.hook', { html: svg(60, 80, ln([[30, 0, 7], [31, 30, 8], [20, 46, 8], [24, 62, 7], [38, 62, 6], [44, 50, 3]], INK, i + 2) + ln([[29, 2, 2], [30, 30, 2.6], [19, 46, 2.6]], '#8d84ab', i)) }), h('i.pic', { style: { backgroundImage: wareUrl(w.id as BulbId | TrickId) } }), h('span.tag')) }; this.slots.push(s); this.el.append(s.el); this.live.do(() => this.price(s));
  }
  private price(s: Slot): void { const e = s.el.querySelector<HTMLElement>('.tag')!; s.el.ariaLabel = tr(this.text(s.w).name); if (s.sold) e.textContent = tr(P.sold); else e.replaceChildren(String(costOf(this.g.run!, s.w)), h('i', { style: { backgroundImage: iconUrl('dust', 90) } })); s.el.classList.toggle('sold', s.sold); s.el.classList.toggle('poor', !s.sold && canBuy(this.g.run!, s.w) !== 'ok'); s.el.toggleAttribute('data-go', !s.sold && canBuy(this.g.run!, s.w) === 'ok'); if (s.el.dataset.go !== undefined) s.el.dataset.go = 'ware'; skin(e, (w, hh) => tagShape(w, hh, this.slots.indexOf(s) + 1, s.sold ? '#cfc6da' : CREAM)); }
  /** The dead bulb with the faded kiss. */
  private relic(): HTMLElement { const b = h('button.relic', { 'data-perch': 'side' /* above it notes of @nolights come by */, onpick: () => this.look(this.old), onpointerleave: () => this.look(null, this.old), onclick: (e: MouseEvent) => { const o = this.old!; b.animate([{ transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' }); if (!o.sold) { this.tap(o, e.timeStamp); return; } this.g.snd.sfx('ui_deny', { vol: 0.4 }); this.sel = this.word = null; this.show(true); } }, h('i.hook', { html: svg(60, 80, ln([[30, 0, 5], [31, 40, 5], [28, 78, 5]], INK, 3)) }), h('i.pic', { style: { backgroundImage: wareUrl('warm', false) } }), h('i.lip', { html: svg(120, 120, grp(kiss('#b5587e', 3), 'translate(60 60) rotate(-12) scale(.62)').replace('opacity=".94"', 'opacity=".55"')) }), h('span.tag')); this.live.do(() => { const e = b.querySelector<HTMLElement>('.tag')!; e.textContent = tr(P.notForSale); skin(e, (w, hh) => tagShape(w, hh, 9, CREAM)); }); const n = this.next(); this.old = { w: { kind: 'ask', id: Math.max(0, n), cost: 5 }, el: b, sold: n < 0 }; if (n < 0 && watt.asks.length) this.told = watt.all; return b; }
  /** You have just asked: his answer stays on the counter instead of his line. */ private after = false; /** What he says about the last thing you bought, and how often you have bought tonight. */ private word: T | null = null; private sales = 0; /** The warm bulb never sells out, so a double click must not take two. */ private paid = -9999; /** When you took the thing in your hand: the second half of a double click does not buy it, nobody has read what it does. */ private took = -9999;
  /** After a sale his word stays on the counter until you choose something yourself. */
  private pick(s: Slot, e: CustomEvent): void { if (e.detail !== 'rest') this.look(s); }
  private look(s: Slot | null, from: Slot | null = null): void { if (s?.w.kind === 'ask' && s.sold) s = null; if (this.g.input.mode === 'touch' || (from && this.peek !== from) || this.peek === s) return; this.peek = s; this.show(); }
  private tap(s: Slot, now: number): void { if (s.sold) { this.g.snd.sfx('ui_deny', { vol: 0.5 }); return; } if (this.sel === s) { if (now - this.took > 240 || this.g.ui.fast) this.pay(now); return; } this.sel = s; this.took = now; this.g.snd.sfx(s.w.kind === 'bulb' ? 'bulb_squeak' : 'trick', { vol: 0.5 }); s.el.animate([{ transform: 'rotate(-10deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' }); this.show(); }
  /** The paper on the counter: his one line, or what the thing does. */
  private show(relic = false): void {
    const s = this.peek ?? this.sel, r = this.g.run!; for (const x of this.every) { x.el.classList.toggle('on', x === this.sel); if (x.w.kind !== 'ask') this.price(x); else { x.el.toggleAttribute('data-go', !x.sold && canBuy(r, x.w) === 'ok'); if (x.el.dataset.go !== undefined) x.el.dataset.go = 'ware'; } } const q = s?.w.kind === 'ask'; this.card.classList.toggle('talk', !s); this.buyB.classList.toggle('off', !s || s !== this.sel || s.sold); this.buyB.toggleAttribute('data-go', false);
    if (!s) this.card.replaceChildren(h('img', { src: 'art/av/watt.webp', alt: '', draggable: false }), h('p', null, ...whole(tr(this.word ?? (relic || this.after ? this.told ?? this.line : this.line)))));
    else { const x = this.text(s.w), can = canBuy(r, s.w); this.card.replaceChildren(h('i.gap'), h('b', null, q ? SAID[getLang()].replace('@', () => tr(x.name)) : tr(x.name)), h('p', null, ...whole(s.w.kind === 'trick' ? trickText(this.g, s.w.id) : tr(x.rule))), ...(s.sold ? [] : [h('small', null, can === 'dust' ? tr(P.poor) : can === 'full' ? tr(s.w.kind === 'trick' ? P.noPocket : P.noSocket) : s.w.kind === 'trick' ? (r.tricks.length === MAX_TRICKS - 1 && r.night >= 2 ? tr(P.lastPocket) : '') : s.w.kind === 'gift' ? tr(P.forHer) : s.w.kind === 'bulb' ? moreActs(this.g, s.w.id) ?? '' : '')])); this.card.classList.toggle('ask', q); const l = h('span', null, tr(q ? P.ask : P.buy)); this.buyB.replaceChildren(l, cap('ok')); if (l.offsetWidth) snug(l, 90, 196); this.buyB.classList.toggle('poor', can !== 'ok'); if (can === 'ok') this.buyB.dataset.go = 'buy'; skin(this.buyB, (w, hh) => strip(w, hh, 5, can === 'ok' ? PINK : '#8d8499', 7)); }
    if (!s) this.card.classList.remove('ask'); fits(this.card); skin(this.card, (w, hh) => sheet(w, hh, s ? 14 + this.every.indexOf(s) : 13, { torn: s ? 'b' : '', fill: s ? CREAM : '#f1e6cf', ink: 6, amp: 7 })); this.card.animate([{ transform: 'translateY(16px) rotate(1.4deg)' }, { transform: 'none' }], { duration: 170, easing: 'cubic-bezier(.2,1.6,.4,1)' }); if (relic) this.card.animate([{ transform: 'rotate(-1.4deg)' }, { transform: 'rotate(1.2deg)' }, { transform: 'none' }], { duration: 260 });
  }
  private pay(now: number): void {
    const s = this.sel; if (!s || s.sold || (now - this.paid < 650 && !this.g.ui.fast)) return; const r = this.g.run!; if (canBuy(r, s.w) !== 'ok') { this.g.snd.sfx('ui_deny'); this.buyB.animate([{ transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'none' }], { duration: 170 }); this.jar.animate([{ transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], { duration: 240 }); return; }
    this.paid = now; buy(r, s.w); this.g.tally('bought'); this.g.snd.sfx('pay'); this.level.to = this.fill(); const pic = s.el.querySelector<HTMLElement>('.pic')!; this.onBuy(s.w, pic); if (s.w.kind === 'bulb' && s.w.id === 'warm') pic.animate([{ transform: 'translateY(-160px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 260, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'backwards' }); else s.sold = true;
    if (s.w.kind === 'ask') { this.g.first(`watt.${s.w.id}`); this.told = watt.asks[s.w.id].a; this.after = true; this.word = null; } else { const l = s.w.kind === 'gift' ? [watt.sold[s.w.id]] : watt.sold[s.w.kind]; this.word = l[(r.night + this.sales++) % l.length]; }
    // His answer, or what he thinks of the thing: it stands on the counter until you point at something else.
    this.sel = this.peek = null; this.g.snd.sfx('page', { delay: 160 }); this.show(true); if (this.g.input.mode === 'keys') this.g.navs.at(-1)?.focus(s.el, true);
  }
  private fill(): number { const d = this.g.run!.dust; return d <= 0 ? 0 : 0.12 + 0.88 * Math.min(1, d / this.full); }
  /** The dust in the jar settles after every sale. */
  private paintJar(): void { const y = 158 - 104 * Math.max(0, this.level.x), top: [number, number][] = Array.from({ length: 9 }, (_, i) => [22 + i * 13.6, y + 4 * drift(i * 0.7, 3) + (i % 2 ? 3 : -3) * this.level.v * 0.6]); const n = this.level.x > 0.02; this.jar.innerHTML = svg(156, 190, sh([[20, 40], [134, 38], [142, 66], [140, 168], [18, 170], [14, 66]], '#cfe4f0', true, 'opacity=".42"') + (n ? path(poly([...top, [132, 160], [24, 162]]), '#cfe7a0') + [0, 1, 2, 3, 4, 5].map((i) => { const yy = y + 12 + rnd(i, 2) * Math.max(4, 146 - y); return grp(sh([[0, -9], [2, -2], [9, 0], [2, 2], [0, 9], [-2, 2], [-9, 0], [-2, -2]], i % 2 ? '#fff' : '#9fd05a', false), `translate(${34 + i * 17} ${yy.toFixed(1)})`); }).join('') : '') + lined([[20, 42], [16, 66], [18, 168], [78, 176], [138, 168], [142, 64], [134, 40]], 'none', 8, 4) + lined([[24, 16], [130, 12], [134, 38], [20, 42]], '#7a55c7', 7, 6, { smooth: false }) + ln([[30, 66, 3], [28, 100, 8], [32, 128, 3]], '#fff', 2)); this.num.textContent = String(this.g.run?.dust ?? 0); }
  step(dt: number): void { this.level.step(dt); const k = Math.round(this.level.x * 200); if (k !== this.seen) { this.seen = k; this.paintJar(); } }
  /** The robot looks in when it can afford something. */
  hint(): void { const t = this.phone.tab('shop'); if (t) t.toggleAttribute('data-go', this.phone.app !== 'shop' && this.every.some((s) => !s.sold && canBuy(this.g.run!, s.w) === 'ok')); if (t?.dataset.go === '') t.dataset.go = 'shop'; }
  shown(): void { this.g.snd.sfx('shop', { vol: 0.7 }); this.show(); this.hint(); }
  hidden(): void { this.sel = this.peek = this.word = null; this.hint(); }
  get first(): HTMLElement { return this.slots[0].el; }
}
/** A present as it stands on the counter. The mug gets its word in the language of the game. */
export const presentPic = async (id: GiftId): Promise<string> => (id === 'mug' ? `url(${(await mug(tr(gifts.mugWord))).toDataURL()})` : `url(art/props/${id === 'light' ? 'bean' : 'scarf2'}.webp)`);
/** The more there is to say about a thing, the smaller he writes, so that the paper never runs off the counter. */
export function fits(card: HTMLElement): void { card.classList.remove('long', 'longer'); for (const c of ['long', 'longer']) if (card.offsetHeight > COUNTER) card.classList.add(c); }
/** A price tag: cut corners on one side, a hole, a bit of string. */
const tagShape = (w: number, hh: number, seed: number, c: string): string => { const p: [number, number][] = [[6, 10], [w - 24 + 3 * wob(1, seed), 7], [w - 7, 20], [w - 8, hh - 24], [w - 24, hh - 9], [8, hh - 8]]; return path(poly(p.map(([x, y]) => [x + 4, y + 7])), INK, 'opacity=".5"') + lined(p, c, 5, seed, { smooth: false }); };
/** The awning, the board with his name, the counter with its planks and the rail for the hooks. The awning keeps the light out, so everything right under an edge is dark. */
function front(): string {
  let s = path(poly([[-10, 60], [800, 60], [800, 196], [640, 184], [470, 200], [300, 186], [140, 202], [-10, 190]]), INK, 'opacity=".42"'); const n = 9, w = 784 / n;
  for (let i = 0; i < n; i++) {
    const x = i * w, c = i % 2 ? '#f3e2bb' : '#6a48b5', p: [number, number][] = [[x, 34], [x + w, 34], [x + w + 1, 116], [x + w * 0.78, 140 + 5 * wob(i, 2)], [x + w * 0.5, 149 + 4 * wob(i, 3)], [x + w * 0.22, 140 + 4 * wob(i, 4)], [x - 1, 116]];
    s += sh(p.map(([a, b]) => [a + 3, b + 9] as [number, number]), INK, false) + sh(p, c, false) + path(poly([[x + w * 0.62, 36], [x + w, 36], [x + w, 116], [x + w * 0.78, 138], [x + w * 0.5, 147], [x + w * 0.3, 142], [x + w * 0.55, 116]]), tone(c)) + hatch(x + w * 0.38, 54, w * 0.3, 70, 4, i + 2, tone(c), 6, 0.2) + ln([[x, 36, 3], [x + 1, 116, 6]], INK, i, 0.6, 3) + ln([[x, 117, 4], [x + w * 0.24, 141, 7], [x + w * 0.5, 150, 9], [x + w * 0.76, 141, 8], [x + w, 117, 4]], INK, i + 3);
  }
  // The counter: one long board on top, and what is left of a wardrobe below.
  const wood = '#5b3a52', top = '#b07c8c'; s += sh([[-10, 440], [800, 440], [800, 1210], [-10, 1210]], wood, false); let x0 = -10; for (const [i, x1] of [192, 394, 590, 800].entries()) { s += path(poly([[x1 - 26, 460], [x1, 460], [x1, 1200], [x1 - 14 - 10 * rnd(i, 3), 1200], [x1 - 34, 900], [x1 - 18, 700]]), tone(wood), 'opacity=".8"') + ln([[x1, 460, 5], [x1 + 5 * wob(i, 2), 720, 8], [x1 - 3, 1000, 6]], '#24132a', i); for (let k = 0; k < 3; k++) { const x = x0 + 30 + rnd(k, i + 4) * 120, y = 620 + k * 150 + 60 * rnd(k, i); s += ln([[x, y, 1], [x + 12 * wob(k, i), y + 60, 5], [x + 9, y + 130, 1]], '#442a42', k + i) + ln([[x + 15, y + 26, 1], [x + 19, y + 60, 3], [x + 14, y + 100, 1]], '#7a5673', k + i + 5); } x0 = x1; }
  s += path(poly([[-10, 456], [800, 456], [800, 494], [690, 504], [560, 490], [420, 508], [270, 492], [120, 506], [-10, 494]]), INK, 'opacity=".55"') + sh([[-10, 428], [250, 422], [540, 427], [800, 423], [800, 460], [500, 464], [220, 459], [-10, 463]], top, false) + path(poly([[-10, 450], [230, 446], [520, 452], [800, 447], [800, 461], [500, 465], [220, 460], [-10, 464]]), tone(top)) + ln([[-10, 429, 3], [250, 423, 5], [540, 428, 4], [800, 424, 5]], '#e3b8bd', 4) + ln([[40, 440, 1], [210, 437, 4], [330, 441, 1]], tone(top), 3) + ln([[470, 442, 1], [600, 440, 4], [720, 443, 1]], tone(top), 5) + ln([[-10, 425, 5], [300, 419, 7], [560, 424, 6], [800, 419, 7]], INK, 4) + ln([[-10, 464, 7], [380, 465, 12], [800, 461, 8]], INK, 6);
  // His board hangs from two chains and has been painted over more than once.
  for (const x of [62, 430]) s += ln([[x, 36, 4], [x + 3, 66, 5], [x, 96, 4]], INK, x) + ln([[x, 38, 1.6], [x + 3, 66, 2], [x, 94, 1.6]], '#8d84ab', x);
  return s + sh([[30, 100], [474, 88], [482, 194], [36, 208]], INK, false, 'opacity=".6"') + lined([[22, 88], [466, 76], [472, 180], [28, 194]], '#241636', 8, 5, { smooth: false, shade: 12, tone: '#140b20' }) + ln([[40, 104, 1], [200, 98, 4], [448, 92, 1]], '#4b3266', 3) + ln([[44, 172, 1], [220, 166, 4], [452, 162, 1]], '#3b2654', 5) + dot(44, 106, 5, '#8d84ab', 2) + dot(450, 94, 5, '#8d84ab', 3) + dot(46, 174, 5, '#8d84ab', 4) + dot(454, 163, 5, '#8d84ab', 5);
}
export { LIP, MINT, WARM, uri };
