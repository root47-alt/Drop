/** Small papers that say what you are looking at. None of them lies over her face or her arms. */
import { EXPLAIN } from '../content/explain.ts';
import { NOT_NOW, TABLE } from '../content/table.ts';
import { h } from '../engine/dom.ts';
import { tr } from '../engine/i18n.ts';
import type { Game } from '../game.ts';
import { lampKind } from '../rules/lamps.ts';
import type { Reason } from '../rules/magic.ts';
import { PARTS_OF_COLOUR, type Lamp, type Picture } from '../rules/model.ts';
import { PICTURES } from '../rules/pictures.ts';
import { stickerKind } from '../rules/stickers.ts';
import { trickKind, type TrickId } from '../rules/tricks.ts';
import { note } from '../ui/parts.ts';
import type { Paper } from './explaining.ts';
import { growthOf } from './growth.ts';
import { boxOf } from './hud/middleof.ts';
import { withMarks } from './lessons/marks.ts';
import { keepUnits } from './numbers.ts';

const STAGE = { width: 1920, height: 1080 };
const MARGIN = 24;
/** Between a thing and its paper. */
const GAP = 14;
/** A paper that hangs on the string of lamps, or beside her, ends above this line. */
const ABOVE_HER_SLEEVES = 780;
/** And one that reaches as far as the arm next to the switch ends above her shoulder. */
const HER_ARM = { right: 1262, shoulder: 640 };
const BESIDE_HER_HEAD = 640;
/** Below the string of lamps, at the edge of the table. While you look for the right word, nothing may hide it or her tags. */
const AT_THE_EDGE = 296;
/** On the left the list of what she still has lies further down, and it is needed for the same question. */
const ABOVE_HER_LIST = 712;

/** Where a paper hangs, once one knows how large it is. */
type Hang = (width: number, height: number) => readonly [left: number, top: number];
type Line = HTMLElement | undefined | null | false;

/** What one should know before one says yes. */
interface Reasons {
  why?: string;
  /** So much light is on the table, for a paper that hides the number. */
  atStake?: string;
}

interface AtTheTable {
  /** There is nothing left for this lamp to do in this round. */
  rests: boolean;
  /** You are looking for the right word, so the paper keeps away from the middle. */
  isAtTheEdge: boolean;
}

export class Tips {
  private paper: HTMLElement | null = null;
  private hang: Hang = () => [0, 0];

  constructor(
    private readonly g: Game,
    private readonly layer: HTMLElement,
  ) {}

  /** What a lamp does, and what her kiss adds. The paper hangs below it, or at the edge of the table on the same side. */
  lamp(
    lamp: Lamp,
    kiss: string,
    [x, y]: readonly [number, number],
    { rests, isAtTheEdge }: AtTheTable,
  ): void {
    const { g } = this;
    const { name, text, colour } = lampKind(lamp.id);
    const [part, ...others] = PARTS_OF_COLOUR[colour];
    const growth = growthOf(lamp);
    const moreLies = others.length ? TABLE.everyPartLies : part && TABLE.oneMoreLie[part];
    const state = lamp.dark ? TABLE.outTonight : rests ? TABLE.restsNow : moreLies;
    const belowIt: Hang = (width, height) => [x - width / 2, Math.min(y + 96, ABOVE_HER_SLEEVES - height)];
    const atTheLeftEdge: Hang = (_, height) => [0, Math.min(AT_THE_EDGE, ABOVE_HER_LIST - height)];
    const atTheRightEdge: Hang = () => [STAGE.width, AT_THE_EDGE];
    const atTheEdge = x < STAGE.width / 2 ? atTheLeftEdge : atTheRightEdge;
    this.show(isAtTheEdge ? atTheEdge : belowIt, [
      h('b', null, g.tr(name)),
      h('p', null, keepUnits(g.tr(text))),
      !!kiss && h('p.kiss', null, kiss),
      state && h('p.lie', null, g.tr(state)),
      !!growth && h('p.grown', null, growth),
    ]);
  }

  /**
   * What a trick does, and why it does not help now. The paper hangs to the left of your pockets, because nobody can
   * decide without the numbers below them. While the two words stand there, it hangs at the edge of the table instead.
   */
  trick(id: TrickId, pocket: HTMLElement, reason: Reason | null, isAtTheEdge = false): void {
    const { g } = this;
    const { name, text } = trickKind(id);
    const { top, bottom } = boxOf(g, pocket);
    const { left } = boxOf(g, pocket.parentElement!);
    const besideThem: Hang = (width, height) => [
      left - GAP - width,
      Math.min(top, HER_ARM.shoulder - height),
    ];
    this.show(isAtTheEdge ? () => [STAGE.width, bottom + 18] : besideThem, [
      h('b', null, g.tr(name)),
      h('p', null, g.tr(text)),
      h('p.why', null, g.tr(reason ? NOT_NOW[reason] : TABLE.worksOnce)),
    ]);
  }

  /** What one of your pictures brings, or its sticker. The paper lies across the lower half of your cards, so all volts stay in sight. */
  picture({ id, sticker }: Picture, x: number, stickersWork: boolean): void {
    const aboutTheSticker = sticker && (stickersWork ? EXPLAIN.stuckOn[sticker] : EXPLAIN.noStickers);
    const { volts = 0, amps = 0, dust = 0 } = sticker ? stickerKind(sticker) : {};
    const text = tr(aboutTheSticker ?? EXPLAIN.picture, { n: PICTURES[id].volts, volts, amps, dust });
    this.show(
      (width, height) => [x - width / 2, STAGE.height - height - 4],
      [h('p', null, text)],
      '.short.low',
    );
  }

  /** One line about something that lies on the table. */
  thing({ text, box, side }: Paper): void {
    const middle = (from: number, to: number, size: number): number => (from + to - size) / 2;
    const { left, top, right, bottom } = box;
    const beside: Record<Paper['side'], Hang> = {
      left: (width, height) => {
        const from = left - GAP - width;
        const lowest = from < HER_ARM.right ? HER_ARM.shoulder : ABOVE_HER_SLEEVES;
        return [from, Math.min(middle(top, bottom, height), lowest - height)];
      },
      above: (_, height) => [left, top - GAP - height],
      below: (width) => [middle(left, right, width), bottom + GAP],
    };
    this.show(beside[side], [h('p', null, ...withMarks(keepUnits(text)))], '.short');
  }

  /** Adds a question to the paper that is open, and returns the button. Her kiss and her lies no longer matter, and make room for it. */
  ask(question: string, { why, atStake }: Reasons, yes: () => void): HTMLElement {
    // Nothing else can be pressed now, and it turns pink. The moth of the keys would only hide its first letter.
    const button = h('button.tb-yes', { onclick: yes, 'data-perch': 'none' }, question);
    const paper = this.paper!;
    for (const line of paper.querySelectorAll('.kiss, .lie')) line.remove();
    if (atStake) paper.append(h('p.stake', null, atStake));
    if (why) paper.append(h('p.why', null, why));
    paper.append(button);
    paper.classList.add('asking');
    this.pin();
    return button;
  }

  /** The paper gives a nod. Answers false if none is open. */
  nod(): boolean {
    this.paper?.animate([{ translate: '0 8px' }, {}], { duration: 180, easing: 'ease-out' });
    return !!this.paper;
  }

  hide(): void {
    this.paper?.remove();
    this.paper = null;
  }

  private show(hang: Hang, lines: readonly Line[], look = ''): void {
    this.hide();
    this.hang = hang;
    this.paper = h(`div.tb-tip${look}`, null, ...lines.filter((line) => !!line));
    this.layer.append(this.paper);
    this.pin();
  }

  /** Puts the paper where it belongs, now that everything is written on it. */
  private pin(): void {
    const paper = this.paper!;
    const { offsetWidth: width, offsetHeight: height } = paper;
    const [left, top] = this.hang(width, height);
    const inside = Math.max(MARGIN, Math.min(STAGE.width - width - MARGIN, left));
    const isLeft = inside + width / 2 < STAGE.width / 2;
    // What she says stands beside her head, and makes room for a paper that lies there.
    if (top < BESIDE_HER_HEAD) paper.classList.add(isLeft ? 'left' : 'right');
    Object.assign(paper.style, { left: `${inside}px`, top: `${top}px` });
    note(paper, { seed: 11, drop: 9 });
  }
}
