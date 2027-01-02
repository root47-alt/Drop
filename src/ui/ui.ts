/** All words and buttons over the picture. The scene decides when, this decides how. */
import '@fontsource/itim/latin-400.css';
import '@fontsource/itim/latin-ext-400.css';
import '@fontsource/caveat-brush/latin-400.css';
import '@fontsource/caveat-brush/latin-ext-400.css';
import '@fontsource/londrina-solid/latin-400.css';
import '@fontsource/grenze-gotisch/latin-700.css';
import '@fontsource/grenze-gotisch/latin-ext-700.css';
import { BUTTONS } from '../content/buttons.ts';
import { clear, h } from '../engine/dom.ts';
import { marked, onLang, tr, type T } from '../engine/i18n.ts';
import type { Input, Key } from '../engine/input.ts';
import { weigh } from '../engine/words.ts';
import { blotShape, paperShape } from './ink.ts';
import { Line, type Voice } from './line.ts';
import { caps } from './loud.ts';
import './style.css';

export type { Voice } from './line.ts';

/** One of the answers to choose from. */
export interface Option {
  t: T | string;
}

/** The answers that are on the page just now. */
interface Pick {
  buttons: HTMLElement[];
  /** The marked one, or -1. */
  marked: number;
  /** Seconds since the buttons came up. */
  age: number;
  /** Writes the words on them, in the language of this moment. */
  label: () => void;
  answer: (nth: number) => void;
}

/** Whoever ends a line with a click or a key does not mean the answer that comes up in the same moment. Seconds. */
const TOO_SOON = 0.25;
/** A line has to stand there this long before a click ends it, and with the skip key held it goes on after so many seconds. */
const WAITED_ENOUGH = { click: 0.12, fast: 0.05 };
/** How long a notice stays, see the animation in style.css. */
const TOAST_MS = 2250;

export class Ui {
  readonly lines: Record<Voice, Line>;
  readonly layer = h('div.layer');
  readonly hud = h('div.hud');
  readonly top = h('div.top');
  /** Text speed from the settings. */
  speed = 1;
  /** The player holds the skip key. */
  fast = false;
  /** Lines go on by themselves after so many seconds and some more for their length. 0: they wait for a click. */
  auto = 0;
  onChar: (voice: Voice) => void = () => {};
  onSound: (name: string) => void = () => {};

  private readonly voices: readonly Line[];
  /** The line that came last, and whoever waits until it has been read. */
  private last: Line | null = null;
  private waiter: (() => void) | null = null;
  private waited = 0;
  private pick: Pick | null = null;
  /** Every line gets a brush stroke of its own. */
  private seed = 1;

  constructor(
    readonly root: HTMLElement,
    private readonly input: Input,
  ) {
    const line = (voice: Voice): Line => new Line(voice, () => this.onChar(voice));
    this.lines = {
      speech: line('speech'),
      writing: line('writing'),
      paper: line('paper'),
      tell: line('tell'),
    };
    this.voices = Object.values(this.lines);
    root.append(this.hud, ...this.voices.map(({ el }) => el), this.layer, this.top);
    input.add({ down: () => this.tap(), key: (key) => this.key(key) });
    onLang(() => {
      for (const voice of this.voices) voice.again();
      this.pick?.label();
    });
  }

  /** Everything goes: a new scene begins. */
  reset(): void {
    this.root.classList.remove('visit');
    this.hush();
    // At once: fading out they would jump to where the next page has its bubble, across her face.
    for (const { el } of this.voices) for (const fade of el.getAnimations()) fade.finish();
    this.waiter = null;
    this.pick = null;
    for (const layer of [this.layer, this.hud, this.top]) clear(layer);
  }

  update(dt: number): void {
    if (this.pick) this.pick.age += dt;
    for (const line of this.voices) {
      line.update(dt, this.fast, this.speed);
      if (line.on && line.age > line.leave && (this.fast || line.read)) line.hide();
    }
    if (this.waiter) this.waitForTheReader(dt);
  }

  // ------------------------------------------------------------------ lines
  /** Shows a line in one voice. Resolves when the player has read it. */
  line(voice: Voice, text: T | string, values?: Record<string, string | number>): Promise<void> {
    this.put(voice, text, values);
    this.lines[voice].asked = true;
    return this.next();
  }

  /** Shows a line, and nobody waits for it. */
  put(voice: Voice, text: T | string, values?: Record<string, string | number>): void {
    const line = this.lines[voice];
    line.set(() => marked(text, values), this.seed++);
    this.last = line;
    this.waited = 0;
    for (const other of this.voices) if (other !== line && other.on) makeRoomFor(line, other);
  }

  /** Resolves when the player goes on. */
  next(): Promise<void> {
    return new Promise((resolve) => {
      this.waiter = resolve;
      this.waited = 0;
    });
  }

  /** The line leaves by itself, but never before it can have been read. */
  fadeAfter(voice: Voice, seconds: number): void {
    const line = this.lines[voice];
    line.leave = line.age + seconds + weigh(line.text) * 0.03;
  }

  /** These voices are quiet now, or all of them. */
  hush(...voices: Voice[]): void {
    const lines = voices.length ? voices.map((voice) => this.lines[voice]) : this.voices;
    for (const line of lines) line.hide();
  }

  get waiting(): boolean {
    return !!this.waiter;
  }

  private get typing(): Line[] {
    return this.voices.filter(({ typing }) => typing);
  }

  /** Click anywhere: finish the sentence, then go on. */
  private tap(): boolean {
    if (this.waiter && !this.pick) {
      const { typing } = this;
      for (const line of typing) line.finish();
      if (!typing.length && this.waited > WAITED_ENOUGH.click) this.go();
      return true;
    }
    this.skim();
    return false;
  }

  /** A click that nobody waits for: the first one finishes the sentence, the second one says "I have read that". */
  private skim(): void {
    const { typing } = this;
    if (typing.length) for (const line of typing) line.finish();
    else for (const line of this.voices) line.skim();
  }

  private waitForTheReader(dt: number): void {
    if (this.typing.length) {
      this.waited = 0;
      return;
    }
    if (this.waited === 0 && this.last?.on) this.last.el.classList.add('ready');
    this.waited += dt;
    const reading = weigh(this.last?.text ?? '') * 0.028;
    const isOver = this.fast
      ? this.waited > WAITED_ENOUGH.fast
      : this.auto && this.waited > this.auto + reading;
    if (isOver) this.go();
  }

  private go(): void {
    const { waiter } = this;
    this.waiter = null;
    for (const { el } of this.voices) el.classList.remove('ready');
    waiter?.();
  }

  // ------------------------------------------------------------------ answers
  /** Big buttons at the bottom. Resolves with the number of the chosen one. Keys begin with the `suggested` one. */
  choose(options: Option[], suggested = 0): Promise<number> {
    return new Promise((resolve) => {
      const box = h('div.choices');
      const answer = (nth: number): void => {
        if (!this.pick) return;
        this.pick = null;
        this.onSound('ui_ok');
        box.remove();
        resolve(nth);
      };
      const buttons = options.map((_, nth) => this.answerButton(nth));
      const label = (): void => {
        buttons.forEach((button, nth) => button.replaceChildren(...caps(options[nth].t)));
        // Only now they have their size.
        buttons.forEach((button, nth) => {
          button.style.backgroundImage = paperShape(button.offsetWidth, button.offsetHeight, nth + 3);
        });
      };
      box.append(...buttons);
      this.layer.append(box);
      label();
      this.pick = { buttons, marked: -1, age: 0, label, answer };
      if (this.input.mode === 'keys') this.mark(suggested);
    });
  }

  /** Whoever skips a scene does not want to be asked: the first answer counts. */
  answerFirst(): void {
    this.pick?.answer(0);
  }

  get choosing(): boolean {
    return !!this.pick;
  }

  private answerButton(nth: number): HTMLElement {
    return h('button.choice', {
      onclick: () => {
        if (this.fast || (this.pick?.age ?? 0) >= TOO_SOON) this.pick?.answer(nth);
      },
      onpointermove: (event: Event) => {
        const isMouse = (event as PointerEvent).pointerType === 'mouse' && this.input.mode === 'mouse';
        if (isMouse) this.mark(nth);
      },
    });
  }

  private mark(nth: number): void {
    const { pick } = this;
    if (!pick || nth === pick.marked) return;
    pick.buttons.forEach((button, other) => button.classList.toggle('sel', other === nth));
    pick.marked = nth;
    this.onSound('ui_move');
  }

  private key(key: Key): boolean {
    if (!this.pick) return key === 'ok' && this.tap();
    const isStep = key === 'left' || key === 'up' ? -1 : key === 'right' || key === 'down' ? 1 : 0;
    if (isStep) this.step(isStep);
    else if (key === 'ok') this.takeMarked(this.pick);
    else return false;
    return true;
  }

  private takeMarked({ age, marked, answer }: Pick): void {
    if (age < TOO_SOON && !this.fast) return;
    if (marked < 0) this.step(1);
    else answer(marked);
  }

  /** The answers stand below each other, and after the last one comes the first again. */
  private step(by: number): void {
    const { buttons, marked } = this.pick!;
    const next = (marked + by + buttons.length) % buttons.length;
    if (next !== marked) return this.mark(next);
    // There is only this one: it nods, as everywhere.
    buttons[marked].animate([{ translate: `0 ${9 * by}px` }, { translate: '0 0' }], {
      duration: 170,
      easing: 'ease-out',
    });
    this.onSound('ui_move');
  }

  // ------------------------------------------------------------------ on top of everything
  /** A round button in an upper corner. */
  corner(kind: 'menu' | 'skip', press: () => void): HTMLElement {
    const name = (): string => tr(BUTTONS[kind]);
    const button = h(`button.corner.${kind}`, { onclick: press, title: name() }, h('i'));
    button.addEventListener('pointerenter', () => (button.title = name())); // the language may have changed
    button.style.backgroundImage = blotShape(104, kind === 'menu' ? 2 : 5);
    this.root.append(button);
    return button;
  }

  /** A notice that comes and goes by itself. */
  toast(text: T | string): void {
    const toast = h('div.toast', null, tr(text));
    this.top.append(toast);
    toast.style.backgroundImage = paperShape(toast.offsetWidth, toast.offsetHeight, (this.seed++ % 9) + 1);
    setTimeout(() => toast.remove(), TOAST_MS);
  }
}

/** Her mouth and one more voice may stand side by side: the older line has been read and steps back. Everything else leaves. */
function makeRoomFor(line: Line, other: Line): void {
  const isPair =
    (line.voice === 'speech') !== (other.voice === 'speech') && ![line.voice, other.voice].includes('tell');
  if (!isPair || !other.asked) return other.hide();
  other.finish();
  other.el.classList.remove('ready');
  other.el.classList.add('dim');
}
