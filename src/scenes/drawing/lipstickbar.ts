/** Below her face: how much lipstick is left, and the buttons that go through the mouths, wipe one off and keep one. */
import { DRAWING } from '../../content/drawing.ts';
import { h } from '../../engine/dom.ts';
import { onLang, type T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { paperShape } from '../../ui/ink.ts';
import { cap } from '../../ui/parts.ts';
import { INK, uri } from '../../ui/scrawl.ts';

/** The stub that is left when the lipstick is used up, and what a full one has more. In pixels. */
const STUB = 40;
const FULL = 380;

export interface Presses {
  turn(by: 1 | -1): void;
  wipe(): void;
  keep(): void;
}

export class LipstickBar {
  readonly el: HTMLElement;
  readonly before: HTMLElement;
  readonly next: HTMLElement;
  readonly wipe: HTMLElement;
  readonly keep: HTMLElement;
  private readonly lipstick = h('i', { style: { backgroundImage: uri(420, 46, LIPSTICK) } });
  private readonly paper = new ResizeObserver((entries) =>
    entries.forEach(({ target }) => putOnPaper(target as HTMLElement)),
  );
  private readonly forgetLanguage: () => void;

  constructor(
    private readonly g: Game,
    press: Presses,
  ) {
    this.before = h('button.choice.arrow', { onclick: () => press.turn(-1) }, '◀');
    this.next = h('button.choice.arrow', { onclick: () => press.turn(1) }, '▶');
    this.wipe = h('button.choice', { onclick: () => press.wipe() }, h('span'), cap('del'));
    this.keep = h('button.choice', { onclick: () => press.keep() }, h('span'), cap('ok'));
    this.el = h(
      'div.lipbar',
      null,
      h('div.lips', { style: { backgroundImage: uri(560, 46, TUBE) } }, this.lipstick),
      h('div.row', null, this.before, this.wipe, this.keep, this.next),
    );
    g.ui.layer.append(this.el);
    this.nameTheButtons();
    this.forgetLanguage = onLang(() => (this.el.isConnected ? this.nameTheButtons() : this.forgetLanguage()));
    // The names of the keys come and go, and the paper below them grows and shrinks.
    for (const button of [this.before, this.wipe, this.keep, this.next]) this.paper.observe(button);
  }

  /** `lipstick`: 1 is a new one, 0 an empty one. Without a mouth there is nothing to wipe off and nothing to keep. */
  show(lipstick: number, hasMouth: boolean): void {
    this.lipstick.style.width = `${STUB + lipstick * FULL}px`;
    for (const button of [this.wipe, this.keep]) button.classList.toggle('blank', !hasMouth);
  }

  /** An arrow key does the same as the button, so the button moves. */
  nod(by: 1 | -1): void {
    const button = by > 0 ? this.next : this.before;
    button.animate([{ transform: 'scale(.86)' }, {}], {
      duration: 160,
      easing: 'cubic-bezier(.2,1.7,.4,1)',
    });
  }

  remove(): void {
    this.forgetLanguage();
    this.paper.disconnect();
    this.el.remove();
  }

  private nameTheButtons(): void {
    const write = (button: HTMLElement, name: T): void => {
      button.querySelector('span')!.textContent = this.g.tr(name);
    };
    write(this.wipe, DRAWING.wipeItOff);
    write(this.keep, DRAWING.done);
  }
}

function putOnPaper(button: HTMLElement): void {
  const { offsetWidth: width, offsetHeight: height } = button;
  button.style.backgroundImage = paperShape(width, height, width % 7);
}

// ------------------------------------------------------------------ the lipstick, lying on its side
const TUBE = `
  <path d='M6 8 L62 4 L64 42 L8 40Z' fill='#17101f' stroke='${INK}' stroke-width='6' stroke-linejoin='round'/>
  <path d='M62 9 L122 8 L121 39 L63 38Z' fill='#ffc861' stroke='${INK}' stroke-width='6' stroke-linejoin='round'/>
  <path d='M14 14 L52 11' stroke='#57407f' stroke-width='4' stroke-linecap='round'/>`;
const LIPSTICK = `
  <path d='M-8 11 C120 7 260 12 372 9 C398 9 414 26 412 37 C300 40 130 36 -8 38Z'
    fill='#17101a' stroke='${INK}' stroke-width='6' stroke-linejoin='round'/>
  <path d='M10 18 C120 14 240 19 356 16' stroke='#8f7f9c' stroke-width='4' fill='none' stroke-linecap='round'/>`;
