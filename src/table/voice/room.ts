/** Where a line finds room: beside her head, but never in front of something that you want to read right now. */
import type { Pose } from '../../content/types.ts';
import type { Part, Word } from '../../rules/model.ts';
import type { Side } from './bubbleart.ts';

/** say = her painted mouth. write = her own hand. */
export type Tongue = 'say' | 'write';

/** What is pointing at something while she speaks. */
export interface Pointing {
  cards: readonly { part: Part; card: number }[];
  /** How many cards she holds. */
  fan: number;
  /** The words that have a tag, as soon as you may say one. */
  words: readonly Word[];
  /** What her hands do meanwhile, if they do not hold cards. */
  hands?: Pose['hands'];
  /** Where the white paper of a lamp or a trick hangs. Behind it nobody would see her words. */
  paper?: Side;
}

export interface Room {
  side: Side;
  /** Below some places hangs something that you want to read as well, so the line has to end higher up. */
  place: 'beside her lips' | 'above the tags' | 'above the papers';
}

const USUAL: Record<Tongue, Side> = { say: 'right', write: 'left' };
export const OTHER: Record<Side, Side> = { left: 'right', right: 'left' };
const SIDE_OF_WORD: Record<Word, Side> = { mine: 'left', yours: 'right' };
/** These gestures are made beside her head. With all others her hands stay in front of her. */
const SIDE_OF_HAND: { [Hands in NonNullable<Pose['hands']>]?: Side } = {
  wave: 'right',
  point: 'right',
  pinky: 'right',
  cheek: 'right',
  hold: 'left',
};

/** With both hands up beside her head there would be no room for her words: then one of them stays down. */
export const withRoomForWords = (pose: Pose): Pose =>
  pose.hands === 'cheer' ? { ...pose, hands: 'wave' } : pose;

/** She speaks on the right and writes on the left, unless there is more in the way than on the other side. */
export function roomFor(tongue: Tongue, pointing: Pointing): Room {
  const busy = pointing.words.length
    ? pointing.words.map((word) => SIDE_OF_WORD[word])
    : [...sidesOfCards(pointing), SIDE_OF_HAND[pointing.hands ?? 'arms']];
  const inTheWay = (side: Side): number =>
    side === pointing.paper ? Infinity : busy.filter((taken) => taken === side).length;
  const usual = USUAL[tongue];
  const side = inTheWay(usual) > inTheWay(OTHER[usual]) ? OTHER[usual] : usual;
  const isTight = pointing.words.length > 0 && inTheWay(side) > 0;
  return { side, place: isTight ? 'above the tags' : 'beside her lips' };
}

/** Only her wings and antennae reach into the room beside her head. */
function sidesOfCards({ cards, fan }: Pointing): Side[] {
  const middle = (fan - 1) / 2;
  return cards
    .filter(({ part, card }) => (part === 'wings' || part === 'antennae') && card !== middle)
    .map(({ card }) => (card > middle ? 'right' : 'left'));
}
