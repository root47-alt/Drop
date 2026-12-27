import { STAMP, iconUrl, bulbUrl } from '../art/icons.ts';
import { h, clear } from '../engine/dom.ts';
import { items } from '../content/index.ts';
import type { RuleId, TrickId } from '../content/types.ts';
import { onLang, type T } from '../engine/i18n.ts';
import type { Game } from '../game.ts';
import type { HandState } from '../game/duel.ts';
import { facts, type Belief, type Fact } from '../game/infer.ts';
import { PARTS, type Part } from '../game/talk.ts';
import { changed, type Note, type ReaderState } from '../game/reader.ts';
import { blotShape, brushShape, paperShape, tissueShape } from '../ui/ink.ts';
import { whole } from '../ui/loud.ts';
import { PAGE, PART, S } from '../ui/strings.ts';

/** What a trick does, and when it does nothing: whoever keeps it for the last two cards has to know before they get there. */
export const trickText = (g: Pick<Game, 'tr'>, id: TrickId): string => { const x = items.tricks[id]; return g.tr(x?.rule ?? '') + (id === 'photo' || id === 'sweater' ? '' : ' ' + g.tr(S.notLast)); };
/** Notebook, tricks and buttons around the table. */
export class Hud {
  private notes = h('div.notes.away'); private head = h('div.head'); private rows = new Map<Part, { row: HTMLElement; em: HTMLElement; now: string }>();
  private bag = h('div.tricks'); private stake = h('div.stakebox'); private tip = h('div.tip.off'); private keys = h('div.keys'); private wall = h('div.wall'); private wallAt = -1;
  private page = h('div.onyou.away'); private lines = new Map<'hold' | 'let' | 'lift' | 'home', HTMLElement>(); private open = false; private guess = new Map<Part, 0 | 1 | 2>(); private last: [Belief, HandState, readonly Part[] | null] | null = null;
  readonly feed: HTMLButtonElement; readonly take: HTMLButtonElement; private bar = h('span.bar'); private tipFor: TrickId | null = null; trickAt = -1;
  onTrick: (id: TrickId) => void = () => {}; onFeed: (down: boolean) => void = () => {}; onTake: () => void = () => {};

  constructor(private g: Game) {
    const hud = g.ui.hud; this.notes.append(this.head, ...PARTS.map((p) => { const em = h('em'), row = h('div.row', { onclick: () => this.pencil(p) }, h('i', { style: { backgroundImage: iconUrl(p, 108, STAMP[p]) } }), em); this.rows.set(p, { row, em, now: '' }); return row; }));
    this.feed = h('button.feed.off', { onpointerdown: () => this.onFeed(true), onpointerup: () => this.onFeed(false), onpointerleave: () => this.onFeed(false), onpointercancel: () => this.onFeed(false) }, h('i', { style: { backgroundImage: bulbUrl('warm') } }), h('span.label', null, g.tr(S.light)), h('small', null, g.tr(S.lightHold)), this.bar) as HTMLButtonElement;
    this.take = h('button.takeit.off', { onclick: () => this.onTake() }, g.tr(S.take)) as HTMLButtonElement; hud.append(this.notes, this.page, this.stake, this.bag, this.feed, this.take, this.tip, this.keys, this.wall); this.rules(g.run?.rules ?? []);
    this.notes.style.backgroundImage = paperShape(378, 330, 4, '#fff6e4', '#0b0712', true); const off = onLang(() => { if (this.notes.isConnected) this.again(); else off(); }); this.feed.style.backgroundImage = brushShape(470, 96, 3, '#07050b', '#ffc861'); this.take.style.backgroundImage = brushShape(400, 150, 2, '#d9155a', '#07050b'); clear(this.keys);
  }
  /** What stands on the table right now, so that a change of language in the options reaches it too. */
  private now: { acting?: number; stake?: number; feed?: T; take?: T; notes?: Parameters<Hud['write']> } = {};
  private again(): void { const n = this.now; this.feed.querySelector('small')!.textContent = this.g.tr(S.lightHold); if (n.acting !== undefined) this.masks(n.acting); if (n.stake !== undefined) this.price(n.stake); this.feed.querySelector('.label')!.textContent = this.g.tr(n.feed ?? S.light); this.take.textContent = this.g.tr(n.take ?? S.take); if (n.notes) { for (const r of this.rows.values()) r.now = ''; this.write(...n.notes); } this.hideTip(); }
  // ---------------------------------------------------------------- notebook
  show(on: boolean): void { this.notes.classList.toggle('away', !on); if (!on) this.shut(); this.stake.classList.toggle('off', !on); this.bag.classList.toggle('away', !on); if (!on) { this.feed.classList.add('off'); this.take.classList.add('off'); this.hideTip(); this.hint(''); } }
  /** She has got a light: for this one draw nothing about her is acted. */
  fed(): void { clear(this.head); this.head.append(this.g.tr(S.nFed)); for (const p of PARTS) { const r = this.rows.get(p)!; if (p === 'mouth' || r.row.classList.contains('gone')) continue; r.now = 'fed'; r.em.textContent = this.g.tr(S.real); r.em.className = 'ink real new'; } }
  masks(n: number): void { this.now.acting = n; clear(this.head); for (let i = 0; i < n; i++) this.head.append(h('i.mask', { style: { backgroundImage: iconUrl('mask', 90) } })); this.head.append(this.g.tr(n === 0 ? S.nAct0 : n === 1 ? S.nAct1 : S.nAct, { n })); }
  /** Your own mark: a click on a part that is still open goes from ? to ACTING? to REAL? and back. */
  private pencil(p: Part): void { const r = this.rows.get(p)!; if (!this.last || !r.em.classList.contains('pencil')) return; this.guess.set(p, (((this.guess.get(p) ?? 0) + 1) % 3) as 0 | 1 | 2); this.g.snd.sfx('pencil', { vol: 0.6 }); this.write(...this.last); }
  /** A new hand, or the lie has moved: your marks are worth nothing any more. */
  rub(): void { this.guess.clear(); }
  /** Pencil: who was acting in the hand before. Ink: what is certain now. */
  write(b: Belief, s: HandState, old: readonly Part[] | null): void {
    this.last = this.now.notes = [b, s, old];
    const f = facts(b); for (const p of PARTS) {
      const r = this.rows.get(p)!, gone = s.cfg.hidden.includes(p) || (p === 'mouth' && s.cfg.mouth === 'none'); let t = '', c = ''; const k: Fact = gone ? '?' : f[p];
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
  price(n: number, all = false): void { this.now.stake = n; this.stake.textContent = this.g.tr(all ? S.stakeAll : n > 0 ? S.stake : S.free, { n }); this.stake.classList.toggle('hot', n >= 3 || all); this.stake.classList.toggle('all', all); }
  /** The last two cards: no numbers now. */
  close(on: boolean): void { this.stake.style.opacity = on ? '0' : ''; }
  /** Each key also carries the button that does the same on a pad; style.css shows whichever was used last. */
  hint(html: string): void { this.keys.innerHTML = html.replace(/<kbd>(OK|F|E)</g, (_m, k: string) => `<kbd data-b="${{ OK: 'A', F: 'X', E: 'Y' }[k]}">${k}<`); }
  canFeed(on: boolean, label: T = S.light): void { this.now.feed = label; this.feed.classList.toggle('off', !on); const e = this.feed.querySelector('.label'); if (e) e.textContent = this.g.tr(label); }
  feeding(k: number): void { this.bar.style.width = `${Math.round(k * 420)}px`; }
  canTake(on: boolean, label: T = S.take): void { this.now.take = label; this.take.classList.toggle('off', !on); this.take.textContent = this.g.tr(label); }
  // ---------------------------------------------------------------- tricks
  tricks(list: readonly TrickId[], ok: (id: TrickId) => boolean): void {
    clear(this.bag); list.forEach((id, i) => { const b = h('button.trick', { onpointerenter: (e: Event) => { if ((e as PointerEvent).pointerType === 'mouse') this.showTip(id, b); }, onpointerleave: (e: Event) => { if ((e as PointerEvent).pointerType === 'mouse') this.hideTip(); }, onclick: () => { if (this.g.input.mode === 'touch' && this.tipFor !== id) { this.showTip(id, b); return; } this.onTrick(id); } }, h('i', { style: { backgroundImage: iconUrl(id, 160) } })); b.style.backgroundImage = blotShape(132, i + 3, '#1d1233', '#ff3d8b'); if (!ok(id)) b.classList.add('no'); this.bag.append(b); });
    if (this.trickAt >= list.length) this.trickAt = -1;
  }
  /** Keyboard and pad: walk through the tricks. */
  walk(list: readonly TrickId[], d: number): void { if (!list.length) return; this.trickAt = this.trickAt < 0 ? 0 : (this.trickAt + d + list.length) % list.length; [...this.bag.children].forEach((e, i) => e.classList.toggle('sel', i === this.trickAt)); this.showTip(list[this.trickAt], this.bag.children[this.trickAt] as HTMLElement); this.g.snd.sfx('ui_move'); }
  leaveTricks(): void { this.trickAt = -1; for (const e of this.bag.children) e.classList.remove('sel'); this.hideTip(); }
  private showTip(id: TrickId, _at: HTMLElement): void { this.hideTip(); const x = items.tricks[id]; this.tipFor = id; clear(this.tip); this.tip.append(h('b', null, this.g.tr(x?.name ?? id)), h('span', null, ...whole(trickText(this.g, id)))); /* never over HOLD ON and LET GO */ this.tip.classList.toggle('up', this.g.ui.choosing); this.tip.classList.remove('off'); this.tip.style.backgroundImage = paperShape(520, this.tip.offsetHeight, 6); }
  /** The house rules that hold tonight, on the wall next to the menu. */
  rules(list: readonly RuleId[]): void {
    clear(this.wall); list.forEach((id, i) => { const b = h('button.rule', { onpointerenter: (e: Event) => { if ((e as PointerEvent).pointerType === 'mouse') this.ruleTip(i); }, onpointerleave: (e: Event) => { if ((e as PointerEvent).pointerType === 'mouse') this.hideTip(); }, onclick: () => (this.wallAt === i && this.g.input.mode === 'touch' ? this.hideTip() : this.ruleTip(i)) }, h('i', { style: { backgroundImage: iconUrl(id, 140, '#17101f') } })); b.style.backgroundImage = paperShape(104, 104, i + 5); this.wall.append(b); });
  }
  /** Without a number: the next one, then none. For the notes key. */
  ruleTip(i = this.wallAt + 1): void { const list = this.g.run?.rules ?? []; if (i >= list.length) { this.hideTip(); return; } this.wallAt = i; const x = items.rules[list[i]]; clear(this.tip); this.tip.append(h('b', null, this.g.tr(x?.name ?? list[i])), h('span', null, ...whole(this.g.tr(x?.rule ?? '')))); this.tip.classList.remove('off'); this.tip.classList.add('atwall'); this.tip.style.backgroundImage = paperShape(520, this.tip.offsetHeight, 6); }
  hideTip(): void { this.wallAt = -1; this.tip.classList.remove('atwall', 'up'); this.tipFor = null; this.tip.classList.add('off'); }
}
