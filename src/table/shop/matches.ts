/**
 * Which of your lamps like a new one?
 * This says no more than a look at both papers does. It never calculates what would be best.
 */
import { lampKind, type LampId } from '../../rules/lamps.ts';
import { PARTS, PARTS_OF_COLOUR, type Part, type Run } from '../../rules/model.ts';

/** These lamps wait for the lies of one part. A coloured lamp gives this part one more. */
const WAITS_FOR: Partial<Record<LampId, Part>> = {
  lipstick: 'mouth',
  eye: 'eyes',
  radio: 'antennae',
  moth: 'wings',
};

/** These lamps like every lie, whoever tells it. */
const LIKES_LIES: readonly LampId[] = ['neon', 'spot', 'strobe', 'siren', 'disco', 'grow', 'gold'];

/** What the first one brings, the second one waits for. */
const FRIENDS: readonly (readonly [LampId, LampId])[] = [
  ['kisses', 'heart'],
  ['gold', 'piggy'],
  ['moth', 'piggy'],
  ['genie', 'piggy'],
  ['plasma', 'piggy'],
];

/** The names of the lamps on a string, with `null` for every free socket. */
export const lampsOf = ({ sockets }: Run): (LampId | null)[] => sockets.map((lamp) => lamp?.id ?? null);

/** The parts of her that get one more lie from this lamp. */
export const partsOf = (id: LampId): readonly Part[] => PARTS_OF_COLOUR[lampKind(id).colour];

/** The coloured lamp makes a part of her lie more often, and the other one lives on that. */
function feeds(coloured: LampId, other: LampId): boolean {
  const parts = partsOf(coloured);
  if (!parts.length) return false;
  return parts.includes(WAITS_FOR[other]!) || LIKES_LIES.includes(other) || other === 'prism';
}

const areFriends = (a: LampId, b: LampId): boolean =>
  FRIENDS.some(([one, two]) => (a === one && b === two) || (a === two && b === one));

const workTogether = (a: LampId, b: LampId): boolean => feeds(a, b) || feeds(b, a) || areFriends(a, b);

/** The part that most of these lamps tempt. This is also their most common colour: clear glass does not count. */
function mostTempted(lamps: readonly (LampId | null)[]): Part | null {
  const count = (part: Part): number => lamps.filter((id) => id && partsOf(id).includes(part)).length;
  const most = Math.max(...PARTS.map(count));
  return most ? PARTS.find((part) => count(part) === most)! : null;
}

/** The sockets whose lamps work together with this one, if it hangs in the socket `place`. */
export function friendsOf(id: LampId, sockets: readonly (LampId | null)[], place: number): number[] {
  const others = sockets.map((lamp, socket) => (socket === place ? null : lamp));
  const common = mostTempted(others);
  const isFriend = (lamp: LampId, socket: number): boolean => {
    switch (id) {
      case 'fairy':
        return socket === place - 1;
      case 'mirror':
        return socket === place + 1;
      case 'twin':
        return !!common && partsOf(lamp).includes(common);
      case 'chandelier':
        return true;
      default:
        return workTogether(id, lamp);
    }
  };
  return others.flatMap((lamp, socket) => (lamp && isFriend(lamp, socket) ? [socket] : []));
}
