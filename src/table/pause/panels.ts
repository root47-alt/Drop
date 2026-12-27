/** The eight pictures of the comic, put together from the same cards, tags and lamps that lie on the table. */
import { iconUrl, STAMP } from '../../art/icons.ts';
import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Sym } from '../../game/duel.ts';
import type { LampId } from '../../rules/lamps.ts';
import type { Part } from '../../rules/model.ts';
import { photo, type PhotoOpt } from '../../scenes/photo.ts';
import { doodlePic } from '../../ui/parts.ts';
import { INK, kissed, ring, spot, svg } from '../../ui/scrawl.ts';
import { cable } from '../frame/garland.ts';
import { hangingLamp, type LampLook } from '../frame/hanglamp.ts';
import type { LampPictures } from '../lampart.ts';
import { inHerFingers } from '../mood.ts';
import { spareFuse } from '../shop/drawings.ts';
import { TagPictures, type Verdict } from '../tags.ts';

export const FRAME = { width: 408, height: 478 };
const RED = '#d9155a';

export type PanelId = 'pair' | 'blackout' | 'claims' | 'switch' | 'asleep' | 'awake' | 'watt' | 'colours';

export const PICTURES: Record<PanelId, (g: Game, lamps: LampPictures) => HTMLElement[]> = {
  pair: (g) => [
    lamp('gold', 72, 74, 'lit'),
    lamp('radio', 206, 56, 'lit'),
    lamp('gold', 338, 78, 'lit'),
    put(card(g, 'cat'), 132, 352, -8),
    put(card(g, 'cat'), 270, 330, 9),
    put(number('+5 V', 'volts'), 296, 432, -4),
  ],

  blackout: (g) => [
    lamp('gold', 72, 74, 'off'),
    lamp('radio', 206, 56, 'off'),
    lamp('gold', 338, 78, 'off'),
    put(card(g, 'blackout'), 232, 334, 5),
    put(number('17 V', 'volts gone'), 104, 424, -8),
  ],

  claims: (g) => [
    her(g, { pose: { eyes: 'sly', mouth: 'grin', ant: 'up', wings: 'open' }, zoom: 1.95, y: 175 }),
    put(card(g, 'blackout', 'small'), 108, 384, -4),
    put(card(g, 'cat', 'small'), 300, 384, 4),
    put(tag(g, 'eyes', 'truth'), 66, 300, -8),
    put(tag(g, 'mouth', 'lie'), 344, 300, 8),
  ],

  switch: (g) => [
    her(g, { pose: DIZZY, dizzy: 1, zoom: 1.95, y: 175 }),
    put(h('span.hw-switch', null, h('i')), 324, 376),
    put(doodlePic('arrow', 124, '#ffd23d', 17, 2), 336, 226, -92),
    put(number('17 V', 'volts'), 122, 340, -3),
    put(number('x 5 A', 'amps'), 130, 426, -3),
  ],

  asleep: () => [
    put(h('img.hw-asleep', { src: art('table/asleep.webp'), alt: '' }), 204, 330),
    put(h('span', { html: moons(2) }), 204, 46),
    put(number('60 / 60 W', 'amps small'), 204, 112, -2),
  ],

  awake: (g, lamps) => [
    her(g, {
      pose: TAKES_IT,
      held: lamps.gold && inHerFingers(g.gfx, lamps.gold),
      zoom: 1.2,
      x: 110,
      y: 160,
    }),
    put(h('span.hw-fuse', { html: spareFuse() }), 332, 392, 12),
    put(doodlePic('cross', 120, RED, 15, 3), 332, 392),
  ],

  watt: () => [
    put(h('i.hw-shop'), FRAME.width / 2, FRAME.height / 2),
    put(h('span', { html: cable(FRAME.width + 60, 34) }), 204, 34),
    ...(['gold', 'moon', 'disco'] as const).flatMap((id, nth) => [
      lamp(id, 74 + nth * 130, 78, 'lit'),
      put(number(String(nth + 1), 'plain'), 74 + nth * 130, 232),
    ]),
    put(doodlePic('arrow', 130, '#ff3d8b', 11, 2), 204, 296),
    put(h('img.hw-jar', { src: art('table/jar.webp'), alt: '' }), 92, 384, -5),
  ],

  colours: () => [
    ...COLOURED.flatMap(([id, part], nth) => [
      lamp(id, 58 + nth * 97, 34, 'lit', 0, 0.62),
      put(partIcon(part), 58 + nth * 97, 186),
    ]),
    lamp('gold', 204, 268, 'lit'),
    put(h('span.hw-kiss', { html: svg(200, 130, kissed(INK)) }), 208, 366, -8),
    put(number('x2', 'amps'), 326, 382, -6),
  ],
};

const DIZZY: Pose = { eyes: 'half', mouth: 'dizzy', ant: 'droop', wings: 'droop', blush: 1 };
const TAKES_IT: Pose = { eyes: 'sly', mouth: 'grin', ant: 'up', wings: 'open', hands: 'hold' };

const COLOURED: readonly [LampId, Part][] = [
  ['red', 'mouth'],
  ['rose', 'eyes'],
  ['mint', 'antennae'],
  ['violet', 'wings'],
];

const art = (file: string): string => new URL(`art/${file}`, document.baseURI).href;

/** The middle of a thing lies here, and it is turned by so many degrees. */
function put(thing: HTMLElement, x: number, y: number, turned = 0): HTMLElement {
  Object.assign(thing.style, { left: `${x}px`, top: `${y}px`, rotate: `${turned}deg` });
  return thing;
}

function lamp(id: LampId, x: number, y: number, look: LampLook, turned = 0, size = 0.8): HTMLElement {
  return put(hangingLamp(id, { look, size, cable: 260 }), x, y, turned);
}

const card = (g: Game, picture: Sym, size = 'large'): HTMLElement =>
  h(`span.hw-card.${size}`, { style: { backgroundImage: g.world.art.urls[picture] } });

/** `look`: the class names that give it a colour. */
const number = (text: string, look: string): HTMLElement => h('b', { class: look }, text);

function tag(g: Game, part: Part, verdict: Verdict): HTMLElement {
  const picture = new TagPictures(g.gfx).judgedPicture(part, { lies: 1, truths: 1 }, verdict);
  picture.className = 'hw-tag';
  return picture;
}

const partIcon = (part: Part): HTMLElement =>
  h('i.hw-part', { style: { backgroundImage: iconUrl(part, 132, STAMP[part]) } });

/** She fills the upper part of the picture. */
function her(g: Game, look: PhotoOpt): HTMLElement {
  const { width, height } = FRAME;
  const picture = photo(g, { ...look, lit: 0.95, back: 'night' }, width * 2, height * 2);
  picture.className = 'hw-her';
  return picture;
}

/** One moon for every round: the first ones are gone, the next one is now. */
function moons(gone: number): string {
  const ALL = 4;
  const one = (nth: number): string => {
    const x = 30 + nth * 56;
    const moon = nth < gone ? ring(x, 30, 17, 4, '#8d78c8', nth) : spot(x, 30, 19, '#ffe08a', nth);
    return moon + (nth === gone ? ring(x, 30, 25, 5, '#ff3d8b', nth) : '');
  };
  return svg(60 + (ALL - 1) * 56, 60, Array.from({ length: ALL }, (_, nth) => one(nth)).join(''));
}
