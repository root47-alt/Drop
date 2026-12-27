import { STAMP, iconUrl, bulbUrl } from '../art/icons.ts';
import { h, clear } from '../engine/dom.ts';
import { clamp } from '../engine/ease.ts';
import { vibrate } from '../engine/input.ts';
import { items } from '../content/index.ts';
import type { RuleId, TrickId } from '../content/types.ts';
import { onLang, type T } from '../engine/i18n.ts';
import type { Game } from '../game.ts';
import type { HandState } from '../game/duel.ts';
import { facts, type Belief, type Fact } from '../game/infer.ts';
import { PARTS, type Part } from '../game/talk.ts';
import { changed, type Note, type ReaderState } from '../game/reader.ts';
import { blotShape, brushShape, paperShape, tissueShape } from '../ui/ink.ts';
import { snug, whole } from '../ui/loud.ts';
import { PAGE, PART, S } from '../ui/strings.ts';

/** What a trick does, and when it does nothing: whoever keeps it for the last two cards has to know before they get there. */
export const trickText = (g: Pick<Game, 'tr'>, id: TrickId): string => { const x = items.tricks[id]; return g.tr(x?.rule ?? '') + (id === 'photo' || id === 'sweater' ? '' : ' ' + g.tr(S.notLast)); };
const ROUND = 'M100 17C146 15 185 53 183 101C182 148 146 184 99 183C53 182 16 146 17 99C18 53 54 19 99 17', RING = `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round"><path class="t" d="${ROUND}"/><path class="l" d="${ROUND}"/><path class="f" pathLength="100" d="${ROUND}"/></svg>`;
/** Holding a bulb is the same everywhere: a ring fills up around it, and whoever lets go too early sees what was missing. `heavy`: this one does not want to go out. `call`: a bulb that asks to be held. */
export class Grip {
  i = -1; private held = 0; private over = -1;
  constructor(private g: Game, private hud: Hud, private o: { need: () => number; done: (i: number) => void; heavy?: () => boolean; call?: () => number }) {}
  start(i: number): boolean { const { g } = this; if (!g.world.bulbs[i]?.on) return false; this.i = i; this.held = 0; g.snd.sfx('bulb_squeak', { vol: 0.8 }); return true; }
  stop(early = true): void { const { g } = this, i = this.i; if (i < 0) return; this.i = -1; g.world.bulbs[i].hold = 0; g.world.hush = 0; this.hud.feeding(0); if (early) { this.hud.longer(); g.snd.sfx('bulb_squeak', { vol: 0.45, rate: 0.8 }); } }
  /** The pointer is over this bulb, or over none. */
  hover(i: number): void { const w = this.g.world; this.over = i >= 0 && w.bulbs[i].on ? i : -1; w.bulbs.forEach((b, k) => { b.hot = k === this.over ? 1 : 0; }); if (this.i >= 0 && i !== this.i) this.stop(); }
  tick(dt: number): void {
    const { g, o } = this, w = g.world; if (this.i < 0) { const c = this.over >= 0 ? this.over : o.call?.() ?? -1; this.hud.ring(c >= 0 && w.bulbs[c].on ? w.bulbAt(c) : null, 0, this.over < 0); return; }
    const i = this.i, before = this.held, heavy = !!o.heavy?.(), k = clamp((this.held += dt) / o.need()); w.bulbs[i].hold = k; w.hush = heavy ? k * 0.5 : k; this.hud.feeding(k); const [x, y] = w.bulbAt(i), shiver = heavy ? 2 + 5 * k : 0; this.hud.ring([x + (Math.random() - 0.5) * shiver, y + (Math.random() - 0.5) * shiver], k);
    if (heavy) { w.shake(dt * 2.4 * k); if (Math.floor(this.held * 2.2) !== Math.floor(before * 2.2)) { g.snd.sfx('heartbeat', { vol: 0.5 + 0.5 * k }); vibrate(12); } }
    if (k >= 1) { this.stop(false); this.hud.ring(null); o.done(i); }
  }
  end(): void { this.i = this.over = -1; this.g.world.hush = 0; this.g.world.bulbs.forEach((b) => { b.hold = b.hot = 0; }); this.hud.feeding(0); this.hud.ring(null); }
}
/** Notebook, tricks and buttons around the table. */
export class Hud {
  private notes = h('div.notes.away'); private head = h('div.head'); private rows = new Map<Part, { row: HTMLElement; em: HTMLElement; now: string }>();
  private bag = h('div.tricks'); private stake = h('div.stakebox'); private tip = h('div.tip.off'); private keys = h('div.keys'); private wall = h('div.wall'); private wallAt = -1;
  private page = h('div.onyou.away'); private lines = new Map<'hold' | 'let' | 'lift' | 'home', HTMLElement>(); private open = false; private guess = new Map<Part, 0 | 1 | 2>(); private last: [Belief, HandState, readonly Part[] | null] | null = null;
  readonly feed: HTMLButtonElement; readonly take: HTMLButtonElement; private halo = h('div.halo.off', { html: RING }); private word = h('b'); private tipFor: TrickId | null = null; private inBag = ''; trickAt = -1;
  /** What lies on the table now. There is only ever one set of it. */ private static set: HTMLElement[] = [];
  onTrick: (id: TrickId) => void = () => {}; onFeed: (down: boolean) => void = () => {}; onTake: () => void = () => {};

  constructor(private g: Game) {
    const hud = g.ui.hud; this.notes.append(...PARTS.map((p) => { const em = h('em'), row = h('div.row', { onclick: () => this.pencil(p) }, h('i', { style: { backgroundImage: iconUrl(p, 108, STAMP[p]) } }), em); this.rows.set(p, { row, em, now: '' }); return row; })); this.notes.children[0].after(this.head); // Her mouth has a line of its own: the heading counts the three parts that stand under it.
    this.feed = h('button.feed.off', { onpointerdown: () => this.onFeed(true), onpointerup: () => this.onFeed(false), onpointerleave: () => this.onFeed(false), onpointercancel: () => this.onFeed(false) }, h('span.bar'), h('i', { style: { backgroundImage: bulbUrl('warm') } }), h('span.label', null, g.tr(S.light)), h('small', null, h('span', null, g.tr(S.lightHold)), h('kbd', { 'data-b': 'X' }, 'F'))) as HTMLButtonElement; this.word.textContent = g.tr(S.lightHold); this.halo.append(this.word);
    this.take = h('button.takeit.off', { onclick: () => this.onTake() }, g.tr(S.take)) as HTMLButtonElement; Hud.set.forEach((e) => e.remove()); /* the papers of the hand before */ hud.append(...(Hud.set = [this.notes, this.page, this.stake, this.bag, this.halo, this.feed, this.take, this.tip, this.keys, this.wall])); this.rules(g.run?.rules ?? []);
    this.notes.style.backgroundImage = paperShape(378, 330, 4, '#fff6e4', '#0b0712', true); const off = onLang(() => { if (this.notes.isConnected) this.again(); else off(); }); this.feed.style.backgroundImage = brushShape(400, 108, 3, '#07050b', '#ffc861'); this.take.style.backgroundImage = brushShape(400, 150, 2, '#d9155a', '#07050b'); clear(this.keys);
  }
  /** What stands on the table right now, so that a change of language in the options reaches it too. */
  private now: { stake?: [n: number, all: boolean]; feed?: T; take?: T; notes?: Parameters<Hud['write']> } = {};
  private again(): void { const n = this.now; this.word.textContent = this.feed.querySelector('small span')!.textContent = this.g.tr(S.lightHold); if (n.stake) this.price(...n.stake); this.feed.querySelector('.label')!.textContent = this.g.tr(n.feed ?? S.light); this.take.textContent = this.g.tr(n.take ?? S.take); if (n.notes) { for (const r of this.rows.values()) r.now = ''; this.write(...n.notes); } this.hideTip(); }
  // ---------------------------------------------------------------- notebook
  show(on: boolean): void { this.notes.classList.toggle('away', !on); if (!on) this.shut(); this.stake.classList.toggle('off', !on); this.bag.classList.toggle('away', !on); if (!on) { this.feed.classList.add('off'); this.take.classList.add('off'); this.hideTip(); this.hint(''); } }
  /** The heading: how many parts of her body are acting, with a paper mask when it is any. Below zero: she has a light in her hands. */
  private heading(n: number): void { clear(this.head); if (n > 0) this.head.append(h('i.mask', { style: { backgroundImage: iconUrl('mask', 90) } })); const words = h('span', null, this.g.tr(n < 0 ? S.nFed : n === 0 ? S.nAct0 : n === 1 ? S.nAct1 : S.nAct, { n })); this.head.append(words); snug(words, 44, n > 0 ? 264 : 318); }
  /** Your own mark: a click on a part that is still open goes from ? to ACTING? to REAL? and back. */
  private pencil(p: Part): void { const r = this.rows.get(p)!; if (!this.last || !r.em.classList.contains('pencil')) return; this.guess.set(p, (((this.guess.get(p) ?? 0) + 1) % 3) as 0 | 1 | 2); this.g.snd.sfx('pencil', { vol: 0.6 }); this.write(...this.last); }
  /** A new hand, or the lie has moved: your marks are worth nothing any more. */
  rub(): void { this.guess.clear(); }
  /** The whole page comes from the hand as it is now, so that the heading and the lines never say two things. Pencil: who was acting in the hand before. Ink: what is certain now. With a light in her hands all of her body is REAL for this one draw, and the paint on her mouth does not matter. */
  write(b: Belief, s: HandState, old: readonly Part[] | null): void {
    this.last = this.now.notes = [b, s, old]; this.heading(s.fed ? -1 : s.cfg.acting.length);
    const f = facts(b); for (const p of PARTS) {
      const r = this.rows.get(p)!, gone = s.cfg.hidden.includes(p) || (p === 'mouth' && (s.fed || s.cfg.mouth === 'none')); let t = '', c = ''; const k: Fact = gone ? '?' : s.fed ? 'real' : f[p];
      if (gone) t = '—'; else if (p === 'mouth' && s.cfg.mouth === 'paint') { t = this.g.tr(S.noIdea); c = 'ink blank-face'; } else if (k !== '?') { t = this.g.tr(k === 'real' ? S.real : S.acting); c = `ink ${k}`; } else if (this.guess.get(p)) { t = this.g.tr(this.guess.get(p) === 1 ? S.acting : S.real) + '?'; c = 'pencil mine'; } else if (old) { t = this.g.tr(old.includes(p) ? S.wasActing : S.wasReal); c = 'pencil was'; } else { t = '?'; c = 'pencil'; }
      if (r.now !== t + c) { const first = r.now === ''; r.now = t + c; r.em.textContent = t; r.em.className = c + (first ? '' : ' new'); if (!first && k !== '?' && !gone) this.g.snd.sfx(k === 'real' ? 'real' : 'acting', { vol: 0.5 }); } r.row.classList.toggle('gone', gone);
    }
  }
  // ---------------------------------------------------------------- her page about you
  /** On her turn her page lies where your notebook was. `wants`: tonight the Blackout wins, so she is after it. */
  about(r: ReaderState, o: { wants: boolean; blind: boolean }): void {
    const { g } = this; clear(this.page); this.lines.clear(); this.page.style.backgroundImage = tissueShape(392, 336, 3); this.page.append(h('b', null, g.tr(PAGE.head)));
    if (o.blind) this.page.append(h('p', null, g.tr(PAGE.blind)));
    else for (const k of ['hold', 'let', 'lift', 'home'] as const) { const em = h('em', null, this.does(r, k, o.wants)), key = k === 'home' ? null : k === 'lift' ? h('i', { style: { backgroundImage: iconUrl('lifted', 120) } }) : h('span', { style: { backgroundImage: brushShape(140, 48, k === 'hold' ? 5 : 8, '#1d1233') } }, g.tr(k === 'hold' ? S.hold : S.let)); this.lines.set(k, em); this.page.append(h(`div.row.${k}`, null, key, em)); }
    this.open = true; this.notes.classList.add('away'); this.page.classList.remove('away'); g.snd.sfx('page', { vol: 0.45, rate: 1.1 });
  }
  /** What she will do, in her words. */
  private does(r: ReaderState, k: 'hold' | 'let' | 'lift' | 'home', wants: boolean): string { const { g } = this; if (k === 'home') return r.home ? g.tr((wants ? PAGE.first : PAGE.not)[r.home]) : ''; const bad = k === 'hold' ? r.hold > 0 : k === 'let' ? r.hold < 0 : r.lift > 0; return g.tr(bad === wants ? PAGE.take : PAGE.leave); }
  /** She crosses out what was wrong and writes it anew. */
  async correct(a: ReaderState, b: ReaderState, wants: boolean): Promise<Note[]> {
    const diff = changed(a, b), { g } = this; if (!this.open || !diff.length || !this.lines.size) return []; const rows = diff.flatMap((k) => (k === 'hold' ? (['hold', 'let'] as const) : ([k] as const)));
    for (const k of rows) { const e = this.lines.get(k)!; if (e.textContent) { e.className = 'out'; g.snd.sfx('pencil', { vol: 0.7, rate: 1.25 }); await g.wait(170); } } await g.wait(180);
    for (const k of rows) { const e = this.lines.get(k)!; e.textContent = this.does(b, k, wants); e.className = 'new'; g.snd.sfx('pencil', { vol: 0.8 }); await g.wait(330); } return diff;
  }
  /** Her page goes back where she keeps it, and your notebook is on top again. */
  shut(back = false): void { if (!this.open) return; this.open = false; this.page.classList.add('away'); if (back) this.notes.classList.remove('away'); }
  talk(parts: readonly Part[]): void { for (const [p, r] of this.rows) r.row.classList.toggle('talk', parts.includes(p)); }
  row(p: Part): HTMLElement { return this.rows.get(p)!.row; }
  // ---------------------------------------------------------------- price, buttons
  /** Below zero: there is no light left that could be at stake. */
  price(n: number, all = false): void { this.now.stake = [n, all]; const s = n < 0 ? '' : this.g.tr(all ? S.stakeAll : n > 0 ? S.stake : S.free, { n }), at = all ? s.search(/[:：]/) + 1 : 0; /* "every light" stays together when it needs a second line */ this.stake.replaceChildren(...(at ? [h('span', null, s.slice(0, at)), ' ', h('span', null, s.slice(at).trim())] : [s])); this.stake.classList.toggle('hot', n >= 3 || all); this.stake.classList.toggle('all', all); }
  /** The last two cards: now it is about exactly this. `low`: the camera looks up at her, and the table lies deeper in the picture. */
  close(on: boolean, low = false): void { this.stake.classList.toggle('near', on); this.stake.classList.toggle('low', on && low); }
  /** What the arrows and Enter do now. Seen only while somebody plays with keys or a pad. On your turn it stands above the button for the light, on hers under the two answers. */
  hint(whose: 'yours' | 'hers' | ''): void { const key = (k: string, b?: string) => h('kbd', b ? { 'data-b': b } : null, k); clear(this.keys); if (!whose) return; this.keys.append(...(whose === 'hers' ? [key('▲'), key('▼')] : []), key('◀'), key('▶'), key('Enter', 'A')); this.keys.classList.toggle('low', whose === 'hers'); this.keys.style.backgroundImage = brushShape(this.keys.offsetWidth || 300, 66, 4); }
  /** `quiet`: it would change nothing now, because nothing about her is acted. */
  canFeed(on: boolean, label: T = S.light, quiet = false): void { this.now.feed = label; this.feed.classList.toggle('off', !on); this.feed.classList.toggle('quiet', quiet); if (!on) this.ring(null); const e = this.feed.querySelector('.label'); if (e) e.textContent = this.g.tr(label); }
  feeding(k: number): void { this.feed.style.setProperty('--k', k.toFixed(3)); }
  /** The ring around a bulb that can be held: empty while you point at it, and it fills up while you hold. `call`: this is the one, look. */
  ring(at: readonly [number, number] | null, k = 0, call = false): void { const e = this.halo; e.classList.toggle('off', !at); if (!at) return; e.style.left = `${at[0]}px`; e.style.top = `${at[1]}px`; e.style.setProperty('--k', k.toFixed(3)); e.classList.toggle('call', call); e.classList.toggle('over', at[1] > 250); /* a low bulb: under the ring a paper or her bubble may lie, so the word stands above it */ }
  /** Let go too early: the word that says what to do jumps. */
  longer(): void { for (const e of [this.halo, this.feed]) { e.classList.remove('more'); void e.offsetWidth; e.classList.add('more'); } }
  canTake(on: boolean, label: T = S.take): void { this.now.take = label; this.take.classList.toggle('off', !on); this.take.textContent = this.g.tr(label); }
  // ---------------------------------------------------------------- tricks
  tricks(list: readonly TrickId[], ok: (id: TrickId) => boolean): void {
    // The same tricks as before keep their buttons, and the paper that is open over one of them stays open. A trick that is used up takes its paper along.
    if (list.join() === this.inBag) { list.forEach((id, i) => this.bag.children[i].classList.toggle('no', !ok(id))); return; } this.inBag = list.join(); if (this.tipFor) this.hideTip();
    clear(this.bag); list.forEach((id, i) => { const b = h('button.trick', { onpointermove: (e: Event) => { if ((e as PointerEvent).pointerType === 'mouse' && this.g.input.mode === 'mouse' && this.tipFor !== id) this.showTip(id, b); }, onpointerleave: (e: Event) => { if ((e as PointerEvent).pointerType === 'mouse' && this.g.input.mode === 'mouse') this.hideTip(); }, onclick: () => { if (this.g.input.mode === 'touch' && this.tipFor !== id) { this.showTip(id, b); return; } this.onTrick(id); } }, h('i', { style: { backgroundImage: iconUrl(id, 160) } }), i ? null : h('kbd', { 'data-b': 'Y' }, 'E')); b.style.backgroundImage = blotShape(132, i + 3, '#1d1233', '#ff3d8b'); if (!ok(id)) b.classList.add('no'); this.bag.append(b); });
    if (this.trickAt >= list.length) this.trickAt = -1;
  }
  /** Keyboard and pad: walk through the tricks. */
  walk(list: readonly TrickId[], d: number): void { if (!list.length) return; this.trickAt = this.trickAt < 0 ? 0 : (this.trickAt + d + list.length) % list.length; [...this.bag.children].forEach((e, i) => e.classList.toggle('sel', i === this.trickAt)); this.showTip(list[this.trickAt], this.bag.children[this.trickAt] as HTMLElement); this.g.snd.sfx('ui_move'); }
  leaveTricks(): void { this.trickAt = -1; for (const e of this.bag.children) e.classList.remove('sel'); this.hideTip(); }
  private showTip(id: TrickId, _at: HTMLElement): void { this.hideTip(); const x = items.tricks[id]; this.tipFor = id; clear(this.tip); this.tip.append(h('b', null, this.g.tr(x?.name ?? id)), h('span', null, ...whole(trickText(this.g, id)))); /* never over HOLD ON and LET GO */ this.tip.classList.toggle('up', this.g.ui.choosing); this.tip.classList.remove('off'); this.tip.style.backgroundImage = paperShape(520, this.tip.offsetHeight, 6); }
  /** A trick that would do nothing now says why, and it says so where you have just clicked. */
  refuse(id: TrickId, why: T): void { const b = this.bag.children[(this.g.run?.tricks ?? []).indexOf(id)] as HTMLElement | undefined; if (!b) return; this.showTip(id, b); this.tip.append(h('em', null, this.g.tr(why))); this.tip.style.backgroundImage = paperShape(520, this.tip.offsetHeight, 6); this.tip.animate([{ translate: '0' }, { translate: '-14px' }, { translate: '10px' }, { translate: '0' }], 220); this.g.snd.sfx('ui_deny'); }
  /** The house rules that hold tonight, on the wall next to the menu. */
  rules(list: readonly RuleId[]): void {
    clear(this.wall); list.forEach((id, i) => { const b = h('button.rule', { onpointermove: (e: Event) => { if ((e as PointerEvent).pointerType === 'mouse' && this.g.input.mode === 'mouse' && this.wallAt !== i) this.ruleTip(i); }, onpointerleave: (e: Event) => { if ((e as PointerEvent).pointerType === 'mouse' && this.g.input.mode === 'mouse') this.hideTip(); }, onclick: () => (this.wallAt === i && this.g.input.mode === 'touch' ? this.hideTip() : this.ruleTip(i)) }, h('i', { style: { backgroundImage: iconUrl(id, 140, '#17101f') } }), i ? null : h('kbd', { 'data-b': 'LB' }, 'N')); b.style.backgroundImage = paperShape(104, 104, i + 5); this.wall.append(b); });
  }
  /** After the last card of the night, or the last light, the rules come off the wall. In Insomnia they are up again tomorrow: there they only go with the light. */
  bare(): void {
    const { g } = this, l = [...this.wall.children] as HTMLElement[], stay = !!g.run?.endless && g.run.bulbs.some((b) => b.on); if (!l.length) return; this.hideTip(); this.wall.style.pointerEvents = 'none'; if (!stay) g.snd.sfx('page', { vol: 0.35 });
    l.forEach((b, i) => b.animate(stay ? [{}, { opacity: 0 }] : [{}, { translate: '0 -16px', offset: 0.25 }, { translate: `${i % 2 ? 30 : -18}px 300px`, rotate: `${i % 2 ? 34 : -26}deg`, opacity: 0 }], { duration: 420 + i * 70, easing: 'ease-in', fill: 'forwards' })); void g.wait(720).then(() => clear(this.wall));
  }
  /** Without a number: the next one, then none. For the notes key. */
  ruleTip(i = this.wallAt + 1): void { const list = this.g.run?.rules ?? []; if (i >= list.length) { this.hideTip(); return; } this.wallAt = i; const x = items.rules[list[i]]; this.tipFor = null; clear(this.tip); this.tip.append(h('b', null, this.g.tr(x?.name ?? list[i])), h('span', null, ...whole(this.g.tr(x?.rule ?? '')))); this.tip.classList.remove('off'); this.tip.classList.add('atwall'); this.tip.style.backgroundImage = paperShape(520, this.tip.offsetHeight, 6); }
  hideTip(): void { this.wallAt = -1; this.tip.classList.remove('atwall', 'up'); this.tipFor = null; this.tip.classList.add('off'); }
}
