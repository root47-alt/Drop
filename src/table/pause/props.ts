/** What the pictures of the comic are put together from: the same cards, tags, lamps and papers that lie on the table. */
import { iconUrl, STAMP } from '../../art/icons.ts';
import { TABLE } from '../../content/table.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Sym } from '../../game/duel.ts';
import type { LampId } from '../../rules/lamps.ts';
import type { Part, Slips, Word } from '../../rules/model.ts';
import { NIGHTS, ROUNDS } from '../../rules/night.ts';
import { photo, type PhotoOpt } from '../../scenes/photo.ts';
import { doodlePic, note } from '../../ui/parts.ts';
import { INK, kissed, ring, spot, svg, tape } from '../../ui/scrawl.ts';
import { hangingLamp, type LampLook } from '../frame/hanglamp.ts';
import { markPicture } from '../slipmarks.ts';
import { TagPictures, type Verdict } from '../tags.ts';
import { bubbleShape } from '../wordbubbles.ts';

export const FRAME = { width: 408, height: 478 };
export const PINK_PEN = '#ff3d8b';
export const YELLOW_PEN = '#ffd23d';
const RED_PEN = '#d9155a';
const CREAM = '#fff3dc';
/** A line of the notebook that one has to look at. */
export const PINK_ROW = '#ffd3e2';

/** The middle of a thing lies here, and it is turned by so many degrees. */
export function put(thing: HTMLElement, x: number, y: number, turned = 0): HTMLElement {
  Object.assign(thing.style, { left: `${x}px`, top: `${y}px`, rotate: `${turned}deg` });
  return thing;
}

export const painting = (file: string): string => new URL(`art/${file}`, document.baseURI).href;

export const image = (file: string, look: string): HTMLElement =>
  h(`img.${look}`, { src: painting(file), alt: '' });

// ------------------------------------------------------------------ on the table

export function lamp(id: LampId, x: number, y: number, look: LampLook, size = 0.8): HTMLElement {
  return put(hangingLamp(id, { look, size, cable: 260 }), x, y);
}

/** Without a picture one sees its back. */
export const card = (g: Game, picture: Sym | null, size = 'large'): HTMLElement =>
  h(`span.hw-card.${size}`, picture ? { style: { backgroundImage: g.world.art.urls[picture] } } : null);

/** So many cards in a hand, from left to right. The middle of the hand is a point far below them. */
export function fan(g: Game, pictures: readonly Sym[], x: number, y: number): HTMLElement[] {
  const middle = (pictures.length - 1) / 2;
  return pictures.map((picture, nth) => {
    const turned = (nth - middle) * FAN.degrees;
    const angle = (turned * Math.PI) / 180;
    const at = { x: x + FAN.radius * Math.sin(angle), y: y + FAN.radius * (1 - Math.cos(angle)) };
    return put(card(g, picture, 'small'), at.x, at.y, turned);
  });
}
const FAN = { degrees: 9, radius: 330 };

function withClass(picture: HTMLCanvasElement, look: string): HTMLElement {
  picture.className = look;
  return picture;
}

/** A tag that has been judged: it was a lie, or the truth. */
export const tag = (g: Game, part: Part, verdict: Verdict): HTMLElement =>
  withClass(new TagPictures(g.gfx).judgedPicture(part, verdict), 'hw-tag');

/** A tag on a card that nobody has taken yet. */
export const openTag = (g: Game, part: Part, left: Slips): HTMLElement =>
  withClass(new TagPictures(g.gfx).openPicture(part, left), 'hw-tag');

export const partIcon = (part: Part): HTMLElement =>
  h('i.hw-part', { style: { backgroundImage: iconUrl(part, 132, STAMP[part]) } });

/** One line of the notebook, on a paper of its own. `gone`: so many lies have just been used up. */
export function lineOfHerList(part: Part, { lies, truths }: Slips, paper = CREAM, gone = 0): HTMLElement {
  const marks = [
    ...Array.from({ length: gone }, () => spent(markPicture('lie', 54))),
    ...Array.from({ length: lies }, () => markPicture('lie', 54)),
    ...Array.from({ length: truths }, () => markPicture('truth', 50)),
  ];
  const icon = h('i', { style: { backgroundImage: iconUrl(part, 132) } });
  const line = h('span.hw-line', null, icon, ...marks);
  requestAnimationFrame(() => note(line, { seed: 3 + lies, drop: 7, fill: paper }));
  return line;
}

function spent(mark: HTMLElement): HTMLElement {
  mark.classList.add('gone');
  return mark;
}

/** "Mine!" or "Yours!", as you say it. */
export const bubble = (g: Game, word: Word): HTMLElement =>
  h(`span.hw-bubble.${word}`, { html: bubbleShape(CREAM) }, h('b', null, g.tr(TABLE[word])));

export const kissMark = (): HTMLElement => h('span.hw-kiss', { html: svg(200, 130, kissed(INK)) });

export const lightSwitch = (): HTMLElement => h('span.hw-switch', null, h('i'));

// ------------------------------------------------------------------ drawn with a pen

/** `look`: the class names that give it a colour. */
export const number = (text: string, look: string): HTMLElement => h('b', { class: look }, text);

export const arrow = (size: number, colour = PINK_PEN): HTMLElement =>
  doodlePic('arrow', size, colour, size / 9, 2);

export const cross = (size: number): HTMLElement => doodlePic('cross', size, RED_PEN, size / 8, 3);

export const tick = (size: number): HTMLElement => doodlePic('tick', size, '#5fd98a', size / 7, 3);

/** One moon for every round: so many are gone. A ring is round the one that is played now, if the night is not over. */
export function moons(gone: number, night: 'still on' | 'at its end' = 'still on'): HTMLElement {
  const one = (nth: number): string => {
    const x = 30 + nth * 56;
    const moon = nth < gone ? ring(x, 30, 17, 4, '#8d78c8', nth) : spot(x, 30, 19, '#ffe08a', nth);
    const isNow = night === 'still on' && nth === gone;
    return moon + (isNow ? ring(x, 30, 25, 5, PINK_PEN, nth) : '');
  };
  const all = Array.from({ length: ROUNDS }, (_, nth) => one(nth)).join('');
  return h('span', { html: svg(60 + (ROUNDS - 1) * 56, 60, all) });
}

/** Seven full moons in a row: she has fallen asleep in every one of these nights. */
export function wonNights(): HTMLElement {
  const nights = Array.from({ length: NIGHTS }, (_, nth) => nth);
  const one = (nth: number): string => spot(30 + nth * 54, 30, 20, '#ffe08a', nth);
  return h('span', { html: svg(60 + (NIGHTS - 1) * 54, 60, nights.map(one).join('')) });
}

/** What a lamp in the color of a part gives to that part. */
export const oneLieMore = (): HTMLElement => h('span.hw-more', null, '+', markPicture('lie', 54, true));

/** A note of hers with a house rule: its name, and what Watt adds to it. */
export function ruleNote(name: string, dust: number, seed: number): HTMLElement {
  const pay = dust > 0 && h('span.pay', null, `+${dust}`, image('table/jar.webp', 'hw-jar'));
  const strip = h('i.tape', { html: svg(96, 28, tape(96, 28, seed)) });
  const paper = h('span.hw-note', null, strip, h('b', null, name), pay);
  requestAnimationFrame(() => note(paper, { seed, drop: 9 }));
  return paper;
}

// ------------------------------------------------------------------ her

/** She fills the upper part of the picture. */
export function her(g: Game, look: PhotoOpt): HTMLElement {
  const { width, height } = FRAME;
  return withClass(photo(g, { ...look, lit: 0.95, back: 'night' }, width * 2, height * 2), 'hw-her');
}
