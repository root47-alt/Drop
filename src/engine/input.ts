/** One place for mouse, touch, keyboard and gamepad. Places of the pointer are in stage units. */
import { isArrow, KEYS, type Key } from './input/keys.ts';
import { connectedPads, keysOn, kindOf, type PadKind } from './input/pads.ts';
import type { Pt, Stage } from './stage.ts';
import { LAYOUT } from './steam.ts';

export type { Key, PadKind };
export type Mode = 'mouse' | 'touch' | 'keys';

/** What a scene listens to. The newest layer hears it first; return true to keep the event from the others. */
export interface Layer {
  move?(p: Pt, touch: boolean): boolean | void;
  down?(p: Pt, touch: boolean): boolean | void;
  up?(p: Pt, touch: boolean): boolean | void;
  key?(k: Key): boolean | void;
  /** The key was let go. Only for things that are held. */
  keyUp?(k: Key): boolean | void;
}

/** So far (in pixels of the window) a mouse has to go before it takes over from keys and pads: a table that shakes is no hand. */
const NUDGE = 7;
/** Seconds until a held arrow repeats itself, and then between two steps. */
const FIRST_REPEAT = 0.38;
const NEXT_REPEAT = 0.13;
/** The same press can come from two sources, one a little slower than the other. So soon after the end of a press it is no new one. */
const SAME_PRESS = 0.05;
/** Nothing of the game is there. */
const NOWHERE = -9999;

const RIGHT_BUTTON = 2;

const isTouch = ({ pointerType }: PointerEvent): boolean => pointerType === 'touch';

export class Input {
  readonly p: Pt = { x: NOWHERE, y: NOWHERE };
  down = false;
  mode: Mode = 'mouse';
  /** Keys held right now, keyboard and pad together. */
  readonly held = new Set<Key>();
  /** The arrow that is pressed just now has been held down for a while, and only repeats itself. */
  repeats = false;
  /** Steam knows better than the browser which pad it is. */
  kind: PadKind | null = null;
  onMode: (mode: Mode) => void = () => {};
  /** At the table Space flips the switch, unless something there asks for a yes. Everywhere else it is a plain 'ok'. */
  isSpaceTheSwitch: (() => boolean) | null = null;
  /** Any first contact: used to unlock the sound. */
  onAny: () => void = () => {};

  private readonly layers: Layer[] = [];
  /** Every key that a pad holds down, and when it repeats itself. */
  private readonly onPads = new Map<Key, number>();
  /** When a pad let go of a key. */
  private readonly letGoAt = new Map<Key, number>();
  /**
   * Pads that the page does not see itself: what each source says is down. poll() joins them with the browser's own
   * pads, so a button that two of them report counts once.
   */
  private readonly sources = new Map<string, readonly Key[]>();
  /** Whatever a source has reported since the last poll(). */
  private readonly reported = new Set<Key>();
  /** The keys that our Steam Input layout holds down (steam.ts). */
  private readonly layout = new Set<Key>();

  constructor(private readonly stage: Stage) {
    this.listenToPointers();
    this.listenToKeys();
    addEventListener('contextmenu', (event) => event.preventDefault());
    addEventListener('blur', () => {
      this.sources.clear();
      this.layout.clear();
      this.letGo();
    });
  }

  // ---------------------------------------------------------------- mouse and finger

  private listenToPointers(): void {
    const { canvas } = this.stage;
    /** Where the mouse lay when the keys took over. */
    let rest = { x: 0, y: 0 };
    addEventListener('pointermove', (event) => {
      const { clientX: x, clientY: y } = event;
      if (event.pointerType !== 'mouse' || this.mode !== 'keys') rest = { x, y };
      else if (Math.hypot(x - rest.x, y - rest.y) < NUDGE) return;
      const at = this.follow(event);
      this.send((layer) => layer.move?.(at, isTouch(event)));
    });
    addEventListener('pointerdown', () => this.onAny(), true);
    canvas.addEventListener('pointerdown', (event) => {
      const at = this.follow(event);
      if (event.button === RIGHT_BUTTON) {
        this.press('back');
        return;
      }
      this.down = true;
      capture(canvas, event);
      this.send((layer) => layer.down?.(at, isTouch(event)));
    });
    const up = (event: PointerEvent): void => {
      const at = this.follow(event);
      if (!this.down) return;
      this.down = false;
      this.send((layer) => layer.up?.(at, isTouch(event)));
      if (isTouch(event)) this.leave();
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  }

  private follow(event: PointerEvent): Pt {
    Object.assign(this.p, this.stage.map(event.clientX, event.clientY));
    this.setMode(isTouch(event) ? 'touch' : 'mouse');
    return { ...this.p };
  }

  /** A finger that is lifted points at nothing. */
  private leave(): void {
    this.p.x = NOWHERE;
    this.p.y = NOWHERE;
  }

  // ---------------------------------------------------------------- keyboard

  private listenToKeys(): void {
    addEventListener('keydown', (event) => {
      if (this.isFromTheLayout(event, true)) return;
      const key = this.keyOf(event);
      if (!key) return;
      event.preventDefault();
      if (event.repeat && !isArrow(key)) return;
      this.setMode('keys');
      this.strike(key);
    });
    addEventListener('keyup', (event) => {
      this.isFromTheLayout(event, false);
      const key = KEYS[event.code];
      if (key) this.release(key);
      if (event.code === 'Space') this.release('light');
    });
  }

  /** Nothing if it means nothing to the game, or something else to the browser. */
  private keyOf({ code, metaKey, altKey, ctrlKey }: KeyboardEvent): Key | undefined {
    const key = code === 'Space' && this.isSpaceTheSwitch?.() ? 'light' : KEYS[code];
    return metaKey || altKey || (ctrlKey && key !== 'skip') ? undefined : key;
  }

  /** Steam turns the buttons of a pad into keys that nobody types. They go the way of a pad. */
  private isFromTheLayout(event: KeyboardEvent, isDown: boolean): boolean {
    const key = LAYOUT[event.code];
    if (!key || event.altKey || event.ctrlKey || event.metaKey) return false;
    event.preventDefault();
    if (isDown) this.layout.add(key);
    else this.layout.delete(key);
    if (!event.repeat) this.feed('layout', [...this.layout]);
    return true;
  }

  // ---------------------------------------------------------------- pads

  /** From outside the page: everything that one source holds down now. A tap shorter than a picture still counts. */
  feed(source: string, held: readonly Key[]): void {
    for (const key of held) this.reported.add(key);
    this.sources.set(source, held);
  }

  /** Pads have no events: call it once for every picture. `now`: in seconds. */
  poll(now: number): void {
    const pads = connectedPads();
    const held = new Set([...this.reported, ...[...this.sources.values()].flat(), ...pads.flatMap(keysOn)]);
    this.reported.clear();
    const kind = this.kind ?? kindOf(pads);
    for (const key of held) this.holdOnPad(key, now, kind);
    for (const key of [...this.onPads.keys()]) {
      if (held.has(key)) continue;
      this.onPads.delete(key);
      this.letGoAt.set(key, now);
      this.release(key);
    }
  }

  private holdOnPad(key: Key, now: number, kind: PadKind): void {
    const repeatsAt = this.onPads.get(key);
    const isNew = repeatsAt === undefined;
    if (isNew && now - (this.letGoAt.get(key) ?? -9) < SAME_PRESS) {
      this.onPads.set(key, Infinity);
      return;
    }
    if (!isNew && !(now > repeatsAt && isArrow(key))) return;
    this.onPads.set(key, now + (isNew ? FIRST_REPEAT : NEXT_REPEAT));
    this.setMode('keys', kind);
    this.strike(key);
  }

  // ---------------------------------------------------------------- what all of them have in common

  /** `pad` picks the pictures of the buttons (style.css, `kbd[data-b]`); a pad is mode 'keys' like the keyboard. */
  private setMode(mode: Mode, pad = ''): void {
    const { dataset } = document.documentElement;
    if ((dataset.pad ?? '') !== pad) dataset.pad = pad;
    if (mode === this.mode) return;
    this.mode = mode;
    dataset.input = mode;
    this.onMode(mode);
  }

  private strike(key: Key): void {
    this.onAny();
    this.repeats = this.held.has(key);
    this.held.add(key);
    this.press(key);
  }

  press(key: Key): boolean {
    return this.send((layer) => layer.key?.(key));
  }

  private release(key: Key): void {
    if (this.held.delete(key)) this.send((layer) => layer.keyUp?.(key));
  }

  /**
   * Nothing is held any more: a menu has come up, or another window. Everybody hears it, or behind the menu a light
   * would go out that nobody is holding.
   */
  letGo(): void {
    this.down = false;
    for (const layer of [...this.layers]) layer.up?.({ x: NOWHERE, y: NOWHERE }, false);
    for (const key of [...this.held]) this.release(key);
  }

  /** From the newest layer to the oldest, until one of them keeps it. */
  private send(tell: (layer: Layer) => boolean | void): boolean {
    for (let i = this.layers.length - 1; i >= 0; i--) if (tell(this.layers[i])) return true;
    return false;
  }

  /** Returns a function that removes the layer. */
  add(layer: Layer): () => void {
    this.layers.push(layer);
    return () => {
      const at = this.layers.indexOf(layer);
      if (at >= 0) this.layers.splice(at, 1);
    };
  }
}

/** So that the end of a drag is heard as well, wherever it ends. Not every pointer can be captured. */
function capture(canvas: HTMLCanvasElement, { pointerId }: PointerEvent): void {
  try {
    canvas.setPointerCapture(pointerId);
  } catch {
    // Then the window hears it (listenToPointers).
  }
}
