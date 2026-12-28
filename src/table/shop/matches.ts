/**
 * Which of your lamps work together with a new one?
 * This says no more than a look at both papers does. It never calculates what would be best.
 */
import { lampKind, PLAIN_LAMPS, type LampId } from '../../rules/lamps.ts';
import { PARTS, PARTS_OF_COLOUR, type Part, type Run } from '../../rules/model.ts';

/** The names of the lamps on a string, with `null` for every free socket. */
type LampNames = readonly (LampId | null)[];

export const lampsOf = ({ sockets }: Run): LampNames => sockets.map((lamp) => lamp?.id ?? null);

/** These lamps wait for the lies of one part. A coloured lamp gives this part one more. */
const WAITS_FOR: Partial<Record<LampId, Part>> = {
  lipstick: 'mouth',
  eye: 'eyes',
  radio: 'antennae',
  moth: 'wings',
};

/** These lamps like a coloured lamp, whatever its colour is: most of them live on lies, whoever tells them. */
const LIKES_COLOURS: readonly LampId[] = ['neon', 'spot', 'strobe', 'siren', 'disco', 'grow', 'gold'];

/** Some lamps make what others live on. */
interface Supply {
  makers: readonly LampId[];
  users: readonly LampId[];
}

const KEEPS_VOLTS: readonly LampId[] = ['grow', 'exit', 'battery', 'ship', 'globe', 'microphone'];
const EARNS_VOLTS: readonly LampId[] = ['radio', 'ghost', 'lighthouse', 'doorbell'];

const KISSES: Supply = { makers: ['kisses'], users: ['heart'] };
const DUST: Supply = { makers: ['gold', 'moth', 'genie', 'plasma'], users: ['piggy'] };
const VOLTS: Supply = {
  makers: [...PLAIN_LAMPS, ...KEEPS_VOLTS, ...EARNS_VOLTS],
  users: ['transformer', 'globe'],
};
const SUPPLIES = [KISSES, DUST, VOLTS];

/** The parts of her that get one more lie from this lamp. */
export const partsOf = (id: LampId): readonly Part[] => PARTS_OF_COLOUR[lampKind(id).colour];

/** The part that most of these lamps tempt. This is also their most common colour: clear glass does not count. */
function mostTempted(lamps: LampNames): Part | null {
  const count = (part: Part): number => lamps.filter((id) => id && partsOf(id).includes(part)).length;
  const most = Math.max(...PARTS.map(count));
  return most ? PARTS.find((part) => count(part) === most)! : null;
}

/** The first one brings something that the second one waits for. */
function feeds(id: LampId, other: LampId): boolean {
  const parts = partsOf(id);
  return (
    parts.includes(WAITS_FOR[other]!) ||
    (parts.length > 0 && LIKES_COLOURS.includes(other)) ||
    SUPPLIES.some(({ makers, users }) => makers.includes(id) && users.includes(other))
  );
}

/** Does the lamp in the socket `me` live on the one in the socket `other`? */
function livesOn(lamps: LampNames, me: number, other: number): boolean {
  const [mine, its] = [lamps[me]!, lamps[other]!];
  switch (mine) {
    case 'fairy':
      return other === me - 1;
    case 'mirror':
      return other === me + 1;
    case 'twin':
      return partsOf(its).includes(mostTempted(lamps)!);
    case 'chandelier':
      return true;
    case 'prism':
      return isTheOnlyOne(lamps, other);
    default:
      return feeds(its, mine);
  }
}

/** The prism needs all four colours. Its paper shows them as dots. What it lives on are lamps with a colour that no other one has. */
function isTheOnlyOne(lamps: LampNames, socket: number): boolean {
  const others = lamps.flatMap((id, i) => (id && i !== socket ? partsOf(id) : []));
  return partsOf(lamps[socket]!).some((part) => !others.includes(part));
}

/** The sockets whose lamps work together with this one, if it hangs in the socket `place`. Without a place it has no neighbours yet. */
export function friendsOf(id: LampId, string: LampNames, place: number | null): number[] {
  const me = place ?? string.length + 1;
  const lamps = [...string];
  lamps[me] = id;
  const isFriend = (socket: number): boolean => livesOn(lamps, me, socket) || livesOn(lamps, socket, me);
  return string.flatMap((lamp, socket) => (lamp && socket !== me && isFriend(socket) ? [socket] : []));
}
