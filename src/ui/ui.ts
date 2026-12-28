import '@fontsource/itim/latin-400.css'; import '@fontsource/itim/latin-ext-400.css'; import '@fontsource/caveat-brush/latin-400.css'; import '@fontsource/caveat-brush/latin-ext-400.css';
import '@fontsource/londrina-solid/latin-400.css'; import '@fontsource/grenze-gotisch/latin-700.css'; import '@fontsource/grenze-gotisch/latin-ext-700.css'; import './style.css';
import { clear, h } from '../engine/dom.ts';
import { getLang, marked, onLang, tr, type T } from '../engine/i18n.ts';
import { TILDE, spaceless, weigh, words } from '../engine/words.ts';
import type { Input, Key } from '../engine/input.ts';
import { blotShape, brushShape, paperShape, washShape } from './ink.ts';
import { caps, settle, whole } from './loud.ts';
import { S } from './strings.ts';
import type { Whence } from '../content/types.ts';

export type Voice = 'speech' | 'writing' | 'paper' | 'tell';
/** Her bubble, when she sits across from you and you look at her from your own chair (stage pixels). */
const MOUTH_HIGH = 446;
export interface Option { t: T | string; sub?: T | string | (() => string); big?: boolean; dark?: boolean; off?: boolean; html?: string; cls?: string }
const CPS: Record<Voice, number> = { speech: 44, writing: 30, paper: 90, tell: 62 };
/** Stands for OK in a text about keys. It is drawn as the key itself: Enter, or the button of the pad that is in your hands (style.css). */
const CAP = '\uE002';
/** Whoever ends a line with a click or a key does not mean the answer that comes up in the same moment. Seconds. */
const LOCK = 0.25;
/** Signs per second at normal speed. A Chinese or Japanese sign takes as long as two letters. */
export const pace = (k: Voice): number => CPS[k] * (spaceless(getLang()) ? 0.5 : 1);

class Line {
  readonly el: HTMLElement; private body = h('span'); private cs: HTMLElement[] = []; private n = 0; private at = 0; private pause = 0; private say = (): string => ''; private seed = 1; typing = false; text = ''; /** Seconds since it came up. */ age = 0; /** In a story somebody waits for a click on it, so it has been read when the next one comes. */ asked = false; /** Seconds after which it leaves by itself. */ leave = Infinity; /** It answers something you did, and stands there until you do the next thing. */ stay = false; /** Where it goes when it leaves. */ keep: (() => void) | null = null; /** Where her bubble hangs, so that its tail points at her mouth. */ top = MOUTH_HIGH; /** She is not to be seen: her voice comes out of there. */ from: Whence | null = null; /** Her bubble must not hang lower than this: a long hand of cards reaches under it. */ floor: () => number = () => Infinity; private seen = false; private pace = 1;
  constructor(readonly kind: Voice, private onChar: (k: Voice, ch: string) => void) { this.el = h(`div.line.${kind}`, null, this.body); }
  set(say: () => string, seed: number): void {
    const text = say(); this.say = say; this.seed = seed; this.text = text; this.age = 0; this.asked = this.stay = this.seen = false; this.keep = null; this.leave = Infinity; clear(this.body); this.cs = []; this.n = 0; this.at = 0; this.pause = 0; this.typing = true;
    // Words in capitals are her mouth putting on a show: bigger and brighter. On paper they are terms.
    const mark = h('span.mark'), lang = getLang(), show = this.kind === 'speech' || this.kind === 'paper' || (this.kind === 'tell' && spaceless(lang)); for (const w of words(this.kind === 'paper' ? text.replace(/\bOK\b/g, CAP) : text, lang)) { if (w.space) { this.body.append(' '); continue; } const sung = w.sung && this.kind === 'speech', e = h(`span.w${w.loud && show ? '.loud' : ''}${sung ? '.sung' : ''}`); for (const ch of w.s) { const c = ch === CAP ? h('kbd.c', { 'data-b': 'A' }, 'Enter') : h(`span.c${sung && TILDE.test(ch) ? '.til' : ''}`, null, ch); if (sung) c.style.setProperty('--i', String(this.cs.length)); this.cs.push(c); e.append(c); } const l = w.hangs ? this.body.lastElementChild : null; if (l) { const both = h('span.whole'); l.replaceWith(both); both.append(l, e); } else this.body.append(e); } (this.body.lastElementChild ?? this.body).append(mark);
    this.el.classList.remove('on', 'ready', 'dim'); void this.el.offsetWidth; this.el.classList.add('on'); settle(getComputedStyle(this.body).display === 'inline' ? this.el : this.body); // the narrator's strip is a grid, the lines are one level deeper
    if (this.kind === 'speech') this.el.style.top = ''; // what stood there before must not stretch it
    const w = this.el.offsetWidth, hh = this.el.offsetHeight; if (this.kind === 'tell') this.el.style.top = hh > 176 ? `${1066 - hh}px` : ''; /* three lines grow upwards, not over the edge */ if (this.kind === 'speech') { const { top, from } = this, up = from ? 0 : Math.max(0, top + hh - this.floor()); this.el.dataset.from = from ?? ''; if (!from && (up || top !== MOUTH_HIGH)) this.el.style.top = `${top - up}px`; /* else the page itself says where it hangs */ this.el.style.setProperty('--tail', `${66 + up}px`); } /* and the tail goes on pointing at her mouth */ if (this.kind === 'speech' || this.kind === 'tell') this.el.style.backgroundImage = brushShape(w, hh, seed % 7 + 1); else if (this.kind === 'paper') this.el.style.backgroundImage = paperShape(w, hh, seed % 9 + 1); else {
      const rows: number[][] = []; for (const e of this.body.children) { const x = e as HTMLElement, l = x.offsetLeft, t = x.offsetTop, r = l + x.offsetWidth, b = t + x.offsetHeight, last = rows[rows.length - 1]; if (last && Math.abs(last[1] - t) < 20) last[2] = Math.max(last[2], r); else rows.push([l, t, r, b]); }
      this.el.style.setProperty('--wash', washShape(w, hh, rows, seed % 9 + 1)); this.el.style.setProperty('--wet', 'inset(0 100% 0 0)');
    }
  }
  update(dt: number, fast: boolean, speed: number): void {
    this.age += dt; this.pace = speed; if (!this.typing) return; if (fast) { this.finish(); return; } if ((this.pause -= dt) > 0) return; this.at += dt * pace(this.kind) * speed;
    while (this.n < this.cs.length && this.n < this.at) { const c = this.cs[this.n++]; c.classList.add('in'); const ch = c.textContent!; if ((this.n % 2 || spaceless(getLang())) && /[\p{L}\p{N}]/u.test(ch)) this.onChar(this.kind, ch); if (this.kind !== 'paper' && /[.!?…,:。！？，、：；~～]/.test(ch) && this.n < this.cs.length && !TILDE.test(this.cs[this.n].textContent!)) { this.pause = /[,:，、：；]/.test(ch) ? 0.1 : 0.22; this.at = this.n; break; } }
    if (this.n >= this.cs.length) this.finish(); else if (this.kind === 'writing' && this.n) this.wet(this.cs[this.n - 1]);
  }
  /** The dark stroke behind her handwriting is painted while she writes: everything above this letter's row, and the row as far as she has come. */
  private wet(c: HTMLElement): void { const x = c.offsetLeft + c.offsetWidth, y = c.offsetTop, b = y + c.offsetHeight + 5; this.el.style.setProperty('--wet', `polygon(-60px -40px, 120% -40px, 120% ${y}px, ${x + 40}px ${y}px, ${x + 18}px ${b}px, -60px ${b}px)`); }
  finish(): void { for (; this.n < this.cs.length; this.n++) this.cs[this.n].classList.add('in'); this.typing = false; this.el.style.setProperty('--wet', 'none'); }
  hide(): void { const k = this.on ? this.keep : null; this.keep = null; k?.(); this.el.classList.remove('on', 'ready', 'dim'); this.typing = false; }
  /** The same sentence in another language: somebody has opened the options in the middle of it. */
  again(): void { if (!this.on) return; const was = ['ready', 'dim'].filter((c) => this.el.classList.contains(c)), { age, asked, stay, seen, leave, keep } = this; this.set(this.say, this.seed); this.finish(); this.el.classList.add(...was); Object.assign(this, { age, asked, stay, seen, leave, keep }); }
  /** The player has gone on: then it has been read. */
  skim(): void { this.finish(); this.seen = true; }
  /** Everybody has had the time to read it, slow readers too. Counted from the first letter. */
  get read(): boolean { return !this.on || (!this.typing && (this.seen || this.age > (1 + weigh(this.text) * 0.065) / Math.min(1.3, Math.max(0.7, this.pace)))); }
  get on(): boolean { return this.el.classList.contains('on'); }
}

/** All words and buttons over the picture. The scene decides when, this decides how. */
export class Ui {
  readonly lines: Record<Voice, Line>;
  readonly layer = h('div.layer'); readonly hud = h('div.hud'); readonly top = h('div.top');
  /** Text speed factor from the settings. */
  speed = 1;
  /** True while the player holds the skip button, or when the robot plays. */
  fast = false; auto = 0;
  onChar: (k: Voice, ch: string) => void = () => {};
  onSound: (name: string) => void = () => {};
  private waiter: (() => void) | null = null; private waited = 0; private seed = 1;
  private pick: { els: HTMLButtonElement[]; i: number; cols: number; done: (i: number) => void; label: () => void; /** Seconds since the buttons came up. */ age: number } | null = null;
  /** Called with every open choice, for the robot and for the screenshots. */
  onChoice: ((opts: Option[], pick: (i: number) => void) => void) | null = null;

  constructor(readonly root: HTMLElement, private input: Input) {
    const on = (k: Voice, c: string) => this.onChar(k, c); this.lines = { speech: new Line('speech', on), writing: new Line('writing', on), paper: new Line('paper', on), tell: new Line('tell', on) };
    root.append(this.hud, ...Object.values(this.lines).map((l) => l.el), this.layer, this.top);
    input.add({ down: () => this.tap(), key: (k) => this.key(k) }); onLang(() => { for (const l of Object.values(this.lines)) l.again(); this.pick?.label(); });
  }
  /** Click anywhere: finish the sentence, then go on. */
  private tap(): boolean { if (this.pick) { this.skim(); return false; } const typing = Object.values(this.lines).some((l) => l.typing); if (typing && this.waiter) { for (const l of Object.values(this.lines)) if (l.typing) l.finish(); return true; } if (this.waiter) { if (this.waited > 0.12) this.go(); return true; } const busy = !!this.ear || !!this.look; this.skim(); this.seen(true); return busy; }
  private go(): void { const w = this.waiter; this.waiter = null; for (const l of Object.values(this.lines)) l.el.classList.remove('ready'); w?.(); }
  private key(k: Key): boolean {
    const p = this.pick; if (p) {
      const n = p.els.length, move = (d: number) => { let i = p.i; for (let s = 0; s < n; s++) { i = (i + d + n) % n; if (!p.els[i].disabled) break; } if (i !== p.i) { this.focus(i); return; } /* nothing that way: it nods, as everywhere */ p.els[i].animate([{ translate: `0 ${d < 0 ? -9 : 9}px` }, { translate: '0 0' }], { duration: 170, easing: 'ease-out' }); this.onSound('ui_move'); };
      if (k === 'left' || (k === 'up' && p.cols < 2)) move(-1); else if (k === 'right' || (k === 'down' && p.cols < 2)) move(1); else if (k === 'up') move(-p.cols); else if (k === 'down') move(p.cols); else if (k === 'ok') { if (p.age < LOCK && !this.fast) return true; if (p.i < 0) move(1); else p.els[p.i].click(); } else return false; return true;
    }
    return k === 'ok' ? this.tap() : false;
  }
  private focus(i: number): void { const p = this.pick; if (!p || i === p.i) return; p.els.forEach((e, k) => e.classList.toggle('sel', k === i)); p.i = i; this.onSound('ui_move'); }

  update(dt: number): void {
    if (this.pick) this.pick.age += dt;
    for (const l of Object.values(this.lines)) { l.update(dt, this.fast, this.speed); if (l.on && !l.stay && l.age > l.leave && (this.fast || l.read)) l.hide(); }
    if (this.look && (this.look.left -= dt) <= 0) this.seen(); if (this.row.length && this.free) this.row.shift()!(); if (this.ear && !this.row.length && this.calm) { const f = this.ear; this.ear = null; f(); } if (!this.waiter) return; const typing = Object.values(this.lines).some((l) => l.typing); if (typing) { this.waited = 0; return; }
    if (this.waited === 0) for (const l of Object.values(this.lines)) if (l.on && l === this.lastLine) l.el.classList.add('ready'); this.waited += dt; if (this.fast ? this.waited > 0.05 : this.auto && this.waited > this.auto + weigh(this.lastLine?.text ?? '') * 0.028) this.go();
  }
  private lastLine: Line | null = null;
  /** Shows a line in one voice. Resolves when the player has read it. */
  line(kind: Voice, text: T | string, v?: Record<string, string | number>): Promise<void> { this.put(kind, text, v); this.lines[kind].asked = true; return this.next(); }
  put(kind: Voice, text: T | string, v?: Record<string, string | number>): void {
    const l = this.lines[kind]; l.set(() => marked(text, v), this.seed++); this.lastLine = l; this.waited = 0;
    // In a story two voices may stand side by side, and the older one steps back: it has been read. At the table it leaves.
    for (const o of Object.values(this.lines)) if (o !== l && o.on) { const pair = (kind === 'speech' && (o.kind === 'writing' || o.kind === 'paper')) || (o.kind === 'speech' && (kind === 'writing' || kind === 'paper')); if (pair && o.asked) { o.finish(); o.el.classList.remove('ready'); o.el.classList.add('dim'); } else o.hide(); }
  }
  /** The paper that lies there now is a rule. When it leaves it goes into the menu, where the rules can be read again. `say`: with the word beside the button. */
  keep(say: boolean): void {
    this.lines.paper.keep = () => {
      const from = this.lines.paper.el, to = this.root.querySelector<HTMLElement>('.corner.menu:not(.off)'); if (!to || this.fast) return; const c = from.cloneNode(true) as HTMLElement; c.classList.add('kept'); c.style.setProperty('--y', `${72 - from.offsetTop - from.offsetHeight / 2}px`); this.root.append(c); this.onSound('page');
      c.addEventListener('animationend', () => { c.remove(); to.classList.remove('got'); void to.offsetWidth; to.classList.add('got'); if (!say) return; const tag = h('b.gottag', null, tr(S.inRules)); tag.style.backgroundImage = paperShape(250, 62, 3); tag.addEventListener('animationend', () => tag.remove()); this.root.append(tag); });
    };
  }
  /** The line leaves by itself, but never before it can have been read. */
  fadeAfter(k: Voice, secs: number): void { const l = this.lines[k]; l.leave = l.age + secs + weigh(l.text) * 0.03; }

  // ---------------------------------------------------------------- table talk
  /**
   * During a hand nobody waits for a click, and still every line has to be seen. So there is one rule for everything that is said, written or laid down at the table:
   * nothing new comes before the last thing can have been read. What is too early stands in this row. Whoever reads faster clicks, or simply plays on.
   */
  private row: (() => void)[] = []; private ear: (() => void) | null = null; private look: { left: number; done: (clicked: boolean) => void } | null = null;
  /** Nobody is in the middle of a line. */
  private get calm(): boolean { return this.fast || Object.values(this.lines).every((l) => l.read); }
  private get free(): boolean { return this.calm && (this.fast || !Object.values(this.lines).some((l) => l.on && l.stay)); }
  /** Something is being read, or is still to come. */
  get talking(): boolean { return !!this.row.length || !this.calm; }
  /** Says it now, or as soon as the last thing has been read. */
  soon(go: () => void): void { if (this.free && !this.row.length) go(); else this.row.push(go); }
  /** Resolves when everything that was said can have been read, or with a click. */
  heard(): Promise<void> { return this.fast || !this.talking ? Promise.resolve() : new Promise((r) => { this.ear = r; }); }
  /** A moment to look at something. A click is enough, and then the answer is true. */
  rest(ms: number): Promise<boolean> { return new Promise((done) => { this.look = { left: this.fast ? 0.04 : ms / 1000, done }; }); }
  private seen(clicked = false): void { const x = this.look; this.look = null; x?.done(clicked); }
  /** The player points at something else: nothing has to stay longer than it takes to read it. */
  stir(): void { for (const l of Object.values(this.lines)) l.stay = false; }
  /** The player has played on. What stands there has been read, and what was still to come belongs to a moment that is over. */
  acted(): void { this.row = []; this.stir(); for (const l of Object.values(this.lines)) l.skim(); }
  /** A click that nobody waits for: the first one finishes the sentence, the second one says "I have read that". */
  private skim(): void { const l = Object.values(this.lines), typing = l.filter((x) => x.typing); if (typing.length) typing.forEach((x) => x.finish()); else l.forEach((x) => x.skim()); }

  next(): Promise<void> { return new Promise((r) => { this.waiter = r; this.waited = 0; }); }
  hush(...k: Voice[]): void { if (!k.length) this.row = []; for (const l of k.length ? k.map((x) => this.lines[x]) : Object.values(this.lines)) l.hide(); }

  /** Big buttons at the bottom (or in the middle). Resolves with the index. */
  choose(opts: Option[], o: { high?: boolean; cols?: number; cls?: string } = {}): Promise<number> {
    return new Promise((done) => {
      const box = h(`div.choices${o.high ? '.high' : ''}${o.cls ? '.' + o.cls : ''}`); const els = opts.map((x, i) => {
        const b = h(`button.choice${x.dark ? '.dark' : ''}${x.cls ? '.' + x.cls : ''}`, { disabled: !!x.off, onclick: () => { if (this.fast || (this.pick?.age ?? 0) >= LOCK) finish(i); }, onpointermove: (e: Event) => { if ((e as PointerEvent).pointerType === 'mouse' && this.input.mode === 'mouse') this.focus(i); } }) as HTMLButtonElement; box.append(b); return b;
      });
      const label = (): void => {
        els.forEach((b, i) => { const x = opts[i]; b.replaceChildren(...(x.html ? [h('span', { html: x.html })] : []), ...(x.big ? [h('span.big', null, ...caps(x.t))] : caps(x.t)), ...(x.sub ? [h('small', null, ...whole(typeof x.sub === 'function' ? x.sub() : tr(x.sub)))] : [])); });
        els.forEach((b, i) => { b.style.backgroundImage = opts[i].dark ? brushShape(b.offsetWidth, b.offsetHeight, i + 2, '#07050b', '#ff3d8b') : paperShape(b.offsetWidth, b.offsetHeight, i + 3); }); // only now they have their size
        if (this.pick?.els === els) this.pick.cols = cols();
      };
      // The keys follow the picture: where two answers do not stand beside each other (on the last night, or with long words), Up and Down lead from one to the other.
      const cols = (): number => Math.min(o.cols ?? 1, els.filter((e) => Math.abs(e.offsetTop - els[0].offsetTop) < 12).length);
      const finish = (i: number) => { if (!this.pick || els[i].disabled) return; this.pick = null; this.onSound('ui_ok'); box.remove(); done(i); };
      this.layer.append(box); label();
      this.pick = { els, i: -1, cols: cols(), done: finish, label, age: 0 }; if (this.input.mode === 'keys') this.focus(els.findIndex((e) => !e.disabled)); this.onChoice?.(opts, finish);
    });
  }
  /** Whoever skips a scene does not want to be asked: the first answer counts. */
  answerFirst(): void { this.pick?.done(0); }
  /** Takes the open buttons away without an answer. */
  closeChoice(): void { this.pick = null; clear(this.layer); }
  focusChoice(i: number): void { this.focus(i); }
  blurChoice(): void { const p = this.pick; if (!p) return; p.els.forEach((e) => e.classList.remove('sel')); p.i = -1; }
  /** A line lies on this spot of the stage, or so close that a ring around the spot would be cut. */
  covers([x, y]: readonly [number, number], round = 80): boolean { return Object.values(this.lines).some(({ on, el: e }) => on && x > e.offsetLeft - round && x < e.offsetLeft + e.offsetWidth + round && y > e.offsetTop - round && y < e.offsetTop + e.offsetHeight + round); }
  get choosing(): boolean { return !!this.pick; }
  get waiting(): boolean { return !!this.waiter; }

  shout(text: T | string, cls = ''): HTMLElement { const e = h(`div.shout${cls ? '.' + cls.split(' ').join('.') : ''}`, null, tr(text)); this.top.append(e); if (!cls.includes('stay')) setTimeout(() => e.remove(), 1250); return e; }
  toast(text: T | string, v?: Record<string, string | number>): void { const e = h('div.toast', null, tr(text, v)); this.top.append(e); e.style.backgroundImage = paperShape(e.offsetWidth, e.offsetHeight, this.seed++ % 9 + 1); setTimeout(() => e.remove(), 2250); }
  /** The clock and the name of the night, on black. */
  title(clock: string, name: T | string): HTMLElement { const e = h('div.card', null, h('div.clock', null, clock), h('div.name', null, tr(name))); this.top.append(e); return e; }
  corner(kind: 'menu' | 'skip', fn: () => void): HTMLElement { const name = (): string => tr(kind === 'menu' ? S.menu : S.skip), b = h(`button.corner.${kind}`, { onclick: fn, title: name(), onpointerenter: () => { b.title = name(); } }, h('i')); b.style.backgroundImage = blotShape(104, kind === 'menu' ? 2 : 5); this.root.append(b); return b; }
  reset(): void { this.root.classList.remove('last', 'visit'); this.lines.speech.top = MOUTH_HIGH; this.hush(); /* at once: fading out they would jump to where the next page has its bubble, across her face */ for (const l of Object.values(this.lines)) for (const fade of l.el.getAnimations()) fade.finish(); this.waiter = this.ear = this.look = null; this.pick = null; clear(this.layer); clear(this.hud); clear(this.top); }
}
