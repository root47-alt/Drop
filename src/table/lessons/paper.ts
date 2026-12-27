/** A lesson: a short white paper beside her head, and an arrow to what it talks about. */
import { LESSONS, type LessonId } from '../../content/lessons.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { note, pic } from '../../ui/parts.ts';
import { svg, tape } from '../../ui/scrawl.ts';
import { arrow, type Spot } from './arrow.ts';
import { blackoutPicture, tagLegend, withMarks } from './marks.ts';
import type { Place } from './places.ts';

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

/** Two of the lessons need more than words. */
const PICTURES: { [Id in LessonId]?: (g: Game) => HTMLElement } = {
  take: blackoutPicture,
  truth: tagLegend,
};

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export class LessonPaper {
  private readonly el = h('div.tb-lesson');

  constructor(
    private readonly g: Game,
    host: HTMLElement,
    id: LessonId,
    values: Record<string, string | number>,
    place: Place,
  ) {
    const { side, top, to, bend } = place;
    const text = h('p', null, ...withMarks(keepTogether(g.tr(LESSONS[id], values))));
    const paper = h(`div.paper.${side}`, null, text, PICTURES[id]?.(g));
    this.el.append(paper);
    host.append(this.el);
    const beside = side === 'left' ? STAGE.w / 2 - FROM_HER - paper.offsetWidth : STAGE.w / 2 + FROM_HER;
    const left = place.left ?? beside;
    Object.assign(paper.style, { left: `${left}px`, top: `${top}px` });
    note(paper, { seed: id.length + 5, drop: 10, line: 5.5 });
    paper.append(pic(tape(120, 44, id.length), 120, 44, 'strip'));
    const box = { left, top, right: left + paper.offsetWidth, bottom: top + paper.offsetHeight };
    const from = pointNearest(box, [place.from ?? to[0], to[1]]);
    this.el.prepend(pointer(from, to, bend));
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

/** A number and its unit stay in one line. */
const keepTogether = (text: string): string => text.replace(/(\d) W/g, '$1\u00a0W');

/** The point inside the paper that is closest to what it talks about. */
function pointNearest({ left, top, right, bottom }: Box, [x, y]: Spot): Spot {
  const between = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));
  return [between(x, left + INSIDE * 3, right - INSIDE * 3), between(y, top + INSIDE, bottom - INSIDE)];
}

function pointer(from: Spot, to: Spot, bend: number): HTMLElement {
  const el = h('div.pointer', { html: svg(STAGE.w, STAGE.h, arrow(from, to, bend)) });
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const far = Math.hypot(dx, dy) || 1;
  el.style.setProperty('--dx', `${(dx / far) * NUDGE}px`);
  el.style.setProperty('--dy', `${(dy / far) * NUDGE}px`);
  return el;
}
