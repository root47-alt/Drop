import '@fontsource/itim/latin-400.css'; import '@fontsource/itim/latin-ext-400.css'; import '@fontsource/caveat-brush/latin-400.css'; import '@fontsource/caveat-brush/latin-ext-400.css';
import '@fontsource/londrina-solid/latin-400.css'; import '@fontsource/grenze-gotisch/latin-700.css'; import '@fontsource/grenze-gotisch/latin-ext-700.css'; import './style.css';
import { clear, h } from '../engine/dom.ts';
import { getLang, tr, type T } from '../engine/i18n.ts';
import { TILDE, spaceless, words } from '../engine/words.ts';
import type { Input, Key } from '../engine/input.ts';
import { blotShape, brushShape, paperShape, washShape } from './ink.ts';
import { S } from './strings.ts';

export type Voice = 'speech' | 'writing' | 'paper' | 'tell';
export interface Option { t: T | string; sub?: T | string; big?: boolean; dark?: boolean; off?: boolean; html?: string; cls?: string }
const CPS: Record<Voice, number> = { speech: 44, writing: 30, paper: 90, tell: 62 };

class Line {
  readonly el: HTMLElement; private body = h('span'); private cs: HTMLElement[] = []; private n = 0; private at = 0; private pause = 0; private slow = 1; typing = false; text = ''; /** Seconds since it came up. */ age = 0; /** A newer line stands next to it: steps back as soon as it can have been read. */ back = false;
  constructor(readonly kind: Voice, private onChar: (k: Voice, ch: string) => void) { this.el = h(`div.line.${kind}`, null, this.body); }
  set(text: string, seed: number): void {
    this.text = text; this.age = 0; this.back = false; clear(this.body); this.cs = []; this.n = 0; this.at = 0; this.pause = 0; this.typing = true;
    // Words in capitals are her mouth putting on a show: bigger and brighter. On paper they are terms.
    const mark = h('span.mark'), show = this.kind !== 'writing' && this.kind !== 'tell', lang = getLang(); this.slow = spaceless(lang) ? 0.5 : 1; for (const w of words(text, lang)) { if (w.space) { this.body.append(' '); continue; } const sung = w.sung && this.kind === 'speech', e = h(`span.w${w.loud && show ? '.loud' : ''}${sung ? '.sung' : ''}`); for (const ch of w.s) { const c = h(`span.c${sung && TILDE.test(ch) ? '.til' : ''}`, null, ch); if (sung) c.style.setProperty('--i', String(this.cs.length)); this.cs.push(c); e.append(c); } this.body.append(e); } (this.body.lastElementChild ?? this.body).append(mark);
    this.el.classList.remove('on', 'ready', 'dim'); void this.el.offsetWidth; this.el.classList.add('on'); const r = this.el.getBoundingClientRect(); void r;
    const w = this.el.offsetWidth, hh = this.el.offsetHeight; if (this.kind === 'tell') this.el.style.top = hh > 176 ? `${1066 - hh}px` : ''; /* three lines grow upwards, not over the edge */ if (this.kind === 'speech' || this.kind === 'tell') this.el.style.backgroundImage = brushShape(w, hh, seed % 7 + 1); else if (this.kind === 'paper') this.el.style.backgroundImage = paperShape(w, hh, seed % 9 + 1); else {
      const rows: number[][] = []; for (const e of this.body.children) { const x = e as HTMLElement, l = x.offsetLeft, t = x.offsetTop, r = l + x.offsetWidth, b = t + x.offsetHeight, last = rows[rows.length - 1]; if (last && Math.abs(last[1] - t) < 20) last[2] = Math.max(last[2], r); else rows.push([l, t, r, b]); }
      this.el.style.setProperty('--wash', washShape(w, hh, rows, seed % 9 + 1));
    }
  }
  update(dt: number, fast: boolean, speed: number): void {
    this.age += dt; if (!this.typing) return; if (fast) { this.finish(); return; } if ((this.pause -= dt) > 0) return; this.at += dt * CPS[this.kind] * speed * this.slow;
    while (this.n < this.cs.length && this.n < this.at) { const c = this.cs[this.n++]; c.classList.add('in'); const ch = c.textContent!; if ((this.n % 2 || this.slow < 1) && /[\p{L}\p{N}]/u.test(ch)) this.onChar(this.kind, ch); if (this.kind !== 'paper' && /[.!?…,:。！？，、：~～]/.test(ch) && this.n < this.cs.length && !TILDE.test(this.cs[this.n].textContent!)) { this.pause = /[,:，、：]/.test(ch) ? 0.1 : 0.22; this.at = this.n; break; } }
    if (this.n >= this.cs.length) this.finish();
  }
  finish(): void { for (; this.n < this.cs.length; this.n++) this.cs[this.n].classList.add('in'); this.typing = false; }
  hide(): void { this.el.classList.remove('on', 'ready', 'dim'); this.typing = false; }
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
  private pick: { els: HTMLButtonElement[]; i: number; cols: number; done: (i: number) => void } | null = null;
  /** Called with every open choice, for the robot and for the screenshots. */
  onChoice: ((opts: Option[], pick: (i: number) => void) => void) | null = null;

  constructor(readonly root: HTMLElement, private input: Input) {
    const on = (k: Voice, c: string) => this.onChar(k, c); this.lines = { speech: new Line('speech', on), writing: new Line('writing', on), paper: new Line('paper', on), tell: new Line('tell', on) };
    root.append(this.hud, ...Object.values(this.lines).map((l) => l.el), this.layer, this.top);
    input.add({ down: () => this.tap(), key: (k) => this.key(k) });
  }
  /** Click anywhere: finish the sentence, then go on. */
  private tap(): boolean { if (this.pick) return false; const typing = Object.values(this.lines).some((l) => l.typing); if (typing && this.waiter) { for (const l of Object.values(this.lines)) if (l.typing) l.finish(); return true; } if (this.waiter && this.waited > 0.12) { this.go(); return true; } return false; }
  private go(): void { const w = this.waiter; this.waiter = null; for (const l of Object.values(this.lines)) l.el.classList.remove('ready'); w?.(); }
  private key(k: Key): boolean {
    const p = this.pick; if (p) {
      const n = p.els.length, move = (d: number) => { let i = p.i; for (let s = 0; s < n; s++) { i = (i + d + n) % n; if (!p.els[i].disabled) break; } this.focus(i); };
      if (k === 'left' || (k === 'up' && p.cols < 2)) move(-1); else if (k === 'right' || (k === 'down' && p.cols < 2)) move(1); else if (k === 'up') move(-p.cols); else if (k === 'down') move(p.cols); else if (k === 'ok') { if (p.i < 0) move(1); else p.els[p.i].click(); } else return false; return true;
    }
    return k === 'ok' ? this.tap() : false;
  }
  private focus(i: number): void { const p = this.pick; if (!p || i === p.i) return; p.els.forEach((e, k) => e.classList.toggle('sel', k === i)); p.i = i; this.onSound('ui_move'); }

  update(dt: number): void {
    for (const l of Object.values(this.lines)) { l.update(dt, this.fast, this.speed); if (l.back && l.on && (this.fast || l.age > 0.7 + l.text.length * 0.045)) { l.back = false; l.el.classList.add('dim'); } } for (const f of [...this.fades]) if ((f.left -= dt) <= 0) { this.fades = this.fades.filter((x) => x !== f); if (this.seed === f.id || !this.waiter) this.lines[f.k].hide(); } if (!this.waiter) return; const typing = Object.values(this.lines).some((l) => l.typing); if (typing) { this.waited = 0; return; }
    if (this.waited === 0) for (const l of Object.values(this.lines)) if (l.on && l === this.lastLine) l.el.classList.add('ready'); this.waited += dt; if (this.fast ? this.waited > 0.05 : this.auto && this.waited > this.auto + (this.lastLine?.text.length ?? 0) * 0.028) this.go();
  }
  private lastLine: Line | null = null;
  /** Shows a line in one voice. Resolves when the player has read it. */
  line(kind: Voice, text: T | string, v?: Record<string, string | number>): Promise<void> { this.put(kind, text, v); return this.next(); }
  put(kind: Voice, text: T | string, v?: Record<string, string | number>): void {
    const l = this.lines[kind]; this.fades = this.fades.filter((f) => f.k !== kind); l.set(tr(text, v), this.seed++); this.lastLine = l; this.waited = 0;
    // The two voices may stand side by side. The older one steps back.
    for (const o of Object.values(this.lines)) if (o !== l && o.on) { const pair = (kind === 'speech' && (o.kind === 'writing' || o.kind === 'paper')) || (o.kind === 'speech' && (kind === 'writing' || kind === 'paper')); if (pair) { o.finish(); o.back = true; o.el.classList.remove('ready'); } else o.hide(); }
  }
  /** Nobody could have read it yet. */
  reading(k: Voice): boolean { const l = this.lines[k]; return !this.fast && l.on && (l.typing || l.age < 0.7 + l.text.length * 0.045); }
  /** The line leaves by itself, unless a newer one has taken its place. */
  fadeAfter(k: Voice, secs: number): void { const l = this.lines[k], id = this.seed; const t = { k, id, left: secs + l.text.length * 0.03 }; this.fades = [...this.fades.filter((f) => f.k !== k), t]; }
  private fades: { k: Voice; id: number; left: number }[] = [];
  next(): Promise<void> { return new Promise((r) => { this.waiter = r; this.waited = 0; }); }
  hush(...k: Voice[]): void { for (const l of k.length ? k.map((x) => this.lines[x]) : Object.values(this.lines)) l.hide(); }

  /** Big buttons at the bottom (or in the middle). Resolves with the index. */
  choose(opts: Option[], o: { high?: boolean; cols?: number; cls?: string } = {}): Promise<number> {
    return new Promise((done) => {
      const box = h(`div.choices${o.high ? '.high' : ''}${o.cls ? '.' + o.cls : ''}`); const els = opts.map((x, i) => {
        const b = h(`button.choice${x.dark ? '.dark' : ''}${x.cls ? '.' + x.cls : ''}`, { disabled: !!x.off, onclick: () => finish(i), onpointerenter: (e: Event) => { if ((e as PointerEvent).pointerType === 'mouse') this.focus(i); } }, x.html ? h('span', { html: x.html }) : null, x.big ? h('span.big', null, tr(x.t)) : tr(x.t), x.sub ? h('small', null, tr(x.sub)) : null) as HTMLButtonElement; box.append(b); return b;
      });
      const finish = (i: number) => { if (!this.pick || els[i].disabled) return; this.pick = null; this.onSound('ui_ok'); box.remove(); done(i); };
      this.layer.append(box); els.forEach((b, i) => { b.style.backgroundImage = opts[i].dark ? brushShape(b.offsetWidth, b.offsetHeight, i + 2, '#07050b', '#ff3d8b') : paperShape(b.offsetWidth, b.offsetHeight, i + 3); });
      this.pick = { els, i: -1, cols: o.cols ?? 1, done: finish }; if (this.input.mode === 'keys') this.focus(els.findIndex((e) => !e.disabled)); this.onChoice?.(opts, finish);
    });
  }
  /** Takes the open buttons away without an answer. */
  closeChoice(): void { this.pick = null; clear(this.layer); }
  focusChoice(i: number): void { this.focus(i); }
  blurChoice(): void { const p = this.pick; if (!p) return; p.els.forEach((e) => e.classList.remove('sel')); p.i = -1; }
  get choosing(): boolean { return !!this.pick; }
  get waiting(): boolean { return !!this.waiter; }

  shout(text: T | string, cls = ''): HTMLElement { const e = h(`div.shout${cls ? '.' + cls.split(' ').join('.') : ''}`, null, tr(text)); this.top.append(e); if (!cls.includes('stay')) setTimeout(() => e.remove(), 1250); return e; }
  toast(text: T | string, v?: Record<string, string | number>): void { const e = h('div.toast', null, tr(text, v)); this.top.append(e); e.style.backgroundImage = paperShape(e.offsetWidth, e.offsetHeight, this.seed++ % 9 + 1); setTimeout(() => e.remove(), 2250); }
  /** The clock and the name of the night, on black. */
  title(clock: string, name: T | string): HTMLElement { const e = h('div.card', null, h('div.clock', null, clock), h('div.name', null, tr(name))); this.top.append(e); return e; }
  corner(kind: 'menu' | 'skip', fn: () => void): HTMLElement { const b = h(`button.corner.${kind}`, { onclick: fn, title: tr(kind === 'menu' ? S.menu : S.skip) }, h('i')); b.style.backgroundImage = blotShape(104, kind === 'menu' ? 2 : 5); this.root.append(b); return b; }
  reset(): void { this.fades = []; this.hush(); this.waiter = null; this.pick = null; clear(this.layer); clear(this.hud); clear(this.top); }
}
