/** What robots do at Watt's counter: some buy whatever they can pay, some try out every lamp in their head. */
import { PLAIN_LAMPS, lampKind, type LampId } from '../../src/rules/lamps.ts';
import type { Choice, Lamp, Run } from '../../src/rules/model.ts';
import { dustWith, limitWith } from '../../src/rules/night.ts';
import { pickOne, roll, rollBelow, type RandomState } from '../../src/rules/random.ts';
import { choices } from '../../src/rules/run.ts';
import { rerollPrice, socketFor } from '../../src/rules/shop.ts';
import { copyForOneRound, copyLamp, forecast } from './imagine.ts';
import { SOON } from './outlook.ts';
import type { Robot } from './robots.ts';

/** So many rounds are imagined for every string and every plan. */
const ROUNDS_TO_TRY = 10;

export function shop(run: Run, robot: Robot): Choice {
  return robot.buys === 'random' ? buyAnything(run, robot) : buyWithAPlan(run, robot);
}

function buyAnything(run: Run, { random }: Robot): Choice {
  const goods = choices(run).filter((choice) => choice.do.startsWith('buy'));
  if (goods.length && roll(random) < 0.92) return pickOne(random, goods);
  const plain = run.sockets.findIndex((lamp) => lamp && PLAIN_LAMPS.includes(lamp.id));
  const canAfford = run.shop!.lamps.some((id) => id && run.dust >= lampKind(id).price);
  if (!run.sockets.includes(null) && canAfford) {
    if (plain >= 0) return { do: 'sell', socket: plain };
    if (roll(random) < 0.3) return { do: 'sell', socket: rollBelow(random, run.sockets.length) };
  }
  if (run.shop!.notes.length > 1 && run.shop!.chosenNote === 0 && roll(random) < 0.5)
    return { do: 'choose note', note: 1 };
  return { do: 'next night' };
}

function buyWithAPlan(run: Run, robot: Robot): Choice {
  rollBelow(robot.random, 2);
  const now = valueOfString(run, run.sockets, robot);
  let best: { choice: Choice; value: number } | null = null;
  run.shop!.lamps.forEach((id, offer) => {
    if (!id || run.dust < lampKind(id).price) return;
    for (const socket of placesFor(run, id)) {
      const string = run.sockets.map((lamp, at) =>
        at === socket ? { id, dark: false, grown: SOON[id] ?? 0 } : lamp,
      );
      const bonus = robot.wants.includes(id) ? 4 : 1;
      const afterwards = { ...run, dust: run.dust - lampKind(id).price };
      const value = valueOfString(afterwards, string, robot) * bonus;
      if (value > now * 1.05 && value > (best?.value ?? 0)) {
        best = {
          value,
          choice: run.sockets[socket] ? { do: 'sell', socket } : { do: 'buy lamp', offer, socket },
        };
      }
    }
  });
  if (best) return (best as { choice: Choice }).choice;
  return smallThings(run, robot);
}

/** The free socket where the counter hangs it, else the one of the first plain bulb, else any lamp may go. */
export function placesFor(run: Run, id: LampId): number[] {
  const free = socketFor(run, id);
  if (free !== null) return [free];
  const plain = run.sockets.findIndex((lamp) => lamp && PLAIN_LAMPS.includes(lamp.id));
  return plain >= 0 ? [plain] : run.sockets.map((_, socket) => socket);
}

/** The note that leaves more of her head to spare. Dust for the nasty one counts a little. */
function betterNote(run: Run, robot: Robot): number {
  const values = run.shop!.notes.map((rules) => {
    const watts = valueOfString({ ...run, tomorrow: rules }, run.sockets, robot);
    return (watts / limitWith(run, rules)) * (1 + 0.12 * dustWith(run, rules));
  });
  return values.indexOf(Math.max(...values));
}

function smallThings(run: Run, robot: Robot): Choice {
  const possible = choices(run);
  const can = (what: Choice['do']): Choice | undefined => possible.find((choice) => choice.do === what);
  const { sticker, rerolls, notes, chosenNote } = run.shop!;
  if (can('buy fuse')) return { do: 'buy fuse' };
  if (!dustIsLight(run)) {
    if (sticker && can('buy sticker')) return { do: 'buy sticker', picture: pictureForSticker(run) };
    if (can('buy trick') && run.dust >= 4) return { do: 'buy trick' };
    if (can('reroll') && rerolls < 3 && run.dust >= 5 + rerollPrice(run)) return { do: 'reroll' };
  }
  if (notes.length > 1) {
    const note = betterNote(run, robot);
    if (note !== chosenNote && robot.noteOfNight !== run.night) {
      robot.noteOfNight = run.night;
      return { do: 'choose note', note };
    }
  }
  return { do: 'next night' };
}

/** With a piggy lamp on the string, whatever stays in the jar shines. */
const dustIsLight = ({ sockets }: Run): boolean => sockets.some((lamp) => lamp?.id === 'piggy');

function pictureForSticker(run: Run): number {
  const free = run.pictures.findIndex((picture) => !picture.sticker);
  return free >= 0 ? free : 0;
}

/**
 * How good a string is for the next night, close to what a typical round makes.
 * All strings that are compared get the same cards, so the dice of the robot stay where they are.
 */
function valueOfString(run: Run, string: readonly (Lamp | null)[], robot: Robot): number {
  const dice: RandomState = [...robot.random];
  const copy = copyForOneRound(run, dice);
  Object.assign(copy, {
    sockets: string.map(copyLamp),
    night: run.again ? run.night : run.night + 1,
    tonight: run.tomorrow,
    round: 0,
    phase: 'card',
  });
  const [first, second] = forecast(copy, dice, ROUNDS_TO_TRY, Infinity);
  return (first.score + second.score) ** 2;
}
