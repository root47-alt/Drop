import type { Pt, Stage } from './stage.ts';

export type Key = 'left' | 'right' | 'up' | 'down' | 'ok' | 'back' | 'light' | 'trick' | 'note' | 'menu' | 'skip';
const KEYS: Record<string, Key> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down',
  Enter: 'ok', NumpadEnter: 'ok', Space: 'ok', Escape: 'menu', Backspace: 'back', KeyF: 'light', KeyQ: 'light', KeyE: 'trick', KeyT: 'trick', Tab: 'note', KeyN: 'note', ShiftLeft: 'skip', ShiftRight: 'skip', ControlLeft: 'skip',
};
/** Standard gamepad mapping (also Steam Deck). */
const PAD: [number, Key][] = [[0, 'ok'], [1, 'back'], [2, 'light'], [3, 'trick'], [4, 'note'], [5, 'skip'], [7, 'skip'], [9, 'menu'], [8, 'note'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right']];
const ARROWS: Key[] = ['left', 'right', 'up', 'down'];

export type Mode = 'mouse' | 'touch' | 'keys';
/** What a scene listens to. Newest layer first; return true to keep the event. */
export interface Layer {
  move?(p: Pt, touch: boolean): boolean | void;
  down?(p: Pt, touch: boolean): boolean | void;
  up?(p: Pt, touch: boolean): boolean | void;
  key?(k: Key): boolean | void;
  /** The key was let go. Only for things that are held. */
  keyUp?(k: Key): boolean | void;
}

/** One place for mouse, touch, keyboard and gamepad. Pointer positions are in stage units. */
export class Input {
  readonly p: Pt = { x: -9999, y: -9999 };
  down = false;
  mode: Mode = 'mouse';
  private layers: Layer[] = [];
  private pad = new Map<Key, number>();
  /** Keys held right now, keyboard and pad together. */
  readonly held = new Set<Key>();
  onMode: (m: Mode) => void = () => {};
  /** Any first contact: used to unlock the sound. */
  onAny: () => void = () => {};

  constructor(private stage: Stage) {
    const at = (e: PointerEvent) => { const q = stage.map(e.clientX, e.clientY); this.p.x = q.x; this.p.y = q.y; this.setMode(e.pointerType === 'touch' ? 'touch' : 'mouse'); return { ...this.p }; };
    const t = (e: PointerEvent) => e.pointerType === 'touch'; const el = stage.canvas;
    addEventListener('pointermove', (e) => { const q = at(e); this.send((l) => l.move?.(q, t(e))); });
    addEventListener('pointerdown', () => this.onAny(), true);
    el.addEventListener('pointerdown', (e) => { const q = at(e); this.down = true; try { el.setPointerCapture(e.pointerId); } catch { /* not all pointers can be captured */ } this.send((l) => l.down?.(q, t(e))); });
    const up = (e: PointerEvent) => { const q = at(e); if (!this.down) return; this.down = false; this.send((l) => l.up?.(q, t(e))); if (t(e)) { this.p.x = -9999; this.p.y = -9999; } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('blur', () => { this.down = false; for (const k of [...this.held]) this.release(k); });
    addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('keydown', (e) => {
      const k = KEYS[e.code]; if (!k || e.metaKey || e.altKey || (e.ctrlKey && k !== 'skip')) return; e.preventDefault(); if (e.repeat && !ARROWS.includes(k)) return;
      this.setMode('keys'); this.onAny(); this.held.add(k); this.press(k);
    });
    addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k) this.release(k); });
  }
  private setMode(m: Mode): void { if (m === this.mode) return; this.mode = m; document.documentElement.dataset.input = m; this.onMode(m); }
  private send(f: (l: Layer) => boolean | void): boolean { for (let i = this.layers.length - 1; i >= 0; i--) if (f(this.layers[i])) return true; return false; }
  press(k: Key): boolean { return this.send((l) => l.key?.(k)); }
  private release(k: Key): void { if (this.held.delete(k)) this.send((l) => l.keyUp?.(k)); }
  /** Returns a function that removes the layer. */
  add(l: Layer): () => void { this.layers.push(l); return () => { const i = this.layers.indexOf(l); if (i >= 0) this.layers.splice(i, 1); }; }
  /** For the robot: a tap at a point of the stage. */
  tap(p: Pt): void { this.p.x = p.x; this.p.y = p.y; this.send((l) => l.move?.(p, false)); this.send((l) => l.down?.(p, false)); this.send((l) => l.up?.(p, false)); }

  /** Gamepads have no events: call once per frame. */
  poll(now: number): void {
    const pads = navigator.getGamepads?.() ?? []; const held = new Set<Key>();
    for (const g of pads) { if (!g) continue; for (const [i, k] of PAD) if (g.buttons[i]?.pressed) held.add(k); const x = g.axes[0] ?? 0, y = g.axes[1] ?? 0; if (x < -0.55) held.add('left'); if (x > 0.55) held.add('right'); if (y < -0.55) held.add('up'); if (y > 0.55) held.add('down'); }
    for (const k of held) { const t = this.pad.get(k); if (t === undefined || (now > t && ARROWS.includes(k))) { this.pad.set(k, now + (t === undefined ? 0.38 : 0.13)); this.setMode('keys'); this.onAny(); this.held.add(k); this.press(k); } }
    for (const k of [...this.pad.keys()]) if (!held.has(k)) { this.pad.delete(k); this.release(k); }
  }
}

export const vibrate = (ms: number | number[]): void => { try { navigator.vibrate?.(ms); } catch { /* optional */ } };
