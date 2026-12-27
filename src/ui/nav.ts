import type { Key } from '../engine/input.ts';
import type { Game } from '../game.ts';
import { Grace } from './grace.ts';
import { sit } from './sitter.ts';

export type Dir = 'left' | 'right' | 'up' | 'down';
export interface NavOpt {
  /** Backspace, or B on a pad. In a modal screen also the menu key. */
  back?: () => void;
  /** For pages that fill the screen: there the menu key (Escape) leads back as well. */
  escape?: boolean;
  /** Sees a key before anybody else. Return true to keep it. */
  key?: (k: Key) => boolean | void;
  /** For windows that lie over the game: nothing below them hears anything. */
  modal?: boolean;
  /** Where the focus starts when keys or a pad are used. Without it: the first button. `towards` is the arrow that was pressed. */
  first?: (towards?: Dir) => HTMLElement | null | undefined;
  /** The screen as rows: up and down change the row, left and right stay in it, however crooked everything hangs. Without it the places on the screen decide. */
  rows?: () => readonly (readonly (HTMLElement | null | undefined)[])[];
  /** From the last row on to the first one, and back: menus. */
  round?: boolean;
  /** There is nothing more in this direction. Return true if something came of it, a new page for example. */
  edge?: (k: Dir) => boolean | void;
  /** The next or the previous tab or page: see `turning`. */
  turn?: (d: 1 | -1) => void;
  /** Without the moth that sits on what is chosen. The title has its own, which also follows the mouse. */
  bare?: boolean;
  /** A menu: one thing is always chosen, from the beginning, and also when the mouse is somewhere else. */
  stay?: boolean;
  /** A wrong choice hurts here, so nothing is chosen before the first key. Whoever still hammers on Enter to hurry the last show only sees where he is. */
  calm?: boolean;
}
interface Box { x0: number; y0: number; x1: number; y1: number }
const isPainted = (e: HTMLElement | null): boolean => e?.dataset.painted !== undefined;
/** Q and E, both shoulders of a pad, and Tab (with Shift backwards) turn to the next tab or page, in every screen that has some. */
export function turning(g: Game, k: Key): 1 | 0 | -1 { if (k === 'light') return -1; if (k === 'trick') return 1; const pad = !!document.documentElement.dataset.pad; return k === 'note' ? (pad || g.input.held.has('skip') ? -1 : 1) : k === 'skip' && pad ? 1 : 0; }

/**
 * Keyboard, pad, mouse and robot for a screen that is made of HTML.
 * Everything that can be pressed is a <button> (or has the class `hit`) inside `root`. The chosen one carries the class `sel`: style that instead of :hover. With keys or a pad a moth sits on it as well (sitter.ts).
 *  - The arrows stay in their row and in their column: `rows`, or what stands next to each other on the screen. At the end of a row nothing jumps anywhere: `edge` may turn the page, otherwise the chosen thing only nods.
 *  - A button with `data-lr` keeps left and right for itself and receives the event 'lr' (detail -1 or 1): sliders, and one of a few words.
 *  - Something that scrolls has `data-scroll`: the focus pulls it along. Make it draggable with `scroller`.
 *  - `data-go` marks buttons that lead on. The robot presses one of them, so a screen without any `data-go` is a dead end for it.
 *  - A button with `data-painted` stands for something that is painted on the stage. The mouse goes through it, so the screen itself says what lies under the mouse and when nothing does, and it has a sound of its own for it.
 * Ends by itself when the flow of scenes changes.
 */
export class Nav {
  el: HTMLElement | null = null;
  /** Switched off while lines or choices of the normal interface are on screen. */
  on = true;
  /** Nobody answers a new page by accident. Call `grace.begin()` when something new comes up on a page that stays. */
  readonly grace: Grace;
  private offs: (() => void)[] = []; /** The column that up and down try to keep. It moves along when the way leads through something that hangs elsewhere. */ private x = 0; private bumped = 0;
  constructor(readonly g: Game, readonly root: HTMLElement, readonly o: NavOpt = {}) {
    this.grace = new Grace(g.input); const all = !!o.modal; // Only a mouse that really moves chooses something, not one that lies still while a new screen comes up below it. (After the listener of input.ts, which has decided by now whether it does.)
    const over = (e: PointerEvent): void => { const at = e.target as HTMLElement; if (e.pointerType !== 'mouse' || !this.on || g.input.mode !== 'mouse') return; const t = at.closest?.<HTMLElement>('button, .hit'); if (t && root.contains(t) && this.open(t)) this.focus(t, true); else if (!e.buttons && !o.stay && !isPainted(this.el)) this.focus(null); };
    addEventListener('pointermove', over); this.offs.push(() => removeEventListener('pointermove', over), g.input.add({ down: () => all && this.on, move: () => all && this.on, up: () => all && this.on, key: (k) => (this.on && this.key(k)) || (all && this.on) }));
    g.navs.push(this); sit(g); if ((g.input.mode === 'keys' && !o.calm) || o.stay) this.focus(this.start(), true);
  }
  end(): void { for (const f of this.offs) f(); this.offs = []; this.focus(null, true); this.g.navs = this.g.navs.filter((n) => n !== this); }
  /** Can it be pressed right now? */
  open(e: HTMLElement): boolean { return !(e as HTMLButtonElement).disabled && e.isConnected && !e.closest('.off, [inert]') && e.getClientRects().length > 0; }
  list(): HTMLElement[] { return [...this.root.querySelectorAll<HTMLElement>('button, .hit')].filter((e) => this.open(e)); }
  /** What was chosen is no longer there: back to where the keys begin. The `pick` says so (detail 'rest'), for screens that are just showing something else. */
  rest(): void { const e = this.start(); if (e) this.focus(e, true, false, 'rest'); }
  private start(towards?: Dir): HTMLElement | null { const f = this.o.first?.(towards); return f && this.open(f) ? f : this.rows()?.[0]?.[0] ?? this.list()[0] ?? null; }
  focus(e: HTMLElement | null | undefined, quiet = false, /** Came from above or below: the column stays the same. */ keep = false, why = ''): void { if (e === this.el || (!e && !this.el)) return; const before = this.el; before?.classList.remove('sel'); this.el = e ?? null; before?.dispatchEvent(new CustomEvent('leave')); if (!e) return; e.classList.add('sel'); this.reveal(e); const b = this.box(e); this.x = keep ? Math.max(b.x0, Math.min(b.x1, this.x)) : (b.x0 + b.x1) / 2; if (!quiet && !isPainted(e)) this.g.snd.sfx('ui_move', { vol: 0.5 }); e.dispatchEvent(new CustomEvent('pick', { detail: why })); }

  /** Rectangle in stage units, also on a phone that is held upright (the stage is turned there). */
  box(e: HTMLElement): Box { const r = e.getBoundingClientRect(), s = this.g.stage, a = s.map(r.left, r.top), b = s.map(r.right, r.bottom); return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y) }; }
  private reveal(e: HTMLElement): void { const c = e.closest<HTMLElement>('[data-scroll]'); if (!c) return; const a = this.box(e), b = this.box(c); if (a.y1 > b.y1 - 24) c.scrollTop += a.y1 - b.y1 + 24; else if (a.y0 < b.y0 + 24) c.scrollTop -= b.y0 - a.y0 + 24; }
  private rows(): HTMLElement[][] | null { return this.o.rows?.().map((r) => r.filter((e): e is HTMLElement => !!e && this.open(e))).filter((r) => r.length) ?? null; }
  /** The nearest one of a row to the column we came down in. */
  private under(row: readonly HTMLElement[]): HTMLElement { let best = row[0], d = 1e9; for (const e of row) { const b = this.box(e), q = Math.abs((b.x0 + b.x1) / 2 - this.x); if (q < d - 1) { d = q; best = e; } } return best; }
  move(k: Dir): boolean {
    if (!this.el || !this.open(this.el)) { this.focus(this.start(k)); return true; }
    const h = k === 'left' || k === 'right', d = k === 'left' || k === 'up' ? -1 : 1, rows = this.rows(), at = rows ? rows.findIndex((r) => r.includes(this.el!)) : -1; let to: HTMLElement | null = null;
    if (rows && at >= 0) { if (h) to = rows[at][rows[at].indexOf(this.el) + d] ?? null; else { const r = rows[at + d] ?? (this.o.round && rows.length > 1 ? rows[(at + d + rows.length) % rows.length] : null); to = r ? this.under(r) : null; } }
    else to = this.near(h, d);
    if (to) this.focus(to, false, !h); else if (!this.o.edge?.(k)) this.nod(h ? d * 12 : 0, h ? 0 : d * 9); return true;
  }
  /** By the places on the screen: first whatever lies straight ahead, then what is more ahead than beside. */
  private near(h: boolean, d: number): HTMLElement | null {
    const a = this.box(this.el!); let best: HTMLElement | null = null, score = 1e9;
    for (const e of this.list()) {
      if (e === this.el) continue; const b = this.box(e), ma = h ? (a.x0 + a.x1) / 2 : (a.y0 + a.y1) / 2, mb = h ? (b.x0 + b.x1) / 2 : (b.y0 + b.y1) / 2, deep = Math.min(h ? a.x1 - a.x0 : a.y1 - a.y0, h ? b.x1 - b.x0 : b.y1 - b.y0); if ((mb - ma) * d < Math.max(6, deep * 0.35)) continue; /* Whatever stands above a wide thing is not to the right of it. */ if (h ? (d > 0 ? b.x1 <= a.x1 : b.x0 >= a.x0) : d > 0 ? b.y1 <= a.y1 : b.y0 >= a.y0) continue;
      const gap = Math.max(0, h ? (d > 0 ? b.x0 - a.x1 : a.x0 - b.x1) : d > 0 ? b.y0 - a.y1 : a.y0 - b.y1), side = h ? Math.max(0, b.y0 - a.y1, a.y0 - b.y1) : Math.max(0, b.x0 - a.x1, a.x0 - b.x1), off = Math.abs(h ? (b.y0 + b.y1 - a.y0 - a.y1) / 2 : (b.x0 + b.x1 - a.x0 - a.x1) / 2); if (h && side > gap + 20) continue;
      const v = gap + side * 3 + off * 0.35 + Math.abs(mb - ma) * 0.1; if (v < score) { score = v; best = e; }
    }
    return best;
  }
  /** Nothing there: it leans that way and comes back. */
  nod(x: number, y: number): void { this.el!.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], { duration: 170, easing: 'ease-out' }); const now = performance.now(); if (now - this.bumped > 300) this.g.snd.sfx('ui_move', { vol: 0.25, rate: 0.6 }); this.bumped = now; }
  key(k: Key): boolean {
    if (this.o.key?.(k)) return true; if (k === 'back' || (k === 'menu' && (this.o.modal || this.o.escape))) { if (!this.o.back) return false; this.o.back(); return true; }
    if (k === 'ok') { if (!this.grace.counts()) { if (this.el) this.nod(0, 5); } else if (this.el && this.open(this.el)) this.el.click(); else this.focus(this.start()); return true; }
    const d = this.o.turn ? turning(this.g, k) : 0; if (d) { this.o.turn!(d); return true; }
    if ((k === 'left' || k === 'right') && this.el?.dataset.lr !== undefined && this.open(this.el)) { this.el.dispatchEvent(new CustomEvent('lr', { detail: k === 'left' ? -1 : 1 })); return true; }
    return k === 'left' || k === 'right' || k === 'up' || k === 'down' ? this.move(k) : false;
  }
  /** For the robot. */
  auto(rnd: () => number): string | null { const l = this.list().filter((e) => e.dataset.go !== undefined); if (!l.length) return null; const e = l[Math.floor(rnd() * l.length)]; e.click(); return e.dataset.go || e.textContent?.slice(0, 30) || '?'; }
}

/** Scrolls by wheel and by dragging, on turned phones too. A drag never counts as a tap. As long as there is something below, the element says so (`data-more`), and its style sheet can fade the last line. */
export function scroller(g: Game, el: HTMLElement): void {
  let y0 = 0, s0 = 0, id = -1, far = false, v = 0; el.dataset.scroll = ''; el.style.overflow = 'hidden'; el.style.touchAction = 'none'; el.style.pointerEvents = 'auto'; const at = (e: PointerEvent): number => g.stage.map(e.clientX, e.clientY).y;
  el.addEventListener('wheel', (e) => { el.scrollTop += e.deltaY / g.stage.scale; e.preventDefault(); }, { passive: false }); el.addEventListener('pointerdown', (e) => { id = e.pointerId; y0 = at(e); s0 = el.scrollTop; far = false; v = 0; });
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const d = at(e) - y0; if (!far && Math.abs(d) > 14) { far = true; try { el.setPointerCapture(id); } catch { /* gone already */ } } if (far) { const s = s0 - d; v = s - el.scrollTop; el.scrollTop = s; } });
  const end = (e: PointerEvent): void => { if (e.pointerId !== id) return; id = -1; if (!far) return; const glide = (): void => { if (id >= 0 || Math.abs(v) < 0.6 || !el.isConnected) return; el.scrollTop += v; v *= 0.93; requestAnimationFrame(glide); }; glide(); setTimeout(() => { far = false; }, 60); };
  const more = (): void => { el.toggleAttribute('data-more', el.scrollHeight - el.clientHeight - el.scrollTop > 30); }; el.addEventListener('scroll', more); const size = new ResizeObserver(more); size.observe(el); if (el.firstElementChild) size.observe(el.firstElementChild);
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('click', (e) => { if (far) { e.stopPropagation(); e.preventDefault(); } }, true);
}
