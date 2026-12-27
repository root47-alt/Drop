/**
 * Which of your lamps like a new one?
 * This says no more than a look at both papers does. It never calculates what would be best.
 */
import { lampKind, type LampId } from '../../rules/lamps.ts';
import { PART_OF_COLOUR, type Colour, type Part } from '../../rules/model.ts';

/** These lamps wait for the lies of one part. A coloured lamp gives this part one more. */
const WAITS_FOR: Partial<Record<LampId, Part>> = {
  lipstick: 'mouth',
  eye: 'eyes',
  radio: 'antennae',
  moth: 'wings',
};

/** These lamps like every lie, whoever tells it. */
const LIKES_LIES: readonly LampId[] = ['neon', 'strobe', 'siren', 'disco', 'grow', 'gold'];

/** The names of these two are on each other's papers, in other words. */
const FRIENDS: readonly (readonly [LampId, LampId])[] = [
  ['kisses', 'heart'],
  ['piggy', 'gold'],
  ['piggy', 'moth'],
];

/** The parts of her that get one more lie from this lamp. */
export function partsOf(id: LampId): readonly Part[] {
  const part = PART_OF_COLOUR[lampKind(id).colour];
  return part ? [part] : [];
}

/** The coloured lamp makes a part of her lie more often, and the other one lives on that. */
function feeds(coloured: LampId, other: LampId): boolean {
  const parts = partsOf(coloured);
  if (!parts.length) return false;
  return parts.includes(WAITS_FOR[other]!) || LIKES_LIES.includes(other) || other === 'prism';
}

const areFriends = (a: LampId, b: LampId): boolean =>
  FRIENDS.some(([one, two]) => (a === one && b === two) || (a === two && b === one));

const workTogether = (a: LampId, b: LampId): boolean => feeds(a, b) || feeds(b, a) || areFriends(a, b);

/** The colour that you have most often. */
function mostCommonColour(lamps: readonly LampId[]): Colour | null {
  const count = (colour: Colour): number => lamps.filter((id) => lampKind(id).colour === colour).length;
  const colours = lamps.map((id) => lampKind(id).colour);
  return colours.sort((a, b) => count(b) - count(a))[0] ?? null;
}

/** The sockets whose lamps would work together with this one, if it hung in the socket `place`. */
export function friendsOf(id: LampId, sockets: readonly (LampId | null)[], place: number): number[] {
  const mine = sockets.filter((lamp) => lamp !== null);
  const common = id === 'twin' ? mostCommonColour(mine) : null;
  const isFriend = (lamp: LampId, socket: number): boolean => {
    if (id === 'fairy') return socket === place - 1;
    if (id === 'twin') return lampKind(lamp).colour === common;
    return workTogether(id, lamp);
  };
  return sockets.flatMap((lamp, socket) => (lamp && isFriend(lamp, socket) ? [socket] : []));
}
