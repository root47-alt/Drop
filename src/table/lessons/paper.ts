/** A lesson: a short white paper beside her head, and an arrow to what it talks about. */
import { LESSONS, type LessonId } from '../../content/lessons.ts';
import { h } from '../../engine/dom.ts';
import type { Pt } from '../../engine/stage.ts';
import type { Game } from '../../game.ts';
import { note, pic } from '../../ui/parts.ts';
import { svg, tape } from '../../ui/scrawl.ts';
import { keepUnits } from '../numbers.ts';
import { arrow, type Spot } from './arrow.ts';
import { tagLegend, withMarks } from './marks.ts';
import { stepAside, type Box, type Place, type Pointer } from './places.ts';

const STAGE = { w: 1920, h: 1080 };
/** The paper stays clear of her face: so far from the middle of the stage is the edge that is nearer to her. */
const FROM_HER = 168;
/** The arrow begins a little inside the paper, so that both are one drawing. */
const INSIDE = 24;
/** How far it nudges the thing it points at. */
const NUDGE = 12;
/** Milliseconds. */
const LANDS_IN = 240;
const LEAVES_IN = 150;
/** Seconds to find the paper and to read it. */
const TO_FIND_IT = 1.4;
const PER_LETTER = 0.045;
/** Nobody reads faster than this part of that time. */
const AT_A_GLANCE = 0.35;

/** This lesson needs more than words. */
const PICTURES: { [Id in LessonId]?: (g: Game) => HTMLElement } = {
  truth: tagLegend,
};

export class LessonPaper {
  private readonly el = h('div.tb-lesson');
  private readonly paper: HTMLElement;
  private readonly box: Box;
  private arrow: HTMLElement | null = null;
  /** From these moments on, in seconds of the show, one can have read it, and everybody has. */
  private readonly seenAt: number;
  readonly readAt: number;

  constructor(
    private readonly g: Game,
    host: HTMLElement,
    id: LessonId,
    values: Record<string, string | number>,
    place: Place,
  ) {
    const { side, top, wide, tags } = place;
    const text = h('p', null, ...withMarks(keepUnits(g.tr(LESSONS[id], values))));
    const paper = h(`div.paper.${side}${wide ? '.wide' : ''}`, null, text, PICTURES[id]?.(g));
    this.paper = paper;
    const toRead = TO_FIND_IT + PER_LETTER * paper.textContent!.length;
    this.readAt = g.dir.now + toRead;
    this.seenAt = g.dir.now + toRead * AT_A_GLANCE;
    this.el.append(paper);
    host.append(this.el);
    const beside = side === 'left' ? STAGE.w / 2 - FROM_HER - paper.offsetWidth : STAGE.w / 2 + FROM_HER;
    const box = boxAt(place.left ?? beside, top, paper);
    const aside = place.left === undefined ? stepAside(box, side, tags) : 0;
    box.left += aside;
    box.right += aside;
    this.box = box;
    Object.assign(paper.style, { left: `${box.left}px`, top: `${top}px` });
    note(paper, { seed: id.length + 5, drop: 10, line: 5.5 });
    paper.append(pic(tape(120, 44, id.length), 120, 44, 'strip'));
    if (place.arrow) this.el.prepend((this.arrow = pointer(box, place.arrow)));
    void this.land();
  }

  private land(): Promise<void> {
    const { el, g } = this;
    g.snd.sfx('page', { vol: 0.8 });
    return g.dir.tween(LANDS_IN, (k) => {
      el.style.opacity = `${Math.min(1, k * 2)}`;
      el.style.transform = `translateY(${(1 - k) ** 2 * -60}px) rotate(${(1 - k) * -4}deg)`;
    });
  }

  get isSeen(): boolean {
    return this.g.dir.now >= this.seenAt;
  }

  get isRead(): boolean {
    return this.g.dir.now >= this.readAt;
  }

  /** What it points at is about to change. The words stay for whoever is still reading. */
  letGo(): void {
    this.arrow?.remove();
    this.arrow = null;
  }

  covers({ x, y }: Pt): boolean {
    const { left, top, right, bottom } = this.box;
    return x > left && x < right && y > top && y < bottom;
  }

  /** Somebody has clicked beside everything: this wants to be read, or it wants a card. */
  nudge(): void {
    const { g, paper } = this;
    g.snd.sfx('page', { vol: 0.5, rate: 1.25 });
    paper.animate(
      [
        { scale: 1.06, translate: '0 -8px' },
        { scale: 1, translate: '0 0' },
      ],
      {
        duration: 260,
        easing: 'ease-out',
      },
    );
    this.arrow?.animate([{ opacity: 0.2 }, { opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], 420);
  }

  leave(): void {
    const { el, g } = this;
    void g.dir
      .tween(LEAVES_IN, (k) => {
        el.style.opacity = `${1 - k}`;
        el.style.transform = `translateY(${k * 40}px)`;
      })
      .then(() => el.remove());
  }
}

const boxAt = (left: number, top: number, { offsetWidth, offsetHeight }: HTMLElement): Box => ({
  left,
  top,
  right: left + offsetWidth,
  bottom: top + offsetHeight,
});

/** The point inside the paper that is closest to what it talks about. */
function pointNearest({ left, top, right, bottom }: Box, [x, y]: Spot): Spot {
  const between = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));
  return [between(x, left + INSIDE * 3, right - INSIDE * 3), between(y, top + INSIDE, bottom - INSIDE)];
}

function pointer(box: Box, { from: start, to, bend }: Pointer): HTMLElement {
  const from = pointNearest(box, [start ?? to[0], to[1]]);
  const el = h('div.pointer', { html: svg(STAGE.w, STAGE.h, arrow(from, to, bend)) });
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const far = Math.hypot(dx, dy) || 1;
  el.style.setProperty('--dx', `${(dx / far) * NUDGE}px`);
  el.style.setProperty('--dy', `${(dy / far) * NUDGE}px`);
  return el;
}
