import type { Bark, BarkKind, Barks, BulbId, T, TrickId } from '../content/types.ts';
import { clamp, outCubic } from '../engine/ease.ts';
import { vibrate, type Key } from '../engine/input.ts';
import { apply, invert } from '../engine/gfx.ts';
import type { Pt } from '../engine/stage.ts';
import type { Game } from '../game.ts';
import { likes, wool } from '../content/faces.ts';
import { extra, items } from '../content/index.ts';
import { canFeed, deal, feed, give, isRisky, plan, shuffles, spare, take, touch, trusting, type Card, type HandState } from '../game/duel.ts';
import { newBelief, observe, shifted, type Belief } from '../game/infer.ts';
import { listName, nextLine } from '../game/lines.ts';
import { changed, type Cue } from '../game/reader.ts';
import { handsIn, lights, nextOut, price, putOut, roll, SOCKETS, type Ready } from '../game/run.ts';
import { LIVE, PARTS, type Part } from '../game/talk.ts';
import { photo, sugar, takeback, usable } from '../game/tricks.ts';
import { MOVED, S, TEACH } from '../ui/strings.ts';
import { h } from '../engine/dom.ts';
import { closeUp } from '../ui/closeup.ts';
import { cutin } from '../ui/cutin.ts';
import { Grip, Hud } from './hud.ts';
import { bark, pose } from './play.ts';

/** The card game on the table. Rules live in src/game; here they get hands, eyes and time. */
export type Act = { take: number } | { feed: number } | { trick: TrickId };
/** Plays instead of a person: the test robot. */
export interface Robot { point(d: Duel): Act; lift(d: Duel, asked: number): number; hold(d: Duel, asked: number): boolean; honest(d: Duel, asked: number): boolean }
export interface HandOpt {
  ready: Ready; barks: Barks; belief: Belief; /** Who was acting in the hand before, for the pencil. */ old: Part[] | null; notes: boolean; practice?: boolean; candle?: boolean; quiet?: boolean; asks?: boolean;
  /** By candle she points at the Blackout herself. */ tells?: Bark[];
  /** Something that happens in the middle of the hand (night 6: the smile comes off). Returns the new state. */ middle?: (d: Duel) => Promise<HandState>;
  /** Two cards left on your draw. Return true when this scene has taken over (night 7). */ last?: (d: Duel) => Promise<boolean>;
}
export interface HandEnd { s: HandState; belief: Belief; wool: boolean; lied: boolean; asked: number; noticed: boolean; stopped: boolean }

/** What a card with a bow is worth. */ const BOW = 2;
/** Bulbs that make a part of her honest. */ const TINTED: readonly (BulbId | undefined)[] = ['rose', 'mint', 'violet'];
/** Small talk. It falls away when something else is being read; everything that matters waits for its turn. */ const SMALL: readonly BarkKind[] = ['youDodged', 'sheDodged', 'thrice']; /** Lines about who has got the Blackout. */ const WHO: readonly BarkKind[] = ['youTook', 'youDodged', 'sheTook', 'sheDodged'];
/** Lessons that were waiting when the player played on. The next time they come first. */ const late = new Set<string>();
export class Duel {
  s!: HandState; hud: Hud; belief: Belief; wool = false; letter = false; torch = false; before: HandState | null = null; sel = -1; lied = false; asked = 0; noticed = false; stopped = false; readonly sym = new Map<number, Card['sym']>(); private tok = 0; private draws = 0; private thrice = false; private ritual = false; /** How much larger the piles of pairs are while the camera is closer. */ private near = 1; private middleDone = false; private barks: Barks; /** The paper about the bulbs lies there: one of them rings. */ private calls = false; /** And it is still being read: no button yet. */ private early = false; private known = new Set<number>(); /** What was believed before the flashlight showed a card of this draw. */ private unlit: Belief | null = null; /** She has cards to shuffle before your next draw. */ private stale = false; /** Who was acting in the hand before, in pencil, until she moves a lie. */ private pencil: Part[] | null; private visited = new Map<number, number>();
  constructor(readonly g: Game, readonly o: HandOpt) { this.hud = new Hud(g); this.belief = o.belief; this.barks = o.barks; this.pencil = o.old; g.ui.lines.speech.floor = () => (g.world.hers.length > 5 ? 650 : Infinity); if (import.meta.env.DEV) Object.assign(window, { __duel: this }); }
  get r() { return this.g.run!; } /** As it is now: a mouth can come off in the middle of a hand. */ get cfg() { return this.s?.cfg ?? this.o.ready.cfg; }
  setBarks(b: Barks): void { this.barks = b; }
  /** How she looks when a card has gone her way, or not. */
  private mood(glad: boolean): void { const painted = this.cfg.mouth !== 'none' && !this.o.quiet; void pose(this.g, glad ? { eyes: 'happy', ant: 'up', wings: 'open', ...(painted ? { mouth: 'grin' as const } : {}) } : { eyes: 'cross', ant: 'flat', wings: 'fold', ...(painted ? { mouth: 'pout' as const } : {}) }); }
  /** One of her short lines, as soon as the last thing has been read. `stay`: it stands there until the player does the next thing. */
  say(k: BarkKind, hold = 0, stay = false, found: readonly Part[] = []): void {
    // The house rule where the Blackout wins: what she says about who has got it would be the wrong way round. There her face says enough.
    if (this.s?.cfg.lucky && WHO.includes(k)) { this.g.ui.soon(() => this.mood(k === 'youDodged' || k === 'sheTook')); return; } const { g, r } = this, l = this.barks[k], list = listName(r.endless ? 'x' : r.night, this.o.candle ? 'c' : this.o.quiet || this.barks !== this.o.barks ? 'q' : '', k); if (!l?.length || (SMALL.includes(k) && g.ui.talking)) return; g.ui.soon(() => { const b = this.line(list, l, ({ of }) => of === undefined || of === found.length || found.includes(of as Part)); bark(g, this.ritual && b?.pose?.body ? { ...b, pose: { ...b.pose, body: 'sit' } } : b, hold, stay); }); /* with two cards left her eyes are all you have: she does not duck then */ }
  /** She has won, and because of the sweater no light goes out. Then she cannot talk about the one she has just kissed. */
  offended(): void { this.g.ui.soon(() => bark(this.g, this.line('wool', wool), 2.2)); }
  /** What she says next from one of her lists. When tonight has used it up, only the face that goes with it. */
  private line(list: string, l: readonly Bark[], fits: (b: Bark) => boolean = () => true): Bark | null { if (!l.length) return null; const i = nextLine(this.g.data.bags, (this.r.told ??= []), list, l.length, undefined, (at) => fits(l[at])), pose = l[Math.floor(Math.random() * l.length)].pose; return i >= 0 ? l[i] : pose ? { pose } : null; }
  private knows(k: keyof typeof TEACH): boolean { return this.g.data.taught.includes('t.' + k); }
  /** A lesson on paper. Shown once in a lifetime, after what she has just said. Only a paper that was really there counts as shown. */
  teach(k: keyof typeof TEACH, always = false, text: T = TEACH[k]): boolean {
    const { g } = this; if (this.knows(k) && !always) return false; if (late.has(k)) g.ui.acted(); late.add(k);
    g.ui.soon(() => { late.delete(k); g.first('t.' + k); g.snd.sfx('page', { vol: 0.5 }); g.ui.put('paper', text); if (k !== 'tookIt' && k !== 'notOver' && k !== 'believes') /* these speak of this moment, no page of the rules has them */ g.ui.keep(g.first('kept') || k === 'paint'); /* her mouth changes its rule: worth saying a second time where the rules are */ if (k === 'light') { this.calls = this.early = true; this.hud.canFeed(false); } });
    if (k === 'light') g.ui.soon(() => { this.early = false; if (g.spot === 'draw') { this.buttons(true); this.hud.feed.classList.add('new'); g.snd.sfx('card_place', { vol: 0.6 }); } }); return true; // first the paper, and when it has been read the button it speaks of
  }
  /** A lesson that matters now: the game waits until it has been read. */
  private async lesson(k: keyof typeof TEACH, text?: T): Promise<boolean> { const { ui } = this.g; if (this.knows(k)) return false; await ui.heard(); ui.acted(); this.teach(k, false, text); await ui.next(); ui.hush('paper'); return true; }

  // ================================================================ the hand
  async play(): Promise<HandEnd> {
    await this.deal(); while (!this.s.over && !this.stopped) { if (this.s.turn === 'you') await this.yours(); else await this.hers(); } if (!this.stopped) await this.close();
    return { s: this.s, belief: this.belief, wool: this.wool, lied: this.lied, asked: this.asked, noticed: this.noticed, stopped: this.stopped };
  }
  private async deal(): Promise<void> {
    const { g, r } = this, w = g.world, L = w.lumi, s = deal(this.cfg, roll(r, (x) => x.int(2 ** 31))); this.s = s; for (const c of [...s.you, ...s.lumi]) this.sym.set(c.id, c.sym);
    cutin(g, null); w.clearCards(); L.hands = 'cards'; L.gaze = { x: 0, y: 0.7 }; g.snd.sfx('card_shuffle'); this.hud.write(this.belief, s, this.pencil); this.hud.price(price(s)); if (this.o.notes) this.hud.show(true); this.hud.tricks(r.tricks, () => false); this.stakes();
    for (const c of [...s.you, ...s.lumi]) { const v = w.add(c, 'fly'); v.jump(960, 790, 0, 0.5); v.z = -1; } await g.wait(260);
    const a = [...s.lumi], b = [...s.you]; while (a.length || b.length) { const x = a.shift(); if (x) { w.hers.push(x.id); w.layout(); g.snd.sfx('card_deal', { vol: 0.6 }); await g.wait(52); } const y = b.shift(); if (y) { w.you.push(y.id); w.layout(); g.snd.sfx('card_deal', { vol: 0.7, rate: 1.1 }); await g.wait(52); } }
    await g.wait(320); L.gaze = null; const tints = this.o.ready.burning.filter((i) => TINTED.includes(r.bulbs[i]?.kind)); if (tints.length) for (const i of tints) await this.tint(i); else this.say('deal'); await this.allIn(); if (s.turn === 'lumi' && !this.o.practice) { const t = this.flag(S.herFirst); await g.wait(950); t.remove(); }
  }
  /** A coloured bulb does its work in this hand: it flares up, and the paper says for whom. That is all she has to say about this deal, too. */
  private async tint(i: number): Promise<void> { const { g, r } = this, b = g.world.bulbs[i], k = r.bulbs[i].kind as 'rose' | 'mint' | 'violet'; if (!b) return; await g.ui.heard(); g.snd.sfx('bulb_on', { vol: 0.8 }); b.hot = 1; b.swing.kick(0.9); g.ui.put('paper', S.tints[k]); g.ui.fadeAfter('paper', 3.4); await g.wait(500); await g.ui.heard(); b.hot = 0; this.quip('bulbs', k, 'grin'); }
  /** What the painted mouth has to say about a trick or a coloured bulb, once a week. Only the mouth moves: the rest of her may be in the middle of a sign. */
  private quip(kind: 'tricks' | 'bulbs', id: string, mouth: 'pout' | 'open' | 'smile' | 'grin' = 'open'): void { const { g, r } = this, k = `quip.${id}`, say = (items[kind] as Record<string, { lumi?: Bark['say'] }>)[id]?.lumi; if (!say || r.flags[k] || this.s.cfg.mouth === 'none') return; r.flags[k] = true; g.ui.soon(() => bark(g, { say, pose: { mouth } }, 3.4)); }
  /** A word on the edge of the table, between her cards and yours. */
  private flag(text: (typeof S)['go']): HTMLElement { const e = h('div.whose', null, this.g.tr(text)); this.g.ui.top.append(e); return e; }
  private mine: HTMLElement | null = null; private yourTurn(on: boolean): void { this.mine?.remove(); this.mine = on ? this.flag(S.go) : null; }
  /** Lip prints on the bulbs she would take now. */
  stakes(): void { const lit = lights(this.r), n = this.wool ? 0 : lit ? price(this.s) : -1, all = lit > 0 && n >= lit; const at = new Set(nextOut(this.r, Math.max(0, n))); this.g.world.bulbs.forEach((b, i) => { b.stake = at.has(i) ? 1 : 0; }); this.hud.price(n, all); }
  /** Everything on the table: say it once, before it can happen. */ private async allIn(): Promise<boolean> { return !this.wool && !this.o.practice && price(this.s) >= Math.max(1, lights(this.r)) && this.lesson('allIn'); }

  // ================================================================ your turn
  private async yours(): Promise<void> {
    const { g, r } = this, w = g.world; this.hud.shut(true);
    if (this.o.last && this.s.lumi.length === 2) this.s = { ...this.s, lumi: [...this.s.lumi].sort((a, b) => Number(a.sym === 'blackout') - Number(b.sym === 'blackout')) }; // At the end of the week the card with the window lies on the side of the window: her antennae mean both.
    if (this.stale) { this.stale = false; await this.shuffle(); }
    // Also when the Blackout is with you and this draw plays itself: whoever keeps it to the end would never see her lose her smile.
    if (this.o.middle && !this.middleDone && (this.draws >= 1 || this.s.lumi.length <= 3)) { this.middleDone = true; await g.ui.heard(); g.ui.hush(); this.neutral(); this.hud.show(false); this.s = await this.o.middle(this); this.belief = newBelief(0); this.hud.show(true); this.hud.write(this.belief, this.s, null); this.stakes(); }
    if (!isRisky(this.s)) { this.calm(); if (!r.endless && !this.o.practice) await this.lesson('safe'); await g.wait(260); const id = roll(r, (x) => x.pick(this.s.lumi).id); await this.takeCard(id, true); return; }
    if (this.s.lumi.length === 2 && !this.ritual) this.setRitual(true); if (this.s.lumi.length === 2 && this.o.last) { if (await this.o.last(this)) { this.stopped = true; return; } }
    this.sel = -1; this.torch = false; this.unlit = null; this.visited.clear(); this.known = new Set([...this.known].filter((id) => this.s.lumi.some((c) => c.id === id))); w.unmark(); this.marksBow(); this.hud.talk(this.s.voices!.map((v) => v.part)); this.neutral(); const taught = this.lessons();
    if (this.o.tells) { const odd = this.s.lumi.find((c) => c.sym === 'blackout')!.id; await g.ui.heard(); bark(g, this.line('candle.tells', this.o.tells), 3, true); await g.wait(500); this.select(odd, true, false); w.lumi.gaze = this.lookAt(odd); }
    else if (this.ritual && !taught) this.say('last', 3);
    this.yourTurn(true); for (;;) {
      this.buttons(true); const a = g.robot ? await g.wait(40).then(() => g.robot!.point(this)) : await this.point(); this.buttons(false);
      if ('feed' in a) await this.light(a.feed); else if ('trick' in a) await this.trick(a.trick); else if (this.torch) await this.shine(a.take); else { await this.takeCard(a.take, false); return; }
    }
  }
  /** She shuffles in front of you. What you knew about a place is gone; what you know about her is not. */
  private async shuffle(): Promise<void> {
    const { g } = this, w = g.world; for (const id of this.known) { const v = w.cards.get(id); if (v) v.seen = false; } this.known.clear(); w.unmark(); w.selected = -1; w.lumi.gaze = { x: 0, y: 0.95 }; g.snd.sfx('card_shuffle', { vol: 0.6, rate: 1.12 });
    for (const k of [0, 1, 2, 3, 0]) { w.pack(k); if (k === 3) w.hers.splice(0, w.hers.length, ...this.s.lumi.map((c) => c.id)); await g.wait(k ? 95 : 105); } w.layout(); await g.wait(190); w.lumi.gaze = null;
  }
  private marksBow(): void { for (const c of this.s.lumi) { const v = this.g.world.cards.get(c.id); if (v) v.bow = c.bow; } }
  private buttons(on: boolean): void { const { g } = this, feedOk = on && !this.o.practice && !this.o.candle && !this.o.quiet && (g.run!.endless || (this.knows('light') && !this.early)) && canFeed(this.s, lights(this.r)); this.hud.canFeed(feedOk, S.light, !this.s.cfg.acting.length); this.hud.canTake(on && g.input.mode === 'touch' && this.sel >= 0, this.torch ? S.look : S.take); this.hud.tricks(this.r.tricks, (id) => on && usable(this.s, id, this.ctx()) === 'ok'); }
  private ctx() { return { before: this.before, wool: this.wool, letter: this.letter, torch: this.torch, lifted: this.g.world.liftedYou >= 0 ? this.g.world.liftedYou : null }; }
  private lookAt(id: number): { x: number; y: number } { const [x, y] = this.g.world.cardSpot(id); return { x: clamp((x - 960) / 330, -1, 1), y: clamp((y - 430) / 260, 0.2, 1) }; }

  /** Select a card: her eyes jump at once, her body answers after a short rest. `you`: it was the player, who has moved on from what stood there. */
  private select(id: number, sound = true, you = sound): void {
    const { g } = this, w = g.world, L = w.lumi; if (id === this.sel) return; if (sound) this.yourTurn(false); this.sel = id; w.selected = id; w.layout(); const i = w.hers.indexOf(id); if (sound) { g.snd.note(i); g.snd.sfx('card_hover', { vol: 0.35 }); } L.gaze = this.lookAt(id); L.focus(); this.tok++; const t = this.tok; void g.dir.wait(g.robot ? 1 : 110).then(() => { if (t === this.tok) this.react(id); });
    const n = (this.visited.get(id) ?? 0) + 1; this.visited.set(id, n); if (n === 3 && !this.thrice && !this.ritual) { this.thrice = true; this.say('thrice'); } if (you) { g.ui.stir(); if (L.body !== 'sit') L.sit('sit'); /* she may be under the table with her last line: now she has to show her face */ } if (g.input.mode === 'touch') { this.hud.canTake(true, this.torch ? S.look : S.take); vibrate(6); }
  }
  /** Each part that speaks perks up at its own card and rests at the others. */
  react(id: number): void {
    const { g, s } = this, L = g.world.lumi, t = this.tok; L.still = true; for (const v of s.voices ?? []) { if (v.card !== id) this.rest(v.part); else if (v.late) { this.rest(v.part); void g.dir.wait(600).then(() => { if (t === this.tok) this.perk(v.part, id, true); }); } else this.perk(v.part, id, false); }
    void g.dir.wait(420).then(() => { if (t === this.tok) L.still = false; });
  }
  private perk(p: Part, id: number, late: boolean): void {
    const { g } = this, L = g.world.lumi; L.hot[p] = 1; if (p === 'eyes') { L.eyes('wide'); L.pop(); L.blush = 0.7; } else if (p === 'antennae') { L.antennae(late ? 'twitch' : 'up'); if (late) void g.dir.wait(260).then(() => { if (L.hot.antennae) L.antennae('up'); }); g.snd.sfx('ant_twitch', { vol: 0.6 }); } else if (p === 'wings') { L.wings('open'); L.flutter(late ? 1 : 0.42); g.snd.sfx('wing_open', { vol: 0.6 }); } else { L.mouth('grin'); g.snd.hum('yes', { vol: 0.4 }); }
    if (g.world.mark(id, p)) { g.snd.sfx('press', { vol: 0.55, delay: 70 }); if (this.o.practice && g.first('t.stamp')) g.ui.put('paper', TEACH.stamp); }
  }
  private rest(p: Part): void { const L = this.g.world.lumi; L.hot[p] = 0; if (p === 'eyes') { L.eyes('calm'); L.blush = 0; } else if (p === 'antennae') L.antennae('calm'); else if (p === 'wings') L.wings('calm'); else if (this.cfg.mouth !== 'none') L.mouth('flat'); }
  /** How she sits when nothing is pointed at. */
  neutral(): void { const L = this.g.world.lumi; for (const p of ['eyes', 'antennae', 'wings'] as const) this.rest(p); L.hot.mouth = 0; if (this.s.cfg.mouth === 'none' && !this.o.practice) L.mouth('none'); else L.mouth(this.s.voices?.some((v) => v.part === 'mouth') ? 'flat' : 'smile'); L.sit('sit'); L.gaze = null; L.still = false; }
  private calm(): void { this.neutral(); this.g.world.selected = -1; this.sel = -1; this.g.world.unmark(); this.hud.talk([]); }

  private point(): Promise<Act> {
    const { g } = this, w = g.world, inp = g.input; return new Promise((done) => {
      let before = this.sel, at = 0, from: Pt = { x: 0, y: 0 }, moved = false, walking = false, meant = false, mark = -1; const born = performance.now();
      /** The light that costs you least is the one she would take next. Of those that are worth the same it is the first that no paper and no bubble lies on, because this one rings. */
      const next = (): number => { if (w.bulbs[mark]?.on && !g.ui.covers(w.bulbAt(mark))) return mark; const all = nextOut(this.r, SOCKETS), kind = (i: number) => this.r.bulbs[i].kind; return (mark = all.find((i) => kind(i) === kind(all[0]) && !g.ui.covers(w.bulbAt(i))) ?? all[0] ?? -1); };
      const grip = new Grip(g, this.hud, { need: () => Math.max(0.05, g.data.settings.hold), call: () => (this.calls && may() ? next() : -1), done: (i) => end({ feed: i }) });
      const end = (a: Act) => { g.spot = ''; off(); this.hud.hint(''); g.ticks.delete(tick); this.hud.onFeed = () => {}; this.hud.onTake = () => {}; this.hud.onTrick = () => {}; this.hud.leaveTricks(); grip.end(); this.calls = this.early = false; done(a); };
      const grab = () => { if (this.sel >= 0 && performance.now() - born > 250) end({ take: this.sel }); }; // the click that ended a line is not the click that takes a card
      const may = () => !this.hud.feed.classList.contains('off'); const start = (i: number) => i >= 0 && may() && grip.start(i);
      /** As long as the flashlight is on, its paper comes back after everything else that is said. */ const lamp = () => { const { ui } = g; if (this.torch && !ui.talking && !Object.values(ui.lines).some((l) => l.on)) ui.put('paper', S.torch); };
      const tick = (dt: number) => { grip.tick(dt); lamp(); };
      const near = (p: Pt): number => { let best = -1, d = 1e9; for (const id of w.hers) { const [x] = w.cardSpot(id); const q = Math.abs(p.x - x); if (q < d) { d = q; best = id; } } return best; };
      const tryTrick = (id: TrickId) => { const why = usable(this.s, id, this.ctx()); if (why === 'ok') end({ trick: id }); else this.hud.refuse(id, S.why[why]); };
      const off = g.listen({
        move: (p, touch) => { if (touch) { if (!inp.down) return; if (Math.hypot(p.x - from.x, p.y - from.y) > 22) moved = true; if (grip.i >= 0) { if (moved) grip.stop(); return; } if (from.y > 480) this.select(near(p)); return true; } const id = w.cardAt(p, 'hers'); if (id >= 0) this.select(id); const b = may() ? w.bulbHit(p) : -1; grip.hover(b); g.stage.root.style.cursor = id >= 0 || (b >= 0 && w.bulbs[b].on) ? 'pointer' : ''; },
        down: (p, touch) => { from = { ...p }; at = performance.now(); moved = false; before = this.sel; const b = w.bulbHit(p); if (b >= 0 && start(b)) return true; if (touch) { if (p.y > 480) this.select(near(p)); return true; } const id = w.cardAt(p, 'hers'); if (id >= 0) { if (id === this.sel) grab(); else this.select(id); return true; } },
        up: (p, touch) => { grip.stop(); if (touch && !moved && performance.now() - at < 260 && this.sel === before && this.sel >= 0 && w.cardAt(p, 'hers') === this.sel) grab(); return true; },
        key: (k: Key) => {
          if (walking) { if (k === 'left' || k === 'right') this.hud.walk(this.r.tricks, k === 'left' ? -1 : 1); else if (k === 'ok') tryTrick(this.r.tricks[this.hud.trickAt]); else { walking = false; this.hud.leaveTricks(); } return true; }
          if (k === 'left' || k === 'right') { const n = w.hers.length, i = w.hers.indexOf(this.sel), d = k === 'left' ? -1 : 1; meant = true; this.yourTurn(false); this.select(w.hers[i < 0 ? (d < 0 ? n - 1 : 0) : (i + d + n) % n]); return true; }
          if (k === 'ok' || k === 'up') { if (meant) grab(); else if (performance.now() - born > 250) { meant = true; if (this.sel < 0) this.select(w.hers[0]); const v = w.cards.get(this.sel); if (v) v.shake = 0.3; g.snd.sfx('card_hover'); } return true; } /* whoever is still pressing Enter to read on has not chosen this card: it only hops */
          if (k === 'light') { start(next()); return true; } if (k === 'trick') { if (this.r.tricks.length) { walking = true; this.hud.walk(this.r.tricks, 0); } return true; } if (k === 'note' && this.r.rules.length) { this.hud.ruleTip(); return true; } return false;
        },
        keyUp: (k) => { if (k === 'light') grip.stop(); },
      });
      this.hud.onFeed = (d) => { if (d) start(next()); else grip.stop(); }; this.hud.onTake = grab; this.hud.onTrick = tryTrick; g.ticks.add(tick); this.hud.hint('yours'); g.spot = 'draw'; if (g.input.mode === 'keys' && this.sel < 0) this.select(w.hers[0], false); // with keys a card is always chosen, and you see which
    });
  }

  /** True when a sheet of paper came up. Then she stays quiet for a moment. One lesson for a draw: the first in this list that is true now and new to you. A paper that the player was too fast for comes back at the next draw. */
  private lessons(): boolean {
    const { r, g, s } = this, n = r.night, h = r.hand, mode = g.input.mode, acting = s.cfg.acting.length; if (r.endless) return false; if (this.o.practice) { if (r.again) return false; /* nobody is a beginner in the second week */ if (this.draws === 0) g.ui.put('paper', mode === 'touch' ? TEACH.pointTouch : mode === 'keys' ? TEACH.pointKeys : TEACH.point); return true; } if (this.o.candle || this.o.quiet) return false;
    const due: [boolean, keyof typeof TEACH][] = [
      [this.ritual, 'last'], [n === 1 && s.cfg.mouth === 'act' && !this.ritual, 'mouth'], [!!this.o.ready.plan.who, 'antennae'], [n === 1 && !acting, 'body'], [n === 1 && h > 0 && this.draws > 0, 'mix'], [n === 2 && acting > 0, 'parts'], [n >= 4 && s.cfg.mouth === 'paint', 'paint'],
      [(n > 2 || (n === 2 && h > 0)) && acting > 0 && canFeed(s, lights(r)), 'light'], [n >= 3 && r.tricks.length > 0, 'trick'], [PARTS.some((p) => !s.voices!.some((v) => v.part === p)) && !s.cfg.hidden.length, 'pale'],
    ];
    return due.some(([now, k]) => now && this.teach(k));
  }

  // ---------------------------------------------------------------- taking a card
  async takeCard(id: number, free: boolean): Promise<void> {
    const { g, r } = this, w = g.world, L = w.lumi, prev = this.s, v = w.cards.get(id)!; this.yourTurn(false); this.tok++; this.draws += free ? 0 : 1; if (!free) { this.belief = observe(this.unlit ?? this.belief, prev, id, this.safe()); this.unlit = null; g.ui.acted(); g.ui.hush('paper', 'tell'); }
    const sure = !free && this.o.quiet && prev.voices!.some((x) => x.card === id) && (this.visited.get(id) ?? 0) > 0; const x = take(prev, id); this.s = x.state; const [px, py] = w.cardPos(id); v.zone = 'fly'; v.z = 50; v.jump(px, py, v.r.x, v.s.x); v.marks = []; v.bow = false; w.hers.splice(w.hers.indexOf(id), 1); w.selected = -1; this.sel = -1; w.layout(); L.still = false; for (const p of ['eyes', 'antennae', 'wings', 'mouth'] as const) L.hot[p] = 0; L.blush = 0;
    g.snd.sfx('card_take'); v.to(960, free ? 760 : 700, 0, free ? 1 : 1.25); L.gaze = { x: 0, y: 0.8 }; /* her eyes stay in sight above the card */ await g.wait(free ? 300 : 330); v.flip.to = 1; g.snd.sfx('card_flip'); await g.wait(free ? 280 : x.blackout ? 210 : 330);
    const note = (): void => this.hud.write(this.belief, { ...prev, fed: false }, this.pencil);
    if (x.blackout) { if (!free) void g.dir.wait(640).then(note); await this.gotIt(v.id, !!x.pair); }
    else {
      let learned: 'bare' | 'moved' | null = null; const live = x.called.filter((p) => p !== 'mouth');
      if (!free) { note(); v.to(960, 850, -0.03, 0.96); if (x.called.length) learned = await this.called(x.called); else if (!this.ritual || !this.s.over) this.dodge(); if (x.bow) { r.dust += BOW; g.purse.gain(BOW, true); } }
      await this.pair(id, x.pair!.id, 'you', free);
      // What it means that you caught her comes before she goes on, or it would speak of something that is long over.
      if (learned) await this.lesson(learned, learned === 'moved' && live.length < 2 ? MOVED[live[0] as keyof typeof MOVED] : undefined);
    }
    if (x.pair && x.blackout) await this.pair(id, x.pair.id, 'you', false); if (!free) { w.unmark(); this.hud.talk([]); } this.before = x.blackout && !x.pair ? prev : null; if (sure && x.blackout) this.noticed = true; if (this.ritual && !this.s.over) this.setRitual(false);
  }
  /** Her face when the Blackout goes home: once per hand from close up. */ private gasped = false;
  private dodge(): void { if (Math.random() < 0.75 || this.draws === 1) this.say('youDodged'); else this.mood(!!this.s.cfg.lucky); }
  /** You took a card that a lie was pointing at. Every lie is worth 1 dust, and "CALLED IT!" always means dust. Her painted grin pays once a night; from night 4 on it knows nothing, so there is nothing to call. */
  private async called(parts: readonly Part[]): Promise<'bare' | 'moved' | null> {
    const { g, r } = this, L = g.world.lumi, live = parts.filter((p) => p !== 'mouth'), lips = parts.includes('mouth') && this.cfg.mouth === 'act' && r.lips !== r.night, n = live.length + (lips ? 1 : 0); if (!n) { this.dodge(); return null; }
    if (lips) r.lips = r.night; r.dust += n; r.seen.called++; g.tally('called'); g.snd.sfx('called'); g.ui.shout(n > 2 ? S.called3 : n > 1 ? S.called2 : S.called, 'small'); this.stars(840, 14 * n, 330, 0.75); g.world.dust(8 * n); g.purse.gain(n); await g.wait(420); L.eyes('fluster'); L.mouth('hey'); L.antennae('twitch'); L.wings('flap'); L.blush = 1; L.jump(0.7); await g.wait(160);
    const bare = live.length > 0 && !spare(this.s).length; if (bare) g.ui.soon(() => bark(g, this.line('faces', extra.faces), 2.6)); else this.say('called', 0, false, lips ? [...live, 'mouth'] : live);
    // The lie has moved: the part you caught stays honest, and somebody else does the acting.
    if (!live.length || this.s.over) return null; this.pencil = null; this.belief = shifted(this.belief, this.s); await g.wait(520); this.hud.rub(); this.hud.write(this.belief, this.s, null); return r.endless ? null : bare ? 'bare' : 'moved';
  }
  /** The Blackout reaches you. */
  private async gotIt(id: number, united: boolean): Promise<void> {
    const { g } = this, w = g.world, L = w.lumi, post = g.gfx.post, v = w.cards.get(id)!; if (united) { g.snd.sfx('blackout_give'); return; } vibrate([30, 40, 60]); g.snd.sfx('blackout_take'); g.snd.muffle(1, 0.05); w.flicker(0.5); w.shake(0.55); v.s.kick(6);
    if (g.data.settings.flash) void g.dir.tween(650, (k) => { post.aberration = 1.6 * (1 - k); post.exposure = 0.55 + 0.45 * k; }, outCubic); L.jump(1.1); await g.wait(260); v.to(960, 850, 0.03, 1); this.say('youTook', 2.4); if (!this.barks.youTook?.length) pose(g, { eyes: 'happy', ant: 'up', wings: 'open' }); await g.wait(620); g.snd.muffle(0, 0.6);
    if (this.o.practice && this.g.first('t.tookIt')) { await g.ui.line('paper', TEACH.tookIt); await g.ui.line('paper', TEACH.notOver); g.ui.hush('paper'); }
    w.you.splice(this.s.you.findIndex((c) => c.id === id), 0, id); w.layout(); g.snd.sfx('card_place'); if (!this.o.practice && this.s.cfg.baseStake && this.s.came > 1) { g.snd.sfx('bulb_kiss', { vol: 0.5, delay: 200 }); this.stakes(); if (!(await this.allIn())) await this.lesson('heavy'); } else this.stakes(); await g.wait(340);
  }
  /** Stars jump out of the cards to the left and to the right and fall back on the table. Higher up is her face, and on white paint they look like dirt. */
  private stars(y: number, n: number, v = 240, s = 0.5): void { for (const x of [830, 1090]) this.g.world.burst('star', x, y, Math.ceil(n / 2), [1, 1, 1], { v, s, g: 950, life: 0.9 }); }
  /** Two equal cards meet and leave the table. */
  private async pair(a: number, b: number, who: 'you' | 'lumi', free: boolean): Promise<void> {
    const { g } = this, w = g.world, va = w.cards.get(a)!, vb = w.cards.get(b)!; const out = who === 'you' ? w.you : w.hers; const i = out.indexOf(b); if (i >= 0) { const [x, y] = w.cardPos(b); out.splice(i, 1); vb.jump(x, y, vb.r.x, vb.s.x); } vb.zone = 'fly'; vb.z = 49; vb.marks = []; vb.hot = 0; va.hot = 0; vb.flip.to = 1; va.flip.to = 1; w.layout(); const y = who === 'you' ? 808 : 772, s = free ? 0.86 : 1; /* below her chin: her face is the news */ va.to(960 - 78 * s, y, -0.07, s); vb.to(960 + 78 * s, y + 6, 0.08, s);
    await g.wait(free ? 260 : 320); g.snd.sfx('card_pair', { vol: free ? 0.6 : 0.9 }); va.s.kick(3); vb.s.kick(3); this.stars(y + 30, free ? 6 : 12); const hers = free && who === 'lumi', what = this.sym.get(a); if (hers && what && what !== 'blackout') void pose(g, { ...(this.o.candle || this.o.quiet ? { eyes: 'calm' as const } : likes[what]), look: 'table' }); if (hers) await g.ui.rest(640); else await g.wait(free ? 300 : 460); if (hers) w.lumi.gaze = { x: 0.7, y: 0.9 }; const k = who === 'you' ? this.s.pairsYou.length / 2 : this.s.pairsLumi.length / 2, bx = who === 'you' ? 498 : 1420, by = who === 'you' ? 936 - k * 5 : 884 - k * 4; const mid = 960 + (bx - 960) / this.near; va.to(mid - 10, by, -0.12 + k * 0.05, 0.3); vb.to(mid + 12, by - 4, 0.1 - k * 0.03, 0.3); va.z = -20 + k; vb.z = -19 + k; await g.wait(free ? 120 : 180); va.zone = vb.zone = 'pile'; const inv = 1; void inv;
  }

  // ================================================================ lights and tricks
  private async light(i: number): Promise<void> {
    const { g, r } = this, w = g.world, L = w.lumi; this.tok++; g.ui.acted(); g.ui.hush('paper'); putOut(r, i); r.seen.fed++; g.tally('fed'); this.s = feed(this.s); w.unmark(); g.snd.sfx('bulb_off'); g.snd.sfx('mask', { delay: 160 }); w.snuff(i, false); vibrate(24); this.hud.write(this.belief, this.s, this.pencil); this.hud.talk(this.s.voices!.map((v) => v.part)); g.tuneMusic(); this.stakes(); const sel = this.sel; this.sel = -1; w.selected = -1; w.layout(); this.neutral(); L.mouthAlpha = 0.25; L.jump(0.5);
    const [x, y] = w.bulbAt(i); let n = 0; await g.dir.tween(g.ui.fast ? 40 : 380, (k) => { if (k * 11 < n) return; n++; w.burst('dot', x + (960 - x) * k, y + (690 - y) * k - 110 * Math.sin(k * Math.PI), 5, [1, 0.86, 0.5], { v: 110, g: -30, life: 0.6 }); }); // the light flies from its socket into her hands
    this.say('fed', 0, true); this.teach('mean'); // What she writes for a light stays until you look at the next card; then the paper explains it.
    if (sel >= 0) { this.visited.delete(sel); this.select(sel, false); }
  }
  private spend(id: TrickId): void { const { r, g } = this; r.tricks.splice(r.tricks.indexOf(id), 1); g.first('t.trick'); /* whoever has used one needs no paper about it */ g.tally('tricks'); g.tally('trick.' + id); g.snd.sfx('t_' + id); this.hud.leaveTricks(); }
  private async trick(id: TrickId): Promise<void> {
    const { g, r } = this, w = g.world, L = w.lumi; this.spend(id); this.tok++; g.ui.acted();
    if (id === 'flashlight') { this.torch = true; g.ui.put('paper', S.torch); }
    else if (id === 'photo') { this.s = photo(this.s); g.ui.shout(S.cheese, 'small'); void g.wait(900).then(() => this.quip('tricks', id)); const p = g.gfx.post; p.flash = [1, 1, 1]; await g.dir.tween(420, (k) => { p.flashK = (g.data.settings.flash ? 0.9 : 0.25) * (1 - k); }, outCubic); pose(g, { eyes: 'happy', ant: 'up', wings: 'open' }); if (this.cfg.mouth !== 'none') L.mouth('grin'); this.hud.talk(this.s.voices!.map((v) => v.part)); for (const v of this.s.voices!) if (v.card !== null && w.mark(v.card, v.part)) { g.snd.sfx('press', { vol: 0.6 }); await g.wait(130); } await g.wait(300); this.neutral(); const k = this.sel; this.sel = -1; if (k >= 0) this.select(k, false); }
    else if (id === 'sugar') { const x = sugar(this.s); this.pencil = null; this.s = x.state; const b = this.belief.h.filter((h) => h.acting.includes(x.part)), z = b.reduce((a, h) => a + h.w, 0) || 1; this.belief = b.length ? { h: b.map((h) => ({ acting: h.acting.filter((p) => p !== x.part), w: h.w / z })) } : newBelief(this.s.cfg.acting.length, this.s.cfg.hidden, [...this.s.cfg.honest, ...this.s.caught, x.part]); g.snd.sfx('mask'); for (const c of w.cards.values()) c.marks = c.marks.filter((m) => m.part !== x.part); pose(g, { eyes: 'closed', ant: 'droop', wings: 'calm' }); this.hud.write(this.belief, this.s, this.pencil); await g.wait(600); this.neutral(); this.quip('tricks', id, 'smile'); const k = this.sel; this.sel = -1; if (k >= 0) this.select(k, false); }
    else if (id === 'sweater') { this.wool = true; this.stakes(); pose(g, { eyes: 'cross', mouth: this.cfg.mouth === 'none' ? 'none' : 'pout', ant: 'flat', wings: 'fold' }); this.knit(); await g.wait(800); this.neutral(); this.quip('tricks', id); }
    void r;
  }
  /** The sweater: what it does is on paper, and the price goes down where the price stands. */ private knit(): void { const { ui } = this.g; ui.acted(); ui.put('paper', S.wool); ui.fadeAfter('paper', 2.4); }
  /** The flashlight: look at one of her cards. */
  private async shine(id: number): Promise<void> { const { g } = this, v = g.world.cards.get(id)!; this.torch = false; g.ui.hush('paper'); this.tok++; this.known.add(id); v.flip.to = 1; v.hot = 1; g.snd.sfx('card_flip'); g.snd.sfx('reveal', { vol: 0.6 }); pose(g, { eyes: 'wide', ant: 'flat', wings: 'fold' }); await g.wait(1300); v.flip.to = 0; g.snd.sfx('card_flip'); v.seen = true; this.unlit ??= this.belief; this.belief = observe(this.unlit, this.s, id, this.safe(id)); this.hud.write(this.belief, this.s, this.pencil); await g.wait(260); this.neutral(); this.quip('tricks', 'flashlight', 'pout'); this.sel = -1; this.select(id, false); }
  /** Cards of this draw that the flashlight has shown to be harmless. */ private safe(but = -1): number[] { return [...this.known].filter((x) => x !== but && this.sym.get(x) !== 'blackout'); }
  peeked(id: number): boolean { return this.known.has(id); }

  // ================================================================ her turn
  private cues(asked = -1, grip = 0): Cue[] { const ids = this.g.world.you; return ids.map((id, i) => ({ id, x: ids.length < 2 ? 0.5 : i / (ids.length - 1), lifted: id === this.g.world.liftedYou, grip: id === asked ? grip : 0 })); }
  async hers(): Promise<void> {
    const { g, r } = this, w = g.world, L = w.lumi; if (!isRisky(this.s)) { if (this.ritual) this.setRitual(false); const p = plan(this.s, r.reader, []); this.s = p.state; L.gaze = this.lookAt(p.id); await g.wait(240); await this.hover(p.id, 340); await this.giveCard(p.id, [], true); return; }
    await g.ui.heard(); g.ui.hush('paper'); const last = this.s.you.length === 2; if (last) this.setRitual(true); L.sit('sit'); /* whatever she has just been laughing about under the table */ L.gaze = { x: 0, y: 1 }; w.liftedYou = -1; w.layout(); this.hud.tricks(r.tricks, (id) => usable(this.s, id, this.ctx()) === 'ok'); let id = -1, cues = this.cues();
    if (this.o.candle) id = await this.believes();
    else {
      const x = await this.offer(); if (x === 'back') return; cues = x.cues; id = x.id;
    }
    // Remember where it was, for the honest paper on night 4.
    const odd = cues.findIndex((c) => this.sym.get(c.id) === 'blackout'); if (odd >= 0 && cues.length > 1 && !this.o.candle) { const q = cues[odd].x; if (q < 0.34) r.seen.left++; else if (q > 0.66) r.seen.right++; else r.seen.middle++; r.seen.held++; if (cues[odd].lifted) r.seen.lifted++; }
    await this.giveCard(id, this.o.candle ? [] : cues, false); if (this.ritual && !this.s.over) this.setRitual(false);
  }
  /** You hold the Blackout. Lift a card as bait, then let her pick. From night 4 on she asks about one card first. */
  private async offer(): Promise<{ id: number; cues: Cue[] } | 'back'> {
    const { g, r } = this, w = g.world, asks = !!this.o.asks; let asked = -1; const blind = this.s.cfg.blind; if (asks) this.hud.about(r.reader, { wants: this.s.cfg.lucky, blind });
    if (asks) { const p = touch(this.s, r.reader, this.cues()); this.s = p.state; asked = p.id; await this.hover(asked); this.say('asks', 3); } else pose(g, { eyes: 'sly', ant: 'twitch', wings: 'calm' });
    const rule = !asks ? 'lift' : blind ? null : !this.knows('hold') ? 'hold' : !r.reader.home ? null : g.input.mode === 'keys' ? 'homeKeys' : 'home';
    if (asks && rule && !this.knows(rule)) await g.ui.heard(); // something new: her finger, what she says about it, and then the rule comes together with the two answers it speaks of
    if (rule) this.teach(rule, !!this.o.practice && !r.again);
    const pick = await this.answer(asked); if (pick === 'takeback') { await this.goBack(); return 'back'; }
    if (this.letter) { const id = w.liftedYou; this.letter = false; await this.hover(id); return { id, cues: this.cues() }; } if (this.o.practice) { const id = this.s.you.find((c) => c.sym === 'blackout')!.id; await this.hover(id); return { id, cues: this.cues() }; }
    const cues = this.cues(asked, asked < 0 ? 0 : pick === 'hold' ? 1 : -1); const p = plan(this.s, r.reader, cues); this.s = p.state;
    if (asked >= 0 && this.cfg.mouth !== 'none' && !this.o.quiet) { const k = `${pick === 'hold' ? 'hold' : 'let'}${p.id === asked ? 'Take' : 'Leave'}` as const; bark(g, this.line('reads.' + k, extra.reads[k]), 1.6); await g.wait(720); await g.ui.heard(); } // She says what she makes of your answer. That is how you learn to lie to her.
    await this.wander(p.id, asked); return { id: p.id, cues };
  }
  private answer(asked: number): Promise<'go' | 'hold' | 'let' | 'takeback'> {
    const { g, r } = this, w = g.world; if (g.robot) return g.wait(40).then(() => { w.liftedYou = g.robot!.lift(this, asked); w.layout(); return asked < 0 ? 'go' : g.robot!.hold(this, asked) ? 'hold' : 'let'; });
    return new Promise((done) => {
      let zone: 'cards' | 'buttons' = asked < 0 ? 'cards' : 'buttons', drag = -1, from: Pt = { x: 0, y: 0 }, slid = false; const odd = this.s.you.find((c) => c.sym === 'blackout')!.id, /* where the keys begin: at the card this is all about */ home = (): number => (w.liftedYou >= 0 ? w.liftedYou : odd);
      /** Her finger stays on the card it has chosen, wherever you move it. */
      const slide = (id: number, j: number) => { const i = w.you.indexOf(id); if (i < 0 || j < 0 || j >= w.you.length || i === j) return; w.you.splice(i, 1); w.you.splice(j, 0, id); g.snd.sfx('card_hover', { vol: 0.5 }); w.layout(); if (asked >= 0) { const [x, y] = w.above(asked); w.finger = { x, y }; } };
      const lift = (id: number) => { if (id < 0) return; if (this.o.practice && id !== odd) { w.cards.get(id)!.shake = 0.4; g.snd.sfx('ui_deny'); return; } w.liftedYou = w.liftedYou === id ? -1 : id; g.snd.sfx(w.liftedYou < 0 ? 'card_place' : 'card_lift'); w.layout(); g.world.lumi.gaze = w.liftedYou < 0 ? { x: 0, y: 1 } : this.lookAt(id); if (w.liftedYou >= 0) { g.world.lumi.antennae('up'); g.snd.hum('curious', { vol: 0.35 }); } if (this.o.practice) refresh(); };
      /** The first hand has only one way on: the Blackout hops in your hand until you lift it. */
      let beat = 0; const hop = (dt: number): void => { const v = w.cards.get(odd); if (!v || w.liftedYou >= 0) return; beat += dt; if (w.hoverYou !== odd) v.hot = 0.35 + 0.35 * Math.sin(beat * 5); if (beat > 1.26) { beat -= 1.26; v.y.kick(-1000); } }; if (this.o.practice) g.ticks.add(hop);
      const end = (x: 'go' | 'hold' | 'let' | 'takeback') => { g.spot = ''; off(); g.ticks.delete(hop); this.hud.hint(''); w.hoverYou = -1; this.hud.onTrick = () => {}; this.hud.leaveTricks(); g.ui.closeChoice(); g.ui.acted(); g.ui.hush('paper'); w.layout(); done(x); };
      const tryTrick = (id: TrickId) => { const why = usable(this.s, id, this.ctx()); if (id === 'letter' && why === 'ok' && w.liftedYou < 0) { this.hud.refuse(id, S.liftFirst); return; } if (why === 'ok') { this.spend(id); if (id === 'takeback') { end('takeback'); return; } if (id === 'letter') { this.letter = true; this.quip('tricks', id, 'grin'); end(asked < 0 ? 'go' : 'hold'); return; } if (id === 'sweater') { this.wool = true; this.stakes(); this.knit(); this.quip('tricks', id); this.hud.tricks(r.tricks, (q) => usable(this.s, q, this.ctx()) === 'ok'); } } else this.hud.refuse(id, S.why[why]); };
      const refresh = () => { if (g.ui.choosing) g.ui.closeChoice(); if (this.o.practice && w.liftedYou < 0) return; void g.ui.choose(asked < 0 ? [{ t: S.pick }] : [{ t: S.hold }, { t: S.let }], { cls: 'side', cols: 2 }).then((i) => end(asked < 0 ? 'go' : i === 0 ? 'hold' : 'let')); if (zone === 'cards') g.ui.blurChoice(); };
      const off = g.listen({
        move: (p, touch) => { if (drag >= 0 && g.input.down) { if (Math.abs(p.x - from.x) > 46) { const i = w.you.indexOf(drag); let j = i, d = 1e9; w.you.forEach((id, k) => { const q = Math.abs(p.x - w.cards.get(id)!.x.to); if (q < d) { d = q; j = k; } }); if (j !== i) { slide(drag, j); slid = true; } } return true; } if (touch) return; const id = w.cardAt(p, 'you'); if (id !== w.hoverYou) { w.hoverYou = id; w.layout(); if (id >= 0) { g.snd.note(w.you.indexOf(id), 0.6); g.world.lumi.gaze = this.lookAt(id); } } g.stage.root.style.cursor = id >= 0 ? 'pointer' : ''; },
        down: (p) => { from = { ...p }; slid = false; drag = w.cardAt(p, 'you'); return drag >= 0; }, up: () => { if (drag >= 0 && !slid) lift(drag); drag = -1; },
        key: (k) => { if (k === 'up' && zone === 'cards') { zone = 'buttons'; w.hoverYou = -1; w.layout(); g.ui.focusChoice(0); return true; } if (k === 'down' && zone === 'buttons') { zone = 'cards'; g.ui.blurChoice(); w.hoverYou = home(); w.layout(); return true; } if (k === 'trick' && r.tricks.length) { this.hud.walk(r.tricks, 1); return true; } if (this.hud.trickAt >= 0) { if (k === 'ok') tryTrick(r.tricks[this.hud.trickAt]); else if (k === 'left' || k === 'right') this.hud.walk(r.tricks, k === 'left' ? -1 : 1); else this.hud.leaveTricks(); return true; } if (zone === 'buttons') return false; if (k === 'left' || k === 'right') { const n = w.you.length, i = w.you.indexOf(w.hoverYou); if (i >= 0 && w.liftedYou === w.hoverYou) { slide(w.hoverYou, i + (k === 'left' ? -1 : 1)); return true; } /* a card in your hand moves with you */ w.hoverYou = i < 0 ? home() : w.you[(i + (k === 'left' ? -1 : 1) + n) % n]; w.layout(); g.snd.note(w.you.indexOf(w.hoverYou), 0.6); return true; } if (k === 'ok') { lift(w.hoverYou >= 0 ? w.hoverYou : odd); return true; } return false; },
      });
      this.hud.onTrick = tryTrick; refresh(); this.hud.hint('hers'); g.spot = 'offer'; if (g.input.mode === 'keys' && zone === 'cards') { w.hoverYou = odd; w.layout(); }
    });
  }
  /** Her finger comes down on one of your cards. */
  async hover(id: number, ms = 420): Promise<void> { const { g } = this, w = g.world, [x, y] = w.above(id); w.finger = { x, y }; w.lumi.gaze = this.lookAt(id); g.snd.note(w.you.indexOf(id), 0.8); await g.wait(ms); }
  /** She walks along your cards before she decides. */
  private async wander(id: number, asked: number): Promise<void> {
    const { g } = this, w = g.world, last = this.s.you.length === 2; if (last) { g.snd.sfx('rise', { vol: 0.7 }); g.snd.sfx('heartbeat', { vol: 0.8 }); } if (asked === id && !last) { await g.wait(160); return; } const path = asked < 0 || last ? [...w.you].sort((a, b) => (a === id ? 1 : b === id ? -1 : w.you.indexOf(a) - w.you.indexOf(b))).slice(-Math.min(4, w.you.length)) : [id];
    for (const x of path) { const [px, py] = w.above(x); w.finger = { x: px, y: py, to: w.above(id)[0] }; w.lumi.gaze = this.lookAt(x); g.snd.note(w.you.indexOf(x), 0.8); await g.wait(last ? 460 : 250); } await g.wait(last ? 460 : 140);
  }
  /** Night 5: "is it this one?" She believes you. */
  private async believes(): Promise<number> {
    const { g } = this, w = g.world; const asked = roll(this.r, (x) => x.pick(this.s.you).id); const is = this.sym.get(asked) === 'blackout'; await this.lesson('believes'); await this.hover(asked); this.say('asks', 9, true); this.asked++; const yes = g.robot ? g.robot.honest(this, asked) === is : (await g.ui.choose([{ t: S.yes }, { t: S.no }], { cls: 'side', cols: 2 })) === 0; if (yes !== is) this.lied = true; g.ui.hush();
    const x = trusting(this.s, asked, yes); this.s = x.state; if (x.id !== asked) await this.hover(x.id); void w; return x.id;
  }
  private async goBack(): Promise<void> {
    const { g } = this, w = g.world, odd = this.s.you.find((c) => c.sym === 'blackout')!.id; this.s = takeback(this.before!); this.before = null; w.finger = null; const v = w.cards.get(odd)!; const i = w.you.indexOf(odd); w.you.splice(i, 1); v.zone = 'fly'; v.z = 50; v.flip.to = 0; v.to(960, 720, 0, 1); pose(g, { eyes: 'cross', mouth: this.cfg.mouth === 'none' ? 'none' : 'pout', ant: 'flat', wings: 'fold' }); this.quip('tricks', 'takeback'); g.snd.sfx('card_shuffle'); await g.wait(420); w.hers.length = 0; w.hers.push(...this.s.lumi.map((c) => c.id)); w.layout(); this.stakes(); await g.wait(480); if (this.ritual) this.setRitual(false);
  }
  async giveCard(id: number, cues: Cue[], free: boolean): Promise<void> {
    const { g, r } = this, w = g.world, L = w.lumi, prevLast = this.s.you.length === 2; const was = r.reader, x = give(this.s, id, was, this.o.asks ? cues : []); this.s = x.state; r.reader = x.reader; const v = w.cards.get(id)!; this.before = null; w.finger = null; const i = w.you.indexOf(id); w.you.splice(i, 1); w.liftedYou = -1; w.hoverYou = -1; v.zone = 'fly'; v.z = 50; v.hot = 0; w.layout(); g.snd.sfx('card_take', { rate: 1.08 }); v.to(960, free ? 740 : 712, 0.03, free ? 0.9 : 1); if (!free) { L.gaze = { x: 0, y: 0.5 }; L.eyes('wide'); }
    await g.wait(free ? 320 : prevLast ? 640 : 420);
    if (x.blackout && !x.pair) { // The moment you have worked for: she looks at what she has got, and so do you.
      const painted = this.cfg.mouth !== 'none' && !this.o.quiet, wanted = this.s.cfg.lucky, near = painted && !wanted && !this.gasped && !g.ui.fast; this.gasped = true; g.snd.sfx('blackout_give'); vibrate(16); w.shake(0.25); v.s.kick(5); if (wanted) this.mood(true); else void pose(g, { eyes: 'wide', ant: 'droop', wings: 'droop', ...(painted ? { mouth: 'open' as const } : {}) }); L.gaze = { x: 0, y: 0.9 }; L.jump(wanted ? 0.6 : -0.6); this.stars(780, 14, 300, 0.7); await g.wait(260); if (near) closeUp(g, 'oh'); await g.wait(near ? 640 : 380); if (near) closeUp(g, null);
      v.flip.to = 0; g.snd.sfx('card_flip'); this.say('sheTook', 2); await g.wait(300); w.hers.splice(this.s.lumi.findIndex((c) => c.id === id), 0, id); w.layout(); g.snd.sfx('card_place'); L.gaze = null; await g.wait(620);
    }
    else { if (!free && !this.s.over) this.say('sheDodged'); await this.pair(id, x.pair!.id, 'lumi', free); }
    if (!free && !this.s.over && this.o.asks && changed(was, r.reader).length) { await g.ui.heard(); g.ui.hush(); if ((await this.hud.correct(was, r.reader, this.s.cfg.lucky)).length) { await g.ui.rest(900); await this.lesson('learns'); } }
    this.stale = shuffles(this.s); this.stakes();
  }

  // ================================================================ last two cards, end
  setRitual(on: boolean): void {
    const { g } = this, w = g.world; if (this.ritual === on) return; this.ritual = on; w.ritual = on && this.s.turn === 'you' && isRisky(this.s) ? 1 : 0; const zoom = w.ritual ? 1.12 : on ? 1.075 : 1; w.look(0, w.ritual ? -42 : 0, zoom); /* closer, but never so close that the lamp loses its head */
    const near = 1 + (zoom - 1) * 1.15; for (const v of w.cards.values()) if (v.zone === 'pile') v.x.to = 960 + ((v.x.to - 960) * this.near) / near; this.near = near; // the piles of pairs stay where you see them, or they would slide under the notebook and under your tricks
    g.tension(on); this.hud.close(on, !!w.ritual); if (on) { g.snd.sfx('heartbeat', { vol: 0.7 }); g.snd.sfx('wing_fold', { vol: 0.4 }); } w.layout();
  }
  async close(): Promise<void> {
    const { g } = this, w = g.world, still = !!this.o.candle || !!this.o.quiet || (this.s.cfg.mouth === 'none' && !this.o.practice); const o = this.s.over!; if (this.ritual) this.setRitual(false); this.hud.talk([]); this.hud.canFeed(false); this.hud.canTake(false); this.hud.hint(''); w.finger = null; await g.ui.heard(); g.ui.hush(); if (still) this.hud.show(false);
    // One card is left on the table. Whoever has it, it comes to the middle. Then the shout, and after that the paper says it in words. In the quiet hands, and when her smile has come off, nobody shouts: what counts there is what she writes.
    const left = [...this.s.lumi, ...this.s.you].find((c) => c.sym === 'blackout'), hers = !!left && this.s.lumi.includes(left);
    if (left && o.winner !== 'nobody') { const v = w.cards.get(left.id)!, from = hers ? w.hers : w.you; await g.wait(300); w.lumi.gaze = { x: 0, y: 0.9 }; if (hers && !this.s.cfg.lucky) void pose(g, { eyes: 'wide', ant: 'droop', wings: 'fold' }); await g.wait(260); const [x, y] = w.cardPos(left.id); from.splice(from.indexOf(left.id), 1); w.layout(); v.zone = 'fly'; v.z = 60; v.jump(x, y, 0, v.s.x); v.to(960, 760, 0, 1.2); await g.wait(260); v.flip.to = 1; g.snd.sfx('card_flip'); g.snd.sfx('reveal', { vol: 0.8 }); w.shake(0.15); await g.wait(still ? 1100 : 480); w.lumi.gaze = null; } if (still) return;
    if (o.winner === 'you') { g.snd.sfx('win'); g.ui.shout(S.win); this.stars(830, 24, 420, 0.9); pose(g, { eyes: 'cross', ant: 'flat', wings: 'fold', ...(this.s.cfg.mouth === 'none' ? {} : { mouth: 'pout' as const }) }); }
    else if (o.winner === 'lumi') { g.snd.sfx('lose'); g.ui.shout(S.lose, 'cold'); pose(g, { eyes: 'happy', ant: 'up', wings: 'open', ...(this.s.cfg.mouth === 'none' ? {} : { mouth: 'laugh' as const }) }); w.lumi.jump(1); } else { g.snd.sfx('reveal'); g.ui.shout(S.nobody, 'small'); }
    await g.ui.rest(1250); if (this.o.practice && !this.r.again) { g.ui.put('paper', hers ? S.leftHer : S.leftYou); await g.ui.heard(); g.ui.hush('paper'); }
  }
  /** By candle she takes the Blackout up again: she looks at it, and the table is free for what her finger writes on it. It stands where a single card stands in her hands. */
  takeUp(): void { const { g } = this, w = g.world, v = [...w.cards.values()].find((c) => c.sym === 'blackout'); if (!v) return; const [x, y] = apply(invert(w.view()), v.x.x, v.y.x); v.zone = 'lumi'; v.jump(x, y, v.r.x, v.s.x); v.flip.to = 0; v.to(960, 700, 0, 0.85); g.snd.sfx('card_take', { vol: 0.6 }); }
  /** She has won and wants another: every card goes back into her hands, and she shuffles for as long as `more` says so. Then she stops in the middle of it, half of them in each hand. */
  async gather(more: () => boolean): Promise<void> {
    const { g } = this, w = g.world, back = invert(w.view(1)); w.ritual = 0; w.selected = -1; w.unmark(); w.you.length = 0; w.hers.splice(0, w.hers.length, ...w.cards.keys()); w.lumi.hands = 'cards';
    for (const v of w.cards.values()) { const at: [number, number] = [v.x.x, v.y.x], [x, y] = v.zone === 'lumi' ? at : apply(back, ...(v.zone === 'pile' ? apply(w.view(1.15), ...at) : at)); v.zone = 'lumi'; v.jump(x, y, v.r.x, v.s.x); v.flip.to = 0; }
    g.snd.sfx('card_take', { vol: 0.6 }); w.pack(); await g.wait(420); while (more()) { g.snd.sfx('card_shuffle', { vol: 0.4 }); for (const k of [1, 2, 3, 0]) { w.pack(k); await g.wait(115); } await g.wait(260); } w.pack(1);
  }
  /** Puts the cards away. */
  async tidy(): Promise<void> { const { g } = this, w = g.world; for (const v of w.cards.values()) { v.zone = 'fly'; v.to(960, 1300, 0, 0.6); } g.snd.sfx('card_shuffle', { vol: 0.6 }); await g.wait(260); w.clearCards(); w.lumi.hands = 'arms'; w.lumi.blush = 0; /* with the cards goes what she was ashamed of */ w.ritual = 0; this.yourTurn(false); for (const b of w.bulbs) b.stake = 0; this.hud.show(false); if (this.r.hand + 1 >= handsIn(this.r) || !lights(this.r)) this.hud.bare(); }
}
export const visibleLive = (hidden: readonly Part[]): Part[] => LIVE.filter((p) => !hidden.includes(p));
