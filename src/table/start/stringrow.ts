/** One line on the curtain: a string with its lamps, its name on a paper tag, and the best that was done with it. */
import { START } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { bestWith, type Profile } from '../../rules/profile.ts';
import { stringKind, type StringId } from '../../rules/strings.ts';
import { snug } from '../../ui/loud.ts';
import {
  INK,
  PINK,
  doodle,
  line,
  paper,
  peg,
  solid,
  spot,
  svg,
  swash,
  type Doodle,
} from '../../ui/scrawl.ts';
import { cable, Garland } from '../frame/garland.ts';
import { onPaper } from '../frame/onpaper.ts';
import { stampMark } from '../frame/stamp.ts';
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

export class StringRow {
  readonly el: HTMLElement;
  private readonly lamps: Garland;

  constructor(
    g: Game,
    readonly id: StringId,
    nth: number,
    readonly isOpen: boolean,
    onPick: () => void,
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
    tag.append(isOpen ? bestStamp(g, g.data.profile, id, nth) : padlock());
    this.el = h(`div.sr${isOpen ? '' : '.locked'}`, { style: `--nth:${nth}`, onclick: onPick });
    this.el.append(brushStroke(nth), this.lamps.el, tag, ...pegs());
    requestAnimationFrame(() => snug(name, NAME_HEIGHT, name.clientWidth));
    onPaper(tag, { seed: nth * 7 + 3, fill: isOpen ? '#fff3dc' : '#b7a9cc', drop: 6, line: 4.5 });
  }

  setChosen(on: boolean): void {
    this.el.classList.toggle('chosen', on);
    if (this.isOpen) this.lamps.setLook(on ? 'lit' : 'off');
    if (on) this.lamps.swing();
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
export const emptyLine = (nth: number): HTMLElement =>
  h('div.sr.empty', { style: `--nth:${nth}` }, h('span', { html: cable(CABLE.width, CABLE.sag) }));

/** Won on which tariff, how far without winning, or nothing at all yet. */
function bestStamp(g: Game, profile: Profile, id: StringId, seed: number): HTMLElement {
  const best = bestWith(profile, id);
  const words = !best
    ? g.tr(START.notYet)
    : best.wins
      ? g.tr(START.won, { n: best.tariff })
      : g.tr(START.best, { n: best.night });
  const colour = best?.wins ? RED : best ? VIOLET : '#2a8a5c';
  return stampMark(words, { size: 28, colour, turn: -7 + (seed % 3) * 4, seed });
}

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

function padlock(): HTMLElement {
  const bow = line(
    [
      [13, 32, 7],
      [13, 14, 7],
      [28, 3, 8],
      [43, 14, 7],
      [43, 32, 7],
    ],
    INK,
    3,
    0.4,
  );
  const body = solid(
    [
      [4, 28],
      [52, 27],
      [54, 62],
      [28, 66],
      [3, 62],
    ],
    '#ffc861',
    '',
    5,
    4,
  );
  const hole =
    spot(28, 43, 5.5, INK, 2) +
    line(
      [
        [28, 44, 5],
        [28, 54, 3],
      ],
      INK,
      3,
    );
  return h('i.sr-lock', { html: svg(58, 70, bow + body + hole) });
}
