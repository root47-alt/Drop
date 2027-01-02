import type { Key } from '../engine/input.ts';
import type { Game } from '../game.ts';
import { Grace } from './grace.ts';
import { boxOnStage, type Box } from './nav/box.ts';
import { nearest, nearestToColumn, type Dir } from './nav/nearest.ts';
import { sit } from './sitter.ts';

export type { Dir };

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
  /** The next or the previous tab or page: Q and E, both shoulders of a pad, and Tab (with Shift backwards). */
  turn?: (d: 1 | -1) => void;
  /** Without the moth that sits on what is chosen. The title has its own, which also follows the mouse. */
  bare?: boolean;
  /** A menu: one thing is always chosen, from the beginning, and also when the mouse is somewhere else. */
  stay?: boolean;
  /**
   * A wrong choice hurts here, so nothing is ever chosen for you: nothing before the first key, and nothing after something was sold.
   * The arrows go on from its empty place. Whoever still hammers on Enter to hurry the last show only sees where he is.
   */
  calm?: boolean;
}

/** Two nods that follow each other faster than this make only one sound. */
const NOD_MS = 300;

/**
 * Keyboard, pad, mouse and robot for a screen that is made of HTML.
 * Everything that can be pressed is a <button> (or has the class `hit`) inside `root`. The chosen one carries the class `sel`: style that instead of :hover. With keys or a pad a moth sits on it as well (sitter.ts).
 *  - The arrows stay in their row and in their column: `rows`, or what stands next to each other on the screen. At the end of a row nothing jumps anywhere: `edge` may turn the page, otherwise the chosen thing only nods.
 *  - A button with `data-lr` keeps left and right for itself and receives the event 'lr' (detail -1 or 1): sliders, and one of a few words.
 *  - `data-go` marks buttons that lead on. The robot presses one of them, so a screen without any `data-go` is a dead end for it.
 *  - A button with `data-painted` stands for something that is painted on the stage. The mouse goes through it, so the screen itself says what lies under the mouse and when nothing does, and it has a sound of its own for it.
 * Ends by itself when the flow of scenes changes.
 */
export class Nav {
  /** What is chosen. */
  el: HTMLElement | null = null;
  /** Switched off while lines or choices of the normal interface are on screen. */
  on = true;
  /** Nobody answers a new page by accident. Call `grace.begin()` when something new comes up on a page that stays. */
  readonly grace: Grace;
  /** The column that up and down try to keep. It moves along when the way leads through something that hangs elsewhere. */
  private column = 0;
  private lastNod = 0;
  private stopListening: () => void;

  constructor(
    readonly g: Game,
    readonly root: HTMLElement,
    readonly o: NavOpt = {},
  ) {
    this.grace = new Grace(g.input);
    this.stopListening = this.listen();
    g.navs.push(this);
    sit(g);
    if ((g.input.mode === 'keys' && !o.calm) || o.stay) this.focus(this.start(), true);
  }

  end(): void {
    this.stopListening();
    if (this.o.modal) this.g.windowClosedAt = performance.now();
    this.focus(null, true);
    this.g.navs = this.g.navs.filter((nav) => nav !== this);
  }

  // ---------------------------------------------------------------- what can be pressed
  /** Can it be pressed right now? */
  open(e: HTMLElement): boolean {
    const isOff = (e as HTMLButtonElement).disabled || !!e.closest('.off, [inert]');
    return !isOff && e.isConnected && e.getClientRects().length > 0;
  }

  list(): HTMLElement[] {
    return [...this.root.querySelectorAll<HTMLElement>('button, .hit')].filter((e) => this.open(e));
  }

  /** Where it is, in units of the stage. */
  box(e: HTMLElement): Box {
    return boxOnStage(this.g.stage, e);
  }

  /** It can be pressed, or it was sold a moment ago and one still stands at its empty place. */
  private isPlace(e: HTMLElement): boolean {
    return this.open(e) || (!!this.o.calm && e.isConnected && e.getClientRects().length > 0);
  }

  // ---------------------------------------------------------------- choosing
  /**
   * Chooses something, or nothing. The old one receives the event `leave`, the new one `pick` with `why` as its detail.
   * `keep`: we came from above or below, so the column stays the same.
   */
  focus(e: HTMLElement | null | undefined, quiet = false, keep = false, why = ''): void {
    const before = this.el;
    const next = e ?? null;
    if (next === before) return;
    before?.classList.remove('sel');
    this.el = next;
    before?.dispatchEvent(new CustomEvent('leave'));
    if (!next) return;
    next.classList.add('sel');
    const { x0, x1 } = this.box(next);
    this.column = keep ? Math.max(x0, Math.min(x1, this.column)) : (x0 + x1) / 2;
    if (!quiet && !isPainted(next)) this.g.snd.sfx('ui_move', { vol: 0.5 });
    next.dispatchEvent(new CustomEvent('pick', { detail: why }));
  }

  /** What was chosen is no longer there: back to where the keys begin. The `pick` says so (detail 'rest'), for screens that are just showing something else. */
  rest(): void {
    const start = this.start();
    if (start) this.focus(start, true, false, 'rest');
  }

  private start(towards?: Dir): HTMLElement | null {
    const first = this.o.first?.(towards);
    if (first && this.open(first)) return first;
    const inRows = this.o.rows?.().flatMap((row) => this.openOf(row));
    return inRows?.[0] ?? this.list()[0] ?? null;
  }

  // ---------------------------------------------------------------- mouse and keys
  /** Gives back what ends it. */
  private listen(): () => void {
    const { g, o } = this;
    // (After the listener of input.ts, which has decided by now whether it is a mouse that moves.)
    const followMouse = (event: PointerEvent): void => this.followMouse(event);
    addEventListener('pointermove', followMouse);
    const swallows = (): boolean => !!o.modal && this.on;
    const stopKeys = g.input.add({
      down: swallows,
      move: swallows,
      up: swallows,
      key: (k) => (this.on && this.key(k)) || swallows(),
    });
    return () => {
      removeEventListener('pointermove', followMouse);
      stopKeys();
    };
  }

  /** Only a mouse that really moves chooses something, not one that lies still while a new screen comes up below it. */
  private followMouse({ pointerType, target, buttons }: PointerEvent): void {
    if (pointerType !== 'mouse' || !this.on || this.g.input.mode !== 'mouse') return;
    const under = (target as HTMLElement).closest?.<HTMLElement>('button, .hit');
    if (under && this.root.contains(under) && this.open(under)) this.focus(under, true);
    else if (!buttons && !this.o.stay && !isPainted(this.el)) this.focus(null);
  }

  /** True if nobody else needs to hear of it. */
  private key(k: Key): boolean {
    const { o } = this;
    if (o.key?.(k)) return true;
    if (k === 'back' || (k === 'menu' && (o.modal || o.escape))) {
      if (!o.back) return false;
      o.back();
      return true;
    }
    if (k === 'ok') {
      this.press();
      return true;
    }
    const turned = o.turn ? this.turned(k) : 0;
    if (turned) {
      o.turn!(turned);
      return true;
    }
    if (k === 'left' || k === 'right') return this.slide(k) || this.move(k);
    return k === 'up' || k === 'down' ? this.move(k) : false;
  }

  private press(): void {
    if (!this.grace.counts()) {
      if (this.el) this.nod(0, 5);
    } else if (!this.el || !this.isPlace(this.el)) this.focus(this.start());
    else if (this.open(this.el)) this.el.click();
    else this.nod(0, 5);
  }

  /** Q and E, both shoulders of a pad, and Tab (with Shift backwards) turn to the next tab or page, in every screen that has some. */
  private turned(k: Key): 1 | 0 | -1 {
    if (k === 'light') return -1;
    if (k === 'trick') return 1;
    const hasPad = !!document.documentElement.dataset.pad;
    if (k === 'note') return hasPad || this.g.input.held.has('skip') ? -1 : 1;
    return k === 'skip' && hasPad ? 1 : 0;
  }

  /** Left and right on something that keeps them for itself. */
  private slide(k: 'left' | 'right'): boolean {
    const { el } = this;
    if (el?.dataset.lr === undefined || !this.open(el)) return false;
    el.dispatchEvent(new CustomEvent('lr', { detail: k === 'left' ? -1 : 1 }));
    return true;
  }

  // ---------------------------------------------------------------- the arrows
  private move(way: Dir): boolean {
    const { el } = this;
    if (!el || !this.isPlace(el)) {
      this.focus(this.start(way));
      return true;
    }
    const isAcross = way === 'left' || way === 'right';
    const step = way === 'left' || way === 'up' ? -1 : 1;
    const next = this.nextTo(el, way, step);
    if (next) this.focus(next, false, !isAcross);
    else if (!this.o.edge?.(way)) this.nod(isAcross ? step * 12 : 0, isAcross ? 0 : step * 9);
    return true;
  }

  private nextTo(el: HTMLElement, way: Dir, step: 1 | -1): HTMLElement | null {
    const boxOf = (e: HTMLElement): Box => this.box(e);
    const rows = this.o.rows?.() ?? [];
    const here = rows.find((row) => row.includes(el));
    if (!here) {
      const others = this.list().filter((other) => other !== el);
      return nearest(boxOf(el), others, boxOf, way);
    }
    if (way === 'left' || way === 'right') return this.openOf(ahead(here, here.indexOf(el), step))[0] ?? null;
    const otherRows = ahead(rows, rows.indexOf(here), step);
    if (this.o.round) otherRows.push(...ahead(rows, rows.indexOf(here), -step as 1 | -1).reverse());
    const row = otherRows.map((others) => this.openOf(others)).find((others) => others.length);
    return row ? nearestToColumn(this.column, row, boxOf) : null;
  }

  private openOf(row: readonly (HTMLElement | null | undefined)[]): HTMLElement[] {
    return row.filter((e): e is HTMLElement => !!e && this.open(e));
  }

  /** Nothing there: it leans that way and comes back. */
  private nod(x: number, y: number): void {
    const back = [{ translate: `${x}px ${y}px` }, { translate: '0 0' }];
    this.el!.animate(back, { duration: 170, easing: 'ease-out' });
    const now = performance.now();
    if (now - this.lastNod > NOD_MS) this.g.snd.sfx('ui_move', { vol: 0.25, rate: 0.6 });
    this.lastNod = now;
  }
}

/** Everything in a row that lies ahead, the nearest first. */
const ahead = <A>(row: readonly A[], place: number, step: 1 | -1): A[] =>
  step > 0 ? row.slice(place + 1) : row.slice(0, place).reverse();

const isPainted = (e: HTMLElement | null): boolean => e?.dataset.painted !== undefined;
