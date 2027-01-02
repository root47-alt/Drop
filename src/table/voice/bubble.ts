/**
 * What she says, painted beside her head, and what she writes, on a small torn paper.
 * It stands there for as long as it takes to read it. The game goes on meanwhile.
 */
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { MARGIN, RUN_OUT, brushed, torn, type Row, type Side } from './bubbleart.ts';
import { lettered, pauseAfter } from './letters.ts';
import type { Room, Tongue } from './room.ts';

export interface Line {
  text: string;
  tongue: Tongue;
  room: Room;
  /** 0 to 4, like Mood.level: her letters sway, and from 3 on you see them twice. */
  dizzy: number;
  /** It belongs to the picture: it does not leave when it has been read. */
  stays?: boolean;
}

/** The middle of the table. The two places beside her head mirror each other. */
const MIDDLE = 960;
/** From the middle to the first letter, and from the top of the stage to the lower end of the text. */
const PLACES: Record<Room['place'], Record<Tongue, { out: number; bottom: number }>> = {
  'beside her lips': { say: { out: 200, bottom: 520 }, write: { out: 176, bottom: 560 } },
  'above the tags': { say: { out: 200, bottom: 418 }, write: { out: 176, bottom: 450 } },
  'above the papers': { say: { out: 300, bottom: 252 }, write: { out: 262, bottom: 270 } },
};
/** The night note on the left and the pockets on the right: her brush runs dry before them. On the page after a run there are no pockets. */
const EDGES = { left: 404, right: 1560 };
const EDGE_OF_THE_PAGE = 1880;
/** A line with more rows than this would grow up into the lamps. */
const MOST_ROWS = 4;
/** The tail ends at the corner of her lips: so far from the place where the dotted lines of her mouth begin. */
const LIPS = { beside: 74, above: 24 };
/** Everywhere else her eye is in the way. There the tail is a short flick down into her hair: so far from the corner of the text. */
const HAIR = { beside: 16, below: 44 };
/** Seconds from word to word, and how long a line stays once all of it stands there. */
const PACE: Record<Tongue, number> = { say: 0.085, write: 0.13 };
const TO_READ = { atLeast: 1.5, perLetter: 0.05 };
const THE_JOKE = 0.6;

interface TimedWord {
  el: HTMLElement;
  at: number;
}

export class Bubble {
  private el: HTMLElement | null = null;
  private words: TimedWord[] = [];
  private isSpoken = false;
  private age = 0;
  /** When the last word is there, and when everybody has read it. */
  private complete = 0;
  private read = 0;
  private finished: () => void = () => {};

  constructor(
    private readonly g: Game,
    private readonly host: HTMLElement,
    /** Where her mouth is just now. */
    private readonly mouth: () => [number, number],
  ) {
    g.ticks.add((dt) => this.tick(dt));
  }

  get isUp(): boolean {
    return !!this.el;
  }

  /** `finished` is called when the line is gone, whatever the reason. `host`: another page than the table. */
  show(line: Line, finished: () => void, host = this.host): void {
    this.fold();
    this.finished = finished;
    const el = h(`div.tb-${line.tongue}.${line.room.side}`, { 'data-dizzy': line.dizzy });
    const text = h('p', null, lettered(line.text));
    el.append(text);
    host.append(el);
    this.el = el;
    this.isSpoken = line.tongue === 'say';
    this.place(el, text, line);
    this.setTheClock(text, line);
  }

  /** Puts the text beside her head and paints what is behind it. All sizes are known only now. */
  private place(el: HTMLElement, text: HTMLElement, { tongue, room }: Line): void {
    const { side, place } = room;
    // Where there is no room for it, her letters are smaller. A REFRIGERADOR needs even smaller ones.
    el.classList.toggle('long', place === 'above the tags' || !hasRoom(rowsOf(text), room));
    el.classList.toggle('longest', !hasRoom(rowsOf(text), room));
    // As wide as its longest row, or a very long word would run over her face. The sizes are rounded, so a little more.
    const width = `${widest(rowsOf(text)) + 3}px`;
    Object.assign(text.style, { width, maxWidth: width });
    const rows = rowsOf(text);
    const { out, bottom } = PLACES[place][tongue];
    const left = side === 'right' ? MIDDLE + out : MIDDLE - out - el.offsetWidth;
    const top = bottom - el.offsetHeight;
    Object.assign(el.style, { left: `${left}px`, top: `${top}px` });
    if (tongue === 'write') el.style.backgroundImage = torn(el.offsetWidth, el.offsetHeight, rows.length + 2);
    else {
      const isBesideHerLips = place === 'beside her lips';
      const tip = isBesideHerLips ? this.cornerOfHerLips(side, [left, top]) : besideHerEye(text, side);
      el.prepend(paintBehind(text, rows, side, tip, edgeOf(room) - left));
    }
  }

  /** Seen from the top left corner of the text, like everything that the brush paints. */
  private cornerOfHerLips(side: Side, [left, top]: [number, number]): [number, number] {
    const [x, y] = this.mouth();
    const beside = side === 'right' ? LIPS.beside : -LIPS.beside;
    return [x + beside - left, y - LIPS.above - top];
  }

  private setTheClock(text: HTMLElement, { tongue, dizzy, stays }: Line): void {
    let at = 0.06;
    const pace = PACE[tongue] * (dizzy > 2 ? 1.5 : 1);
    this.words = [...text.querySelectorAll<HTMLElement>('.w')].map((el) => {
      const word = { el, at };
      at += pace + pauseAfter(el.textContent!);
      return word;
    });
    this.age = 0;
    this.complete = this.words.at(-1)!.at + 0.1;
    const { atLeast, perLetter } = TO_READ;
    const toRead = Math.max(atLeast, 0.7 + perLetter * text.textContent!.length);
    this.read = stays ? Infinity : this.complete + toRead;
  }

  private tick(dt: number): void {
    if (!this.el) return;
    const { g } = this;
    this.age += dt * g.ui.speed;
    if (g.dir.hurried || g.ui.fast) this.age = Math.max(this.age, this.complete);
    while (this.words[0]?.at <= this.age) this.bringIn(this.words.shift()!);
    if (this.isSpoken && this.age < this.complete) g.world.lumi.talk = 1;
    if (this.age > this.read) this.fold();
  }

  private bringIn({ el }: TimedWord): void {
    el.classList.add('in');
    if (this.isSpoken)
      this.g.snd.sfx('ui_type', { vol: el.classList.contains('loud') ? 0.7 : 0.4, rate: 1.25, vary: 0.12 });
    else this.g.snd.sfx('pencil', { vol: 0.25, vary: 0.15 });
  }

  /** The few times when the game does wait for her. A click hurries. */
  untilRead(): Promise<void> {
    return this.g.dir.until(() => !this.el || this.g.dir.hurried);
  }

  /** Every word is there, and it has been long enough to get the joke. */
  untilSaid(): Promise<void> {
    return this.g.dir.until(() => !this.el || this.g.dir.hurried || this.age > this.complete + THE_JOKE);
  }

  /** The paint dries up at once. */
  fold(): void {
    const { el, g } = this;
    if (!el) return;
    this.el = null;
    this.words = [];
    this.finished();
    void g.dir
      .tween(150, (k) => {
        el.style.opacity = `${1 - k}`;
        el.style.scale = `${1 - 0.06 * k}`;
      })
      .then(() => el.remove());
  }
}

const besideHerEye = ({ offsetWidth, offsetHeight }: HTMLElement, side: Side): [number, number] => [
  side === 'right' ? -HAIR.beside : offsetWidth + HAIR.beside,
  offsetHeight + HAIR.below,
];

/** The strokes of the brush, with a tail that ends at `tip`. Nothing runs further than `end`. */
function paintBehind(
  text: HTMLElement,
  rows: Row[],
  side: Side,
  tip: [number, number],
  end: number,
): HTMLElement {
  const { offsetWidth: w, offsetHeight } = text;
  const paint = h('i.paint', { style: { inset: `${-MARGIN}px` } });
  paint.style.backgroundImage = brushed({ w, h: offsetHeight, rows, side, mouth: tip, end, seed: w % 23 });
  return paint;
}

const widest = (rows: readonly Row[]): number => Math.max(...rows.map((row) => row.w));

const edgeOf = ({ side, place }: Room): number =>
  place === 'above the papers' ? EDGE_OF_THE_PAGE : EDGES[side];

/** It stays below the lamps, and no word is so long that it reaches the papers at the edge. */
function hasRoom(rows: readonly Row[], room: Room): boolean {
  const wide = Math.abs(edgeOf(room) - MIDDLE) - PLACES[room.place].say.out - RUN_OUT.atLeast;
  return rows.length <= MOST_ROWS && widest(rows) <= wide;
}

/** Where the browser has broken the lines. */
export function rowsOf(text: HTMLElement): Row[] {
  const rows: Row[] = [];
  for (const word of text.querySelectorAll<HTMLElement>('.w')) {
    const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: height } = word;
    const row = rows.at(-1);
    if (row && y < row.y + row.h * 0.6) row.w = x + w - row.x;
    else rows.push({ x, y, w, h: height });
  }
  return rows;
}
