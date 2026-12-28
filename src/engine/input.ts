import { LAYOUT } from './shell.ts';
import type { Pt, Stage } from './stage.ts';

/** `n1` to `n9` are the number keys: the cards in her fan. */
export type Key = 'left' | 'right' | 'up' | 'down' | 'ok' | 'back' | 'light' | 'trick' | 'note' | 'help' | 'menu' | 'skip' | `n${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}`;
const KEYS: Record<string, Key> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down',
  Enter: 'ok', NumpadEnter: 'ok', Space: 'ok', Escape: 'menu', Backspace: 'back', KeyF: 'light', KeyQ: 'light', KeyE: 'trick', KeyT: 'trick', Tab: 'note', KeyN: 'note', KeyH: 'help', ShiftLeft: 'skip', ShiftRight: 'skip', ControlLeft: 'skip',
  ...Object.fromEntries(([1, 2, 3, 4, 5, 6, 7, 8, 9] as const).flatMap((n) => [[`Digit${n}`, `n${n}`], [`Numpad${n}`, `n${n}`]] as [string, Key][])),
};
/** Standard gamepad mapping (also Steam Deck). */
const PAD: [number, Key][] = [[0, 'ok'], [1, 'back'], [2, 'light'], [3, 'trick'], [4, 'note'], [5, 'skip'], [7, 'skip'], [9, 'menu'], [8, 'note'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right']];
const ARROWS: Key[] = ['left', 'right', 'up', 'down'];

export type Mode = 'mouse' | 'touch' | 'keys';
/** What stands on the buttons. */
export type PadKind = 'xbox' | 'ps' | 'nin';
const PS = /054c|sony|dualsense|dualshock/i, /** A and B, X and Y have changed places there: whoever holds one presses A for yes, wherever it is. */ NIN = /057e|nintendo|joy-con|switch/i;
/** So far (in pixels of the window) a mouse has to go before it takes over from keys and pads: a table that shakes is no hand. */
const NUDGE = 7;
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
  /** Pads that the page does not see itself: what each source says is down. poll() joins them with the browser's own pads, so a button that two of them report counts once. */
  private far = new Map<string, readonly Key[]>(); private fresh = new Set<Key>(); private gone = new Map<Key, number>(); /** Steam knows better than the browser. */ kind: PadKind | null = null;
  /** Keys held right now, keyboard and pad together. */
  readonly held = new Set<Key>();
  /** The arrow that is pressed just now has been held down for a while, and only repeats itself. */
  repeats = false;
  onMode: (m: Mode) => void = () => {};
  /** At the table Space flips the switch, unless something there asks for a yes. Everywhere else it is a plain 'ok'. */
  isSpaceTheSwitch: (() => boolean) | null = null;
  /** Any first contact: used to unlock the sound. */
  onAny: () => void = () => {};

  constructor(private stage: Stage) {
    const at = (e: PointerEvent) => { const q = stage.map(e.clientX, e.clientY); this.p.x = q.x; this.p.y = q.y; this.setMode(e.pointerType === 'touch' ? 'touch' : 'mouse'); return { ...this.p }; };
    const t = (e: PointerEvent) => e.pointerType === 'touch'; const el = stage.canvas;
    let rest = { x: 0, y: 0 }; addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || this.mode !== 'keys') rest = { x: e.clientX, y: e.clientY }; else if (Math.hypot(e.clientX - rest.x, e.clientY - rest.y) < NUDGE) return; const q = at(e); this.send((l) => l.move?.(q, t(e))); });
    addEventListener('pointerdown', () => this.onAny(), true);
    el.addEventListener('pointerdown', (e) => { const q = at(e); if (e.button === 2) { this.press('back'); return; } /* the right button takes a step back */ this.down = true; try { el.setPointerCapture(e.pointerId); } catch { /* not all pointers can be captured */ } this.send((l) => l.down?.(q, t(e))); });
    const up = (e: PointerEvent) => { const q = at(e); if (!this.down) return; this.down = false; this.send((l) => l.up?.(q, t(e))); if (t(e)) { this.p.x = -9999; this.p.y = -9999; } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('blur', () => { this.far.clear(); lay.clear(); this.letGo(); });
    const lay = new Set<Key>(), pads = (e: KeyboardEvent, on: boolean) => { const k = LAYOUT[e.code]; if (!k || e.altKey || e.ctrlKey || e.metaKey) return false; e.preventDefault(); if (on) lay.add(k); else lay.delete(k); if (!e.repeat) this.feed('layout', [...lay]); return true; };
    addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('keydown', (e) => {
      if (pads(e, true)) return; const k = e.code === 'Space' && this.isSpaceTheSwitch?.() ? 'light' : KEYS[e.code]; if (!k || e.metaKey || e.altKey || (e.ctrlKey && k !== 'skip')) return; e.preventDefault(); if (e.repeat && !ARROWS.includes(k)) return;
      this.setMode('keys'); this.onAny(); this.repeats = this.held.has(k); this.held.add(k); this.press(k);
    });
    addEventListener('keyup', (e) => { pads(e, false); const k = KEYS[e.code]; if (k) this.release(k); if (e.code === 'Space') this.release('light'); });
  }
  /** `pad` picks the button pictures (style.css, `kbd[data-b]`); a pad is mode 'keys' like the keyboard. */
  private setMode(m: Mode, pad = ''): void { const d = document.documentElement.dataset; if ((d.pad ?? '') !== pad) d.pad = pad; if (m === this.mode) return; this.mode = m; document.documentElement.dataset.input = m; this.onMode(m); }
  private send(f: (l: Layer) => boolean | void): boolean { for (let i = this.layers.length - 1; i >= 0; i--) if (f(this.layers[i])) return true; return false; }
  press(k: Key): boolean { return this.send((l) => l.key?.(k)); }
  /** Nothing is held any more: a menu has come up, or another window. Everybody hears it, or behind the menu a light would go out that nobody is holding. */
  letGo(): void { this.down = false; for (const l of [...this.layers]) l.up?.({ x: -9999, y: -9999 }, false); for (const k of [...this.held]) this.release(k); }
  private release(k: Key): void { if (this.held.delete(k)) this.send((l) => l.keyUp?.(k)); }
  /** Returns a function that removes the layer. */
  add(l: Layer): () => void { this.layers.push(l); return () => { const i = this.layers.indexOf(l); if (i >= 0) this.layers.splice(i, 1); }; }
  /** For the robot: a tap at a point of the stage. */
  tap(p: Pt): void { this.p.x = p.x; this.p.y = p.y; this.send((l) => l.move?.(p, false)); this.send((l) => l.down?.(p, false)); this.send((l) => l.up?.(p, false)); }

  /** From outside the page: everything that one source holds down now. A tap shorter than a frame still counts. */
  feed(from: string, held: readonly Key[]): void { for (const k of held) this.fresh.add(k); this.far.set(from, held); }
  /** Gamepads have no events: call once per frame. On the desktop only while the window is in front: there the game also runs behind others. */
  poll(now: number): void {
    const pads = window.shell && !document.hasFocus() ? [] : navigator.getGamepads?.() ?? []; const held = new Set<Key>(this.fresh); this.fresh.clear(); for (const l of this.far.values()) for (const k of l) held.add(k); const seen: PadKind = pads.some((g) => g && PS.test(g.id)) ? 'ps' : pads.some((g) => g && NIN.test(g.id)) ? 'nin' : 'xbox';
    for (const g of pads) { if (!g) continue; const swap = NIN.test(g.id); for (const [i, k] of PAD) if (g.buttons[swap && i < 4 ? i ^ 1 : i]?.pressed) held.add(k); const x = g.axes[0] ?? 0, y = g.axes[1] ?? 0; if (x < -0.55) held.add('left'); if (x > 0.55) held.add('right'); if (y < -0.55) held.add('up'); if (y > 0.55) held.add('down'); }
    for (const k of held) { const t = this.pad.get(k); if (t === undefined && now - (this.gone.get(k) ?? -9) < 0.05) { this.pad.set(k, Infinity); continue; } // the same press again, from a slower source
      if (t === undefined || (now > t && ARROWS.includes(k))) { this.pad.set(k, now + (t === undefined ? 0.38 : 0.13)); this.setMode('keys', this.kind ?? seen); this.onAny(); this.repeats = this.held.has(k); this.held.add(k); this.press(k); } }
    for (const k of [...this.pad.keys()]) if (!held.has(k)) { this.pad.delete(k); this.gone.set(k, now); this.release(k); }
  }
}

export const vibrate = (ms: number | number[]): void => { try { navigator.vibrate?.(ms); } catch { /* optional */ } };
