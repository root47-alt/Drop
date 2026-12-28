/** The pictures of the comic "How it works", one for every panel. What they are made of: props.ts. */
import { HOW_IT_WORKS } from '../../content/howto.ts';
import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Sym } from '../../game/duel.ts';
import { houseRule } from '../../rules/houserules.ts';
import type { LampId } from '../../rules/lamps.ts';
import type { Part, Word } from '../../rules/model.ts';
import { overloadDust } from '../../rules/night.ts';
import { BRIBE } from '../../rules/round.ts';
import { cable } from '../frame/garland.ts';
import type { LampPictures } from '../lampart.ts';
import { inHerFingers } from '../mood.ts';
import { spareFuse } from '../shop/drawings.ts';
import { TariffDial } from '../start/dial.ts';
import * as prop from './props.ts';

const { put, number, FRAME, PINK_ROW } = prop;
const MIDDLE = FRAME.width / 2;

type Pages = typeof HOW_IT_WORKS;
/** Every panel of every page has a name of its own. */
export type PanelId = { [Page in keyof Pages]: keyof Pages[Page]['panels'] }[keyof Pages];
type Picture = (g: Game, lamps: LampPictures) => HTMLElement[];

const SMUG: Pose = { eyes: 'sly', mouth: 'grin', ant: 'up', wings: 'open' };
const BEAMING: Pose = { eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' };
const EMPTY_HANDED: Pose = { eyes: 'wide', mouth: 'open', ant: 'up', wings: 'open' };
const DIZZY: Pose = { eyes: 'half', mouth: 'dizzy', ant: 'droop', wings: 'droop', blush: 1 };
/** Only her face. */
const HER_FACE = { zoom: 1.95, y: 175 };
/** Smaller and higher, because something lies in front of her. Nothing may ever cover her eyes or her mouth. */
const HER_FACE_ABOVE = { zoom: 1.6, y: 40 };
/** Further away, at the table, so that the lamp that dangles from her fingers is in the picture as well. */
const WITH_A_LAMP = { zoom: 1, x: 160, y: 84, table: true };

const COLOURED: readonly [LampId, Part][] = [
  ['red', 'mouth'],
  ['rose', 'eyes'],
  ['mint', 'antennae'],
  ['violet', 'wings'],
];
const ALL_HER_PICTURES: readonly Sym[] = ['cat', 'umbrella', 'cake', 'key', 'teacup', 'bell'];
/** So many times what she can take, in the panel about dust. */
const TWICE = 2;
const FIVE_TIMES = 5;

const A_ROUND: Record<keyof Pages['round']['panels'], Picture> = {
  pair: (g) => [
    prop.lamp('gold', 72, 74, 'lit'),
    prop.lamp('radio', 206, 56, 'lit'),
    prop.lamp('gold', 338, 78, 'lit'),
    put(prop.card(g, 'cat'), 132, 352, -8),
    put(prop.card(g, 'cat'), 270, 330, 9),
    put(number('+5 V', 'volts'), 296, 432, -4),
  ],

  blackout: (g) => [
    prop.lamp('gold', 72, 74, 'off'),
    prop.lamp('radio', 206, 56, 'off'),
    prop.lamp('gold', 338, 78, 'off'),
    put(prop.card(g, 'blackout'), 232, 334, 5),
    put(number('17 V', 'volts gone'), 104, 424, -8),
  ],

  claims: (g) => [
    prop.her(g, { pose: SMUG, ...HER_FACE_ABOVE }),
    put(prop.card(g, 'blackout', 'small'), 116, 372, -4),
    put(prop.card(g, 'cat', 'small'), 292, 372, 4),
    put(prop.tag(g, 'eyes', 'truth'), 62, 310, -8),
    put(prop.tag(g, 'mouth', 'lie'), 346, 310, 8),
  ],

  switch: (g) => [
    prop.her(g, { pose: DIZZY, dizzy: 1, ...HER_FACE }),
    put(prop.lightSwitch(), 324, 376),
    put(prop.arrow(124, prop.YELLOW_PEN), 336, 226, -92),
    put(number('17 V', 'volts'), 122, 340, -3),
    put(number('x 5 A', 'amps'), 130, 426, -3),
  ],
};

const HER_LIES: Record<keyof Pages['lies']['panels'], Picture> = {
  notebook: (g) => [
    put(prop.lineOfHerList('mouth', { lies: 2, truths: 1 }), 190, 62, -2),
    put(prop.lineOfHerList('antennae', { lies: 1, truths: 2 }), 190, 148, 1),
    put(prop.lineOfHerList('eyes', { lies: 1, truths: 0 }, PINK_ROW), 130, 236, -1),
    put(prop.card(g, null, 'small'), 316, 380, 7),
    put(prop.openTag(g, 'eyes', { lies: 1, truths: 0 }), 254, 324, -6),
    put(prop.arrow(120), 128, 336, 42),
  ],

  fresh: () => [
    put(prop.lineOfHerList('wings', { lies: 0, truths: 1 }, undefined, 1), 190, 100, -3),
    put(prop.arrow(150), 204, 246, 88),
    put(prop.lineOfHerList('wings', { lies: 1, truths: 2 }, PINK_ROW), 204, 380, 2),
  ],

  row: (g) => [
    put(prop.tag(g, 'eyes', 'lie'), 74, 330, -7),
    put(number('+1 A', 'amps small'), 82, 430, -4),
    put(prop.tag(g, 'mouth', 'lie'), 196, 222, 4),
    put(number('+2 A', 'amps small'), 200, 326, -4),
    put(prop.tag(g, 'wings', 'lie'), 322, 98, -4),
    put(number('+3 A', 'amps'), 312, 214, -5),
  ],

  jackpot: (g) => [
    prop.her(g, { pose: EMPTY_HANDED, ...HER_FACE_ABOVE }),
    ...prop.fan(g, ALL_HER_PICTURES, MIDDLE, 374),
    put(number('x2 A', 'amps'), MIDDLE, 436, -4),
  ],
};

const THE_BLACKOUT: Record<keyof Pages['blackout']['panels'], Picture> = {
  words: (g) => [
    prop.her(g, { pose: SMUG, ...HER_FACE_ABOVE }),
    put(prop.card(g, 'blackout', 'small'), MIDDLE, 436, -3),
    put(prop.bubble(g, 'mine'), 100, 328, -4),
    put(prop.bubble(g, 'yours'), 308, 328, 4),
  ],

  wordTags: (g) => {
    const [right, wrong] = inAnyOrder(['mine', 'yours']);
    return [
      put(prop.bubble(g, right), 122, 184, -3),
      put(prop.tag(g, 'antennae', 'lie'), 122, 84, -6),
      put(prop.tick(110), 300, 140),
      put(prop.bubble(g, wrong), 284, 404, 3),
      put(prop.tag(g, 'eyes', 'truth'), 284, 304, 5),
      put(prop.cross(100), 104, 366),
    ];
  },

  bribe: (g) => [
    prop.her(g, { pose: BEAMING, ...HER_FACE_ABOVE }),
    put(prop.image('table/jar.webp', 'hw-jar'), 74, 384, -5),
    put(number(`-${BRIBE}`, 'dust'), 146, 334, -5),
    put(prop.arrow(92), 176, 420, -4),
    put(prop.bubble(g, 'yours'), 306, 414, 3),
    put(prop.openTag(g, 'wings', { lies: 1, truths: 2 }), 318, 318, 5),
  ],

  gift: (g, lamps) => [
    prop.her(g, { pose: { ...BEAMING, hands: 'dangle' }, held: inHerHand(g, lamps, 'rose'), ...WITH_A_LAMP }),
    put(prop.tag(g, 'mouth', 'truth'), 254, 400, -6),
    put(prop.tag(g, 'eyes', 'truth'), 344, 384, 7),
  ],
};

const A_NIGHT: Record<keyof Pages['night']['panels'], Picture> = {
  asleep: () => [
    put(prop.image('table/asleep.webp', 'hw-asleep'), 204, 330),
    put(prop.moons(2), 204, 46),
    put(number('60 / 60 W', 'amps small'), 204, 112, -2),
  ],

  awake: (g, lamps) => [
    prop.her(g, { pose: { ...SMUG, hands: 'dangle' }, held: inHerHand(g, lamps, 'gold'), ...WITH_A_LAMP }),
    put(h('span.hw-fuse', { html: spareFuse() }), 332, 392, 12),
    put(prop.cross(120), 332, 392),
  ],

  kiss: (g) => [
    prop.lamp('moon', 100, 50, 'lit', 0.9),
    put(prop.kissMark(), 102, 154, -8),
    put(number('x2', 'amps'), 104, 284, -6),
    prop.lamp('moon', 308, 50, 'off', 0.9),
    put(prop.kissMark(), 310, 154, 6),
    put(prop.card(g, 'blackout', 'small'), 212, 384, -6),
    put(prop.arrow(110), 326, 330, -78),
  ],

  colours: () => [
    ...COLOURED.flatMap(([id, part], nth) => [
      prop.lamp(id, 58 + nth * 97, 34, 'lit', 0.62),
      put(prop.partIcon(part), 58 + nth * 97, 186),
    ]),
    put(prop.lineOfHerList('eyes', { lies: 1, truths: 2 }), 196, 282, -2),
    put(prop.arrow(74), 76, 340, 80),
    put(prop.lineOfHerList('eyes', { lies: 2, truths: 2 }, PINK_ROW), 212, 410, 2),
  ],
};

const THE_WEEK: Record<keyof Pages['week']['panels'], Picture> = {
  watt: () => [
    put(h('i.hw-shop'), MIDDLE, FRAME.height / 2),
    put(h('span', { html: cable(FRAME.width + 60, 34) }), 204, 34),
    ...(['gold', 'moon', 'disco'] as const).flatMap((id, nth) => [
      prop.lamp(id, 74 + nth * 130, 78, 'lit'),
      put(number(String(nth + 1), 'plain'), 74 + nth * 130, 232),
    ]),
    put(prop.arrow(130), 204, 296),
    put(prop.image('table/jar.webp', 'hw-jar'), 92, 384, -5),
  ],

  dust: () => [
    put(prop.moons(2, 'at its end'), 150, 60),
    put(number('+2', 'dust'), 336, 62, -4),
    ...[TWICE, FIVE_TIMES].flatMap((times, nth) => [
      put(number(`x${times}`, 'volts'), 90, 162 + nth * 96, -4),
      put(prop.arrow(84), 196, 166 + nth * 96),
      put(number(`+${overloadDust(times)}`, 'dust'), 310, 162 + nth * 96, -4),
    ]),
    put(prop.image('table/jar.webp', 'hw-jar'), 204, 386, 4),
  ],

  house: (g) => {
    const [mild, nasty] = [houseRule('foldedWings'), houseRule('looseContact')];
    return [
      put(prop.ruleNote(g.tr(mild.name), mild.dust ?? 0, 5), 178, 116, -5),
      put(prop.ruleNote(g.tr(nasty.name), nasty.dust ?? 0, 8), 226, 336, 4),
      put(prop.arrow(120), 66, 396, -28),
    ];
  },

  tariffs: () => {
    const dial = new TariffDial(() => {});
    dial.show({ tariff: 2, open: 2, won: [1] });
    return [put(prop.wonNights(), MIDDLE, 44), put(dial.el, MIDDLE, 276)];
  },
};

export const PICTURES: Record<PanelId, Picture> = {
  ...A_ROUND,
  ...HER_LIES,
  ...THE_BLACKOUT,
  ...A_NIGHT,
  ...THE_WEEK,
};

/** Nobody shall learn that one of the two words is always the right one. */
const inAnyOrder = ([one, other]: readonly [Word, Word]): readonly [Word, Word] =>
  Math.random() < 0.5 ? [one, other] : [other, one];

const inHerHand = (g: Game, lamps: LampPictures, id: LampId) => lamps[id] && inHerFingers(g.gfx, lamps[id]);
