/** One line on the curtain: a string with its lamps, its name on a paper tag, and the best that was done with it. */
import { START } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { LampId } from '../../rules/lamps.ts';
import { bestWith, farthestWith, type Profile } from '../../rules/profile.ts';
import { stringKind, type StringId } from '../../rules/strings.ts';
import { snug } from '../../ui/loud.ts';
import { cap } from '../../ui/parts.ts';
import { INK, PINK, doodle, paper, peg, svg, swash, type Doodle } from '../../ui/scrawl.ts';
import { cable, Garland } from '../frame/garland.ts';
import { onPaper } from '../frame/onpaper.ts';
import { stampMark } from '../frame/stamp.ts';
import type { Mode } from './modes.ts';
import { padlock } from './padlock.ts';
import './stringrow.css';

/** From one line to the next. */
export const ROW_HEIGHT = 122;
const CABLE = { width: 588, sag: 18 };
const LAMP_SIZE = 0.46;
/** Where the lamps hang on the cable. The short cord keeps them close together. */
const LAMPS = { from: 0, to: 0.42 };
const SHORT_CORD = { from: 0.07, to: 0.33 };

/** Two lines of a name fit on its tag. A longer one is written smaller. */
const NAME_HEIGHT = 74;

const VIOLET = '#5b3fae';
const RED = '#d9155a';
/** Nothing was done with it yet. */
const GREEN = '#2a8a5c';

export interface RowActions {
  pick: () => void;
  /** Somebody points at one of its lamps or at the whole string, and wants to know more. Null: nobody does any longer. */
  look: (at: LampId | 'the string' | null) => void;
}

export class StringRow {
  readonly el: HTMLElement;
  private readonly lamps: Garland;
  /** The stamp, or a padlock. */
  private mark: HTMLElement;
  /** With keys one goes from lamp to lamp. -1: the whole string. */
  private looksAt = -1;

  constructor(
    private readonly g: Game,
    readonly id: StringId,
    private readonly nth: number,
    readonly isOpen: boolean,
    private readonly actions: RowActions,
  ) {
    this.lamps = new Garland(id, {
      ...CABLE,
      look: isOpen ? 'off' : 'shape',
      size: LAMP_SIZE,
      ...(id === 'shortCord' ? SHORT_CORD : LAMPS),
    });
    const extra = extraOf(id);
    if (extra) this.lamps.el.append(extra);
    const name = h('b', null, g.tr(stringKind(id).name));
    const tag = h('div.sr-tag', null, name);
    this.mark = isOpen ? bestStamp(g, g.data.profile, id, nth) : padlock();
    tag.append(this.mark);
    this.lamps.onLook((lamp) => actions.look(stringKind(id).lamps[lamp] ?? 'the string'));
    this.el = h(`div.sr${isOpen ? '' : '.locked'}`, {
      style: `--nth:${nth}`,
      onclick: actions.pick,
      onpointerenter: () => actions.look('the string'),
      onpointerleave: () => actions.look(null),
    });
    this.el.append(
      brushStroke(nth),
      this.lamps.el,
      tag,
      ...pegs(),
      h('span.sr-key', null, cap('note'), g.tr(START.itsLamps)),
    );
    requestAnimationFrame(() => snug(name, NAME_HEIGHT, name.clientWidth));
    onPaper(tag, { seed: nth * 7 + 3, fill: isOpen ? '#fff3dc' : '#b7a9cc', drop: 6, line: 4.5 });
  }

  /** What was done with it before: in the week a win counts, and with just cards how far you came. */
  showBest(mode: Mode): void {
    const { g, id, nth, isOpen } = this;
    if (!isOpen) return;
    const stampFor = mode === 'week' ? bestStamp : farthestStamp;
    const stamp = stampFor(g, g.data.profile, id, nth);
    this.mark.replaceWith(stamp);
    this.mark = stamp;
  }

  setChosen(on: boolean): void {
    this.el.classList.toggle('chosen', on);
    this.looksAt = -1;
    if (this.isOpen) this.lamps.setLook(on ? 'lit' : 'off');
    if (on) this.lamps.swing();
  }

  /** One lamp after the other, and after the last one the whole string again. */
  lookAtTheNextLamp(): void {
    const { lamps, isOpen, actions } = this;
    this.looksAt = this.looksAt + 1 < lamps.size ? this.looksAt + 1 : -1;
    const isOne = this.looksAt >= 0;
    if (isOpen) lamps.setLook(isOne ? 'off' : 'lit');
    if (isOpen && isOne) lamps.lightUp(this.looksAt);
    actions.look(stringKind(this.id).lamps[this.looksAt] ?? null);
  }

  /** It is not yours yet. */
  rattle(): void {
    this.lamps.swing();
    this.el.querySelector('.sr-lock')?.animate(
      [0, -14, 12, -9, 6, 0].map((turn) => ({ rotate: `${turn}deg` })),
      { duration: 420 },
    );
  }
}

/** A line for a string that nobody has heard of yet. There is room for it. */
export function emptyLine(nth: number, look: (isLooking: boolean) => void): HTMLElement {
  const tag = h('div.sr-tag', null, h('b', null, '?'));
  onPaper(tag, { seed: nth * 7 + 3, fill: '#b7a9cc', drop: 6, line: 4.5 });
  return h(
    'div.sr.empty',
    { style: `--nth:${nth}`, onpointerenter: () => look(true), onpointerleave: () => look(false) },
    h('span', { html: cable(CABLE.width, CABLE.sag) }),
    tag,
    pegs()[0],
  );
}

/** Won on which tariff, how far without winning, or nothing at all yet. */
function bestStamp(g: Game, profile: Profile, id: StringId, seed: number): HTMLElement {
  const best = bestWith(profile, id);
  const words = !best
    ? g.tr(START.notYet)
    : best.wins
      ? g.tr(START.won, { n: best.tariff })
      : g.tr(START.best, { n: best.night });
  const colour = best?.wins ? RED : best ? VIOLET : GREEN;
  return stampMark(words, { size: 28, colour, turn: turnOf(seed), seed });
}

/** The last night that somebody has reached with this string, on whatever tariff. */
function farthestStamp(g: Game, profile: Profile, id: StringId, seed: number): HTMLElement {
  const night = farthestWith(profile, id);
  const words = night ? g.tr(START.best, { n: night }) : g.tr(START.notYet);
  return stampMark(words, { size: 28, colour: night ? VIOLET : GREEN, turn: turnOf(seed), seed });
}

const turnOf = (seed: number): number => -7 + (seed % 3) * 4;

/** What a string brings besides its lamps hangs next to them. */
export function extraOf(id: StringId): HTMLElement | null {
  if (id === 'savings') return h('img.sr-extra', { src: 'art/frame/jar.webp', alt: '', draggable: false });
  if (id === 'album') return h('i.sr-extra', { html: stickers() });
  return null;
}

/** Three stickers on a scrap of paper. */
function stickers(): string {
  const sheet = paper(104, 88, { seed: 5, fill: '#fff3dc', drop: 5, line: 4 });
  const sticker = (kind: Doodle, x: number, y: number, colour: string): string =>
    `<g transform="translate(${x} ${y}) scale(.34)">${doodle(kind, INK, 22, 2)}${doodle(kind, colour, 10, 2)}</g>`;
  return svg(
    104,
    88,
    sheet +
      sticker('star', 14, 14, '#f0a92e') +
      sticker('heart', 52, 12, '#d9155a') +
      sticker('moon', 34, 42, '#7a55c7'),
  );
}

/** A brush stroke behind the tag, as behind the chosen word of the title. The lamps keep the dark to shine in. */
const brushStroke = (seed: number): HTMLElement =>
  h('span.sr-stroke', {
    html: svg(398, 134, swash(398, 134, { seed: seed + 4, fill: PINK, edge: INK, dry: 9 })),
  });

/** At the edges of the tag: the name begins right beside the first one. */
const pegs = (): HTMLElement[] =>
  [262, 548].map((x, nth) => h('i.sr-peg', { style: `left:${x}px`, html: svg(60, 110, peg(nth + 2)) }));
