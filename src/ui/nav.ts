import type { Key } from '../engine/input.ts';
import type { Game } from '../game.ts';

export interface NavOpt {
  /** Backspace, or B on a pad. In a modal screen also the menu key. */
  back?: () => void;
  /** Sees a key before anybody else. Return true to keep it. */
  key?: (k: Key) => boolean | void;
  /** For windows that lie over the game: nothing below them hears anything. */
  modal?: boolean;
  /** Where the focus starts when keys or a pad are used. Without it: the first button. */
  first?: () => HTMLElement | null | undefined;
}
interface Box { x0: number; y0: number; x1: number; y1: number }

/**
 * Keyboard, pad, mouse and robot for a screen that is made of HTML.
 * Everything that can be pressed is a <button> (or has the class `hit`) inside `root`. The chosen one carries the class `sel`: style that instead of :hover.
 *  - The arrows go to the nearest button in that direction. A button with `data-lr` keeps left and right for itself and receives the event 'lr' (detail -1 or 1): sliders.
 *  - Something that scrolls has `data-scroll`: the focus pulls it along. Make it draggable with `scroller`.
 *  - `data-go` marks buttons that lead on. The robot presses one of them, so a screen without any `data-go` is a dead end for it.
 * Ends by itself when the flow of scenes changes.
 */
export class Nav {
  el: HTMLElement | null = null;
  /** Switched off while lines or choices of the normal interface are on screen. */
  on = true;
  private offs: (() => void)[] = [];
  constructor(readonly g: Game, readonly root: HTMLElement, readonly o: NavOpt = {}) {
    const all = !!o.modal; const over = (e: PointerEvent): void => { if (e.pointerType !== 'mouse' || !this.on) return; const t = (e.target as HTMLElement).closest?.<HTMLElement>('button, .hit'); if (t && root.contains(t) && this.open(t)) this.focus(t, t !== this.el); };
    root.addEventListener('pointerover', over); this.offs.push(() => root.removeEventListener('pointerover', over), g.input.add({ down: () => all && this.on, move: () => all && this.on, up: () => all && this.on, key: (k) => (this.on && this.key(k)) || (all && this.on) }));
    g.navs.push(this); if (g.input.mode === 'keys') this.focus(this.start(), true);
  }
  end(): void { for (const f of this.offs) f(); this.offs = []; this.focus(null, true); this.g.navs = this.g.navs.filter((n) => n !== this); }
  /** Can it be pressed right now? */
  open(e: HTMLElement): boolean { return !(e as HTMLButtonElement).disabled && e.isConnected && !e.closest('.off, [inert]') && e.getClientRects().length > 0; }
  list(): HTMLElement[] { return [...this.root.querySelectorAll<HTMLElement>('button, .hit')].filter((e) => this.open(e)); }
  private start(): HTMLElement | null { const f = this.o.first?.(); return f && this.open(f) ? f : this.list()[0] ?? null; }
  focus(e: HTMLElement | null | undefined, quiet = false): void { if (e === this.el || (!e && !this.el)) return; this.el?.classList.remove('sel'); this.el = e ?? null; if (!e) return; e.classList.add('sel'); this.reveal(e); if (!quiet) this.g.snd.sfx('ui_move', { vol: 0.5 }); e.dispatchEvent(new CustomEvent('pick')); }

  /** Rectangle in stage units, also on a phone that is held upright (the stage is turned there). */
  box(e: HTMLElement): Box { const r = e.getBoundingClientRect(), s = this.g.stage, a = s.map(r.left, r.top), b = s.map(r.right, r.bottom); return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y) }; }
  private reveal(e: HTMLElement): void { const c = e.closest<HTMLElement>('[data-scroll]'); if (!c) return; const a = this.box(e), b = this.box(c); if (a.y1 > b.y1 - 24) c.scrollTop += a.y1 - b.y1 + 24; else if (a.y0 < b.y0 + 24) c.scrollTop -= b.y0 - a.y0 + 24; }
  move(k: Key): boolean {
    if (!this.el || !this.open(this.el)) { this.focus(this.start()); return true; }
    const a = this.box(this.el), h = k === 'left' || k === 'right', d = k === 'left' || k === 'up' ? -1 : 1; let best: HTMLElement | null = null, score = 1e9;
    for (const e of this.list()) {
      if (e === this.el) continue; const b = this.box(e); const ma = h ? (a.x0 + a.x1) / 2 : (a.y0 + a.y1) / 2, mb = h ? (b.x0 + b.x1) / 2 : (b.y0 + b.y1) / 2; if ((mb - ma) * d < 6) continue;
      const gap = Math.max(0, h ? (d > 0 ? b.x0 - a.x1 : a.x0 - b.x1) : d > 0 ? b.y0 - a.y1 : a.y0 - b.y1); const side = h ? Math.max(0, b.y0 - a.y1, a.y0 - b.y1) : Math.max(0, b.x0 - a.x1, a.x0 - b.x1); const off = Math.abs(h ? (b.y0 + b.y1 - a.y0 - a.y1) / 2 : (b.x0 + b.x1 - a.x0 - a.x1) / 2);
      const v = gap + side * 3 + off * 0.35 + Math.abs(mb - ma) * 0.1; if (v < score) { score = v; best = e; }
    }
    if (best) this.focus(best); return true;
  }
  key(k: Key): boolean {
    if (this.o.key?.(k)) return true; if (k === 'back' || (k === 'menu' && this.o.modal)) { if (!this.o.back) return false; this.o.back(); return true; }
    if (k === 'ok') { if (this.el && this.open(this.el)) this.el.click(); else this.focus(this.start()); return true; }
    if ((k === 'left' || k === 'right') && this.el?.dataset.lr !== undefined && this.open(this.el)) { this.el.dispatchEvent(new CustomEvent('lr', { detail: k === 'left' ? -1 : 1 })); return true; }
    return k === 'left' || k === 'right' || k === 'up' || k === 'down' ? this.move(k) : false;
  }
  /** For the robot. */
  auto(rnd: () => number): string | null { const l = this.list().filter((e) => e.dataset.go !== undefined); if (!l.length) return null; const e = l[Math.floor(rnd() * l.length)]; e.click(); return e.dataset.go || e.textContent?.slice(0, 30) || '?'; }
}

/** Scrolls by wheel and by dragging, on turned phones too. A drag never counts as a tap. */
export function scroller(g: Game, el: HTMLElement): void {
  let y0 = 0, s0 = 0, id = -1, far = false, v = 0; el.dataset.scroll = ''; el.style.overflow = 'hidden'; el.style.touchAction = 'none'; el.style.pointerEvents = 'auto'; const at = (e: PointerEvent): number => g.stage.map(e.clientX, e.clientY).y;
  el.addEventListener('wheel', (e) => { el.scrollTop += e.deltaY / g.stage.scale; e.preventDefault(); }, { passive: false }); el.addEventListener('pointerdown', (e) => { id = e.pointerId; y0 = at(e); s0 = el.scrollTop; far = false; v = 0; });
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const d = at(e) - y0; if (!far && Math.abs(d) > 14) { far = true; try { el.setPointerCapture(id); } catch { /* gone already */ } } if (far) { const s = s0 - d; v = s - el.scrollTop; el.scrollTop = s; } });
  const end = (e: PointerEvent): void => { if (e.pointerId !== id) return; id = -1; if (!far) return; const glide = (): void => { if (id >= 0 || Math.abs(v) < 0.6 || !el.isConnected) return; el.scrollTop += v; v *= 0.93; requestAnimationFrame(glide); }; glide(); setTimeout(() => { far = false; }, 60); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('click', (e) => { if (far) { e.stopPropagation(); e.preventDefault(); } }, true);
}
