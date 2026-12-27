/** Small papers that say what you are looking at: a lamp on the string, a trick in your pocket. */
import { TABLE } from '../content/table.ts';
import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { lampKind } from '../rules/lamps.ts';
import { PARTS_OF_COLOUR, type Lamp } from '../rules/model.ts';
import { trickKind, type TrickId } from '../rules/tricks.ts';
import { note } from '../ui/parts.ts';
import { growthOf } from './growth.ts';

const WIDTH = 380;
const MARGIN = 24;

export class Tips {
  private paper: HTMLElement | null = null;

  constructor(
    private readonly g: Game,
    private readonly layer: HTMLElement,
  ) {}

  /** What a lamp does, and what her kiss adds. The paper hangs below it. */
  lamp(lamp: Lamp, kiss: string, [x, y]: readonly [number, number]): void {
    const { g } = this;
    const { name, text, colour } = lampKind(lamp.id);
    const [part, ...others] = PARTS_OF_COLOUR[colour];
    const growth = growthOf(lamp);
    const moreLies = others.length ? TABLE.everyPartLies : part && TABLE.oneMoreLie[part];
    const state = lamp.dark ? TABLE.outTonight : moreLies;
    this.show(
      [x - WIDTH / 2, y + 96],
      [
        h('b', null, g.tr(name)),
        h('p', null, g.tr(text)),
        !!kiss && h('p.kiss', null, kiss),
        state && h('p.lie', null, g.tr(state)),
        !!growth && h('p.grown', null, growth),
      ],
    );
  }

  /** What a trick does. The paper lies to the left of the pocket. */
  trick(id: TrickId, pocket: HTMLElement): void {
    const { g } = this;
    const { name, text } = trickKind(id);
    const box = pocket.getBoundingClientRect();
    const corner = g.stage.map(box.left, box.bottom);
    this.show([corner.x - WIDTH / 2, corner.y + 18], [h('b', null, g.tr(name)), h('p', null, g.tr(text))]);
  }

  /** Adds a question to the paper that is open, and returns the button. Her kiss no longer matters, and makes room for it. */
  ask(question: string, why: string, yes: () => void): HTMLElement {
    const button = h('button.tb-yes', { onclick: yes, 'data-perch': 'side' }, question);
    this.paper!.querySelector('.kiss')?.remove();
    if (why) this.paper!.append(h('p.why', null, why));
    this.paper!.append(button);
    this.paper!.classList.add('asking');
    this.dress();
    return button;
  }

  hide(): void {
    this.paper?.remove();
    this.paper = null;
  }

  private show([x, y]: readonly [number, number], lines: (HTMLElement | undefined | false)[]): void {
    this.hide();
    const left = Math.max(MARGIN, Math.min(1920 - WIDTH - MARGIN, x));
    const side = left + WIDTH / 2 < 960 ? 'left' : 'right';
    this.paper = h(
      `div.tb-tip.${side}`,
      { style: { left: `${left}px`, top: `${y}px`, width: `${WIDTH}px` } },
      ...lines.filter((line) => !!line),
    );
    this.layer.append(this.paper);
    this.dress();
  }

  private dress(): void {
    note(this.paper!, { seed: 11, drop: 9 });
  }
}
