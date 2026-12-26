import type { Pt, Stage } from './stage.ts';

export type Key = 'left' | 'right' | 'up' | 'down' | 'ok' | 'back' | 'a1' | 'a2' | 'a3' | 'menu' | 'skip';
const KEYS: Record<string, Key> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down',
  Enter: 'ok', Space: 'ok', Escape: 'menu', Backspace: 'back', KeyQ: 'a1', KeyE: 'a2', KeyR: 'a3', KeyF: 'a1', Tab: 'a3', ShiftLeft: 'skip',
};
/** Standard gamepad mapping (also Steam Deck). */
const PAD: [number, Key][] = [[0, 'ok'], [1, 'back'], [2, 'a1'], [3, 'a2'], [4, 'a3'], [5, 'skip'], [9, 'menu'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right']];

export type Mode = 'mouse' | 'touch' | 'keys';

/** One place for mouse, touch, keyboard and gamepad. Pointer positions are in stage units. */
export class Input {
  readonly p: Pt = { x: -9999, y: -9999 };
  down = false;
  mode: Mode = 'mouse';
  /** Handlers run newest first; return true to stop. */
  private keyers: ((k: Key) => boolean | void)[] = [];
  private pad = new Map<Key, number>();
  onMode: (m: Mode) => void = () => {};
  onMove: ((p: Pt, e: PointerEvent) => void) | null = null;
  onDown: ((p: Pt, e: PointerEvent) => void) | null = null;
  onUp: ((p: Pt, e: PointerEvent) => void) | null = null;
  onAny: () => void = () => {};

  constructor(private stage: Stage) {
    const at = (e: PointerEvent) => { const q = stage.map(e.clientX, e.clientY); this.p.x = q.x; this.p.y = q.y; this.setMode(e.pointerType === 'touch' ? 'touch' : 'mouse'); return q; };
    const el = stage.canvas;
    addEventListener('pointermove', (e) => { const q = at(e); this.onMove?.(q, e); });
    el.addEventListener('pointerdown', (e) => { const q = at(e); this.down = true; this.onAny(); try { el.setPointerCapture(e.pointerId); } catch { /* not all pointers can be captured */ } this.onDown?.(q, e); });
    const up = (e: PointerEvent) => { const q = at(e); if (!this.down) return; this.down = false; this.onUp?.(q, e); if (e.pointerType === 'touch') { this.p.x = -9999; this.p.y = -9999; } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('blur', () => { this.down = false; });
    addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('keydown', (e) => {
      const t = e.target as HTMLElement | null; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && e.code !== 'Escape' && e.code !== 'Enter') return;
      const k = KEYS[e.code]; if (!k || e.repeat && k !== 'left' && k !== 'right' && k !== 'up' && k !== 'down') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      this.setMode('keys'); this.onAny(); if (this.fire(k)) e.preventDefault();
    });
  }
  private setMode(m: Mode): void { if (m === this.mode) return; this.mode = m; document.documentElement.dataset.input = m; this.onMode(m); }
  private fire(k: Key): boolean { for (let i = this.keyers.length - 1; i >= 0; i--) if (this.keyers[i](k)) return true; return false; }
  /** Returns a function that removes the handler. */
  onKey(fn: (k: Key) => boolean | void): () => void { this.keyers.push(fn); return () => { const i = this.keyers.indexOf(fn); if (i >= 0) this.keyers.splice(i, 1); }; }

  /** Gamepads have no events: call once per frame. */
  poll(now: number): void {
    const pads = navigator.getGamepads?.() ?? []; const held = new Set<Key>();
    for (const g of pads) { if (!g) continue; for (const [i, k] of PAD) if (g.buttons[i]?.pressed) held.add(k); const x = g.axes[0] ?? 0, y = g.axes[1] ?? 0; if (x < -0.55) held.add('left'); if (x > 0.55) held.add('right'); if (y < -0.55) held.add('up'); if (y > 0.55) held.add('down'); }
    for (const k of held) { const t = this.pad.get(k); if (t === undefined || (now > t && ['left', 'right', 'up', 'down'].includes(k))) { this.pad.set(k, now + (t === undefined ? 0.38 : 0.13)); this.setMode('keys'); this.onAny(); this.fire(k); } }
    for (const k of [...this.pad.keys()]) if (!held.has(k)) this.pad.delete(k);
  }
}

export const vibrate = (ms: number | number[]): void => { try { navigator.vibrate?.(ms); } catch { /* optional */ } };
