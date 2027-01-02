/**
 * Robots that play the main game, to find out who wins how often.
 * One takes any card, one reads at a glance like most people, and one thinks for as long as it takes.
 * What they imagine is in imagine.ts, what they make of a night in outlook.ts, and what they buy in shopping.ts.
 */
import { canTalk } from '../../src/rules/claims.ts';
import { LAMP_IDS, PLAIN_LAMPS, lampKind, type LampId } from '../../src/rules/lamps.ts';
import type { Choice, Part, Run } from '../../src/rules/model.ts';
import { NIGHTS } from '../../src/rules/night.ts';
import { chanceOfMine, risks } from '../../src/rules/odds.ts';
import { pickOne, randomFrom, roll, rollBelow, type RandomState } from '../../src/rules/random.ts';
import { canFlipSwitch, wattsOf } from '../../src/rules/round.ts';
import { choices, play } from '../../src/rules/run.ts';
import {
  bestWord,
  copyForOneRound,
  imagine,
  PLANS_TO_COMPARE,
  safestCards,
  takeAndFollow,
  type Plan,
} from './imagine.ts';
import { lookAhead, stillNeeded, together, type Outlook } from './outlook.ts';
import { shop } from './shopping.ts';

export interface Robot {
  reads: 'blind' | 'glance' | 'well';
  buys: 'random' | 'well';
  random: RandomState;
  /** Lamps it is after. */
  wants: readonly LampId[];
  /** The night for which it has already chosen a note. */
  noteOfNight: number;
  /** What it knows about the string it has right now. */
  outlook: Outlook | null;
  diary: Diary;
}

/** What robots note while they play, for the report. */
export interface Diary {
  cards: number;
  braver: number;
  risk: number;
  close: number;
  stops: number;
}

export const newRobot = (
  reads: Robot['reads'],
  buys: Robot['buys'],
  seed: number,
  wants: readonly LampId[] = [],
): Robot => ({
  reads,
  buys,
  random: randomFrom(seed ^ 0x5bd1e995),
  wants,
  noteOfNight: -1,
  outlook: null,
  diary: { cards: 0, braver: 0, risk: 0, close: 0, stops: 0 },
});

export const ALL_SPECIAL_LAMPS = LAMP_IDS.filter((id) => !PLAIN_LAMPS.includes(id));

export function think(run: Run, robot: Robot): Choice {
  if (run.phase === 'shop') return shop(run, robot);
  if (run.phase === 'won') return { do: 'stay up' };
  if (run.phase === 'word') return speak(run, robot);
  if (robot.reads === 'blind') return guess(run, robot);
  return robot.reads === 'glance' ? glance(run, robot) : ponder(run, robot);
}

// ------------------------------------------------------------------ the two words

function speak(run: Run, robot: Robot): Choice {
  if (robot.reads === 'blind' && canTalk(run))
    return { do: 'say', word: pickOne(robot.random, ['mine', 'yours']) };
  const isWorthIt = wattsOf(run.table.meter) > 0.2 * run.limit;
  if (isWorthIt && run.tricks.includes('letter')) return { do: 'trick', trick: 'letter' };
  return (isWorthIt && helpWithTheWord(run, robot)) || bestWord(run);
}

/** Somebody who is not even so sure asks for more. Whoever thinks for long does not leave a full charge to luck. */
const SURE_ENOUGH: Record<Robot['reads'], number> = { blind: 0, glance: 0.8, well: 0.95 };

/** Somebody who does not know the right word pays for one more hint, and gives a lamp away if the whole week is at stake. */
function helpWithTheWord(run: Run, robot: Robot): Choice | null {
  const chance = chanceOfMine(run);
  if (!canTalk(run) || Math.max(chance, 1 - chance) > SURE_ENOUGH[robot.reads]) return null;
  const possible = choices(run);
  const gift = possible.find((choice) => choice.do === 'give');
  if (gift && isLastChance(run)) return gift;
  const bribes = possible.filter((choice) => choice.do === 'bribe');
  if (!bribes.length) return null;
  if (robot.reads === 'glance') return roll(robot.random) < 0.5 ? pickOne(robot.random, bribes) : null;
  const best = bribes.sort((a, b) => tells(run, b.part) - tells(run, a.part))[0];
  return tells(run, best.part) > 0.1 ? best : null;
}

/** How much one learns when this part points: nothing if it lies as often as not, everything if it always or never lies. */
function tells({ table }: Run, part: Part): number {
  const { lies, truths } = table.slips[part];
  return Math.abs(truths / (lies + truths) - 0.5);
}

const isLastChance = (run: Run): boolean =>
  run.round === run.rounds - 1 && (run.fuses === 0 || run.night === NIGHTS - 1);

// ------------------------------------------------------------------ cards

function guess(run: Run, robot: Robot): Choice {
  const { table } = run;
  const enough = run.head + wattsOf(table.meter) >= run.limit;
  if (canFlipSwitch(run) && (enough || roll(robot.random) < 0.1 + 0.08 * table.pairs))
    return { do: 'switch' };
  return { do: 'take', card: rollBelow(robot.random, table.fan.length) };
}

/** Knows what its string wants, but reads by the thumb, and one time in six it does not look at all. */
function glance(run: Run, robot: Robot): Choice {
  const { random } = robot;
  const { table } = run;
  const { plan } = lookAhead(run, robot);
  const watts = wattsOf(table.meter);
  const canStop = canFlipSwitch(run);
  if (canStop && (watts >= stillNeeded(run) * Math.min(1, plan.goal) || table.pairs >= plan.pairs))
    return { do: 'switch' };
  if (roll(random) < 0.16) return { do: 'take', card: rollBelow(random, table.fan.length) };
  const risk = risks(run).map((value) => value * (0.6 + 0.8 * roll(random)));
  const card = cardAtAGlance(run, risk, plan);
  const remembersTheTricks = roll(random) < 0.5;
  const helper = remembersTheTricks
    ? helpFor(run, card ?? 0, card === null ? 1 : risk[card], stillNeeded(run), 0)
    : null;
  if (helper) return helper;
  return card === null ? { do: 'switch' } : { do: 'take', card };
}

/** The card somebody would take who has only a feeling for the risk. Null: time to stop. */
function cardAtAGlance(run: Run, risk: readonly number[], plan: Plan): number | null {
  const { bestPointed, bestQuiet } = safestCards(run, risk);
  const canStop = canFlipSwitch(run);
  if (bestPointed >= 0 && (run.table.free || risk[bestPointed] <= plan.pointed)) return bestPointed;
  if (bestQuiet >= 0 && (risk[bestQuiet] <= plan.quiet || !canStop)) return bestQuiet;
  if (canStop) return null;
  return bestPointed >= 0 ? bestPointed : bestQuiet;
}

/** A card that a thinking robot tries out in its head: what it is worth with every plan for the rest of the round. */
interface Option {
  card: number;
  values: number[];
}
const WORLDS = 12;
const FIRST_LOOK = 4;
/** After the first look, whatever is so much worse is out of the question. */
const HOPELESS = 0.25;

/** Imagines the rest of the round for every sensible card, and compares that with flipping the switch now. */
function ponder(run: Run, robot: Robot): Choice {
  const { table } = run;
  const risk = risks(run);
  const outlook = lookAhead(run, robot);
  const roundsAfter = run.rounds - run.round - 1;
  const needed = stillNeeded(run);
  const worth = (watts: number, row: number): number =>
    outlook.worth(together(run, run.head, watts), roundsAfter, row);
  const canStop = canFlipSwitch(run);
  const stop = canStop ? valueOfStopping(run, robot, worth) : -1;
  const plans = [outlook.plan, ...PLANS_TO_COMPARE];

  let options = sensibleCards(run, risk).map((card): Option => ({ card, values: plans.map(() => 0) }));
  let worlds = 0;
  const valueOf = ({ values }: Option): number => Math.max(...values) / worlds;
  while (worlds < WORLDS) {
    const world = imagine(run, risk, robot.random);
    for (const { card, values } of options) {
      const outcomes = takeAndFollow(world, card, plans, needed, robot.random);
      outcomes.forEach(({ watts, row }, index) => (values[index] += worth(watts, row)));
    }
    worlds++;
    if (worlds !== FIRST_LOOK) continue;
    const best = Math.max(...options.map(valueOf));
    options = options.filter((option) => valueOf(option) > best - HOPELESS);
    if (Math.abs(stop - best) > HOPELESS && (options.length === 1 || stop > best)) break;
  }
  options.sort((a, b) => valueOf(b) - valueOf(a));
  const [{ card }] = options;
  const goOn = valueOf(options[0]);

  const { diary } = robot;
  if (canStop && Math.abs(stop - goOn) < 0.08) diary.close++;
  if (canStop && stop >= goOn) {
    diary.stops++;
    return { do: 'switch' };
  }
  const helper = helpFor(run, card, risk[card], needed, stop);
  if (helper) return helper;
  if (!table.free) {
    diary.cards++;
    diary.risk += risk[card];
    if (risk[card] > Math.min(...risk) + 0.02) diary.braver++;
  }
  return { do: 'take', card };
}

/** One option for every card somebody points at, one for the quiet ones, and the ones with something special. */
function sensibleCards(run: Run, risk: readonly number[]): number[] {
  const { fan, claims, magic } = run.table;
  const cards = new Set<number>(claims.map((claim) => claim.card));
  if (magic.bow !== null) cards.add(magic.bow);
  fan.forEach((card, index) => card.open && cards.add(index));
  let quiet = -1;
  risk.forEach((value, card) => {
    if (!cards.has(card) && (quiet < 0 || value < risk[quiet])) quiet = card;
  });
  if (quiet >= 0) cards.add(quiet);
  const list = [...cards].filter((card) => risk[card] < 0.8 || run.table.free);
  return list.length ? list : [risk.indexOf(Math.min(...risk))];
}

function valueOfStopping(run: Run, robot: Robot, worth: (watts: number, row: number) => number): number {
  const copy = copyForOneRound(run, robot.random);
  play(copy, { do: 'switch' });
  return worth(copy.head, copy.inARow);
}

// ------------------------------------------------------------------ tricks

/** Tricks and gifts, when the card is dangerous and the charge is worth it. */
function helpFor(run: Run, card: number, risk: number, needed: number, stop: number): Choice | null {
  const { table, tricks } = run;
  const watts = wattsOf(table.meter);
  const possible = choices(run);
  const trick = (id: Run['tricks'][number]): Choice | undefined =>
    tricks.includes(id) ? possible.find((choice) => choice.do === 'trick' && choice.trick === id) : undefined;
  if (table.pairs === 0) {
    const kiss = kissTheBest(run, possible);
    if (kiss) return kiss;
    if (run.round === run.rounds - 1 && trick('coffee')) return trick('coffee')!;
  }
  if (trick('box')) return trick('box')!;
  if (risk < 0.1 && trick('cord')) return trick('cord')!;
  if (table.fan.length <= 3 && watts > 0.2 * needed && trick('alarm')) return trick('alarm')!;
  if (risk <= 0.2 || watts <= 0.2 * needed) return null;
  const look = possible.find(
    (choice) => choice.do === 'trick' && choice.trick === 'flashlight' && choice.card === card,
  );
  const help =
    trick('magnifier') ?? trick('photo') ?? look ?? trick('gloves') ?? trick('sugar') ?? trick('plugs');
  if (help) return help;
  const gift = possible.find((choice) => choice.do === 'give');
  return isLastChance(run) && risk > 0.25 && watts * 2 > needed && stop < 1 && gift ? gift : null;
}

/** Her kiss moves from a cheap lamp to the dearest one, if that is worth a trick. */
function kissTheBest(run: Run, possible: readonly Choice[]): Choice | null {
  const price = (socket: number): number => lampKind(run.sockets[socket]!.id).price;
  const options = possible.flatMap((choice) =>
    choice.do === 'trick' && choice.trick === 'lipstick'
      ? [{ choice, gain: price(choice.socket!) - price(choice.from!) }]
      : [],
  );
  const [best] = options.sort((a, b) => b.gain - a.gain);
  return best && best.gain > 1 ? best.choice : null;
}
