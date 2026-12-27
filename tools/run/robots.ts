/**
 * Robots that play the main game, to find out who wins how often.
 * They know only what a player can see. Before one of them imagines how a round goes on, everything hidden is dealt anew.
 */
import { blackoutsIn, canTalk } from '../../src/rules/claims.ts';
import { LAMPS, PLAIN_LAMPS, lampKind, type LampId } from '../../src/rules/lamps.ts';
import type { Choice, Lamp, Part, Round, Run } from '../../src/rules/model.ts';
import { houseRule, payFor, type HouseRuleId } from '../../src/rules/houserules.ts';
import { NIGHTS, overloadDust } from '../../src/rules/night.ts';
import { chanceOfMine, risks } from '../../src/rules/odds.ts';
import { pickOne, randomFrom, roll, rollBelow, shuffle, type RandomState } from '../../src/rules/random.ts';
import { canFlipSwitch, dealRound, wattsOf } from '../../src/rules/round.ts';
import { choices, play } from '../../src/rules/run.ts';
import { rerollPrice } from '../../src/rules/shop.ts';

/** How a robot plays a round without thinking: the highest risk it takes, and when it flips the switch. */
export interface Plan {
  /** Highest risk for a card somebody points at. */
  pointed: number;
  /** Highest risk for a quiet card. */
  quiet: number;
  /** Stops after so many pairs. */
  pairs: number;
  /** Stops as soon as it has this part of the watts it needs. */
  goal: number;
}

const plan = (pointed: number, quiet: number, pairs: number, goal = 1): Plan => ({
  pointed,
  quiet,
  pairs,
  goal,
});
export const PLANS: readonly Plan[] = [
  plan(0.25, 0.3, 2),
  plan(0.12, 0.25, 3),
  plan(0.4, 0.3, 3),
  plan(0.12, 0.2, 4),
  plan(0.4, 0.2, 4),
  plan(0.12, 0.5, 99),
  plan(0.4, 0.5, 99),
  plan(0.6, 0.5, 99),
  plan(0.25, 0.4, 99, 0.5),
  plan(0.25, 0.3, 99, 0.34),
];

/** What a thinking robot imagines besides the plan of the night: all or nothing, half of it, and a careful middle. */
const PLANS_TO_COMPARE = [PLANS[6], PLANS[8], PLANS[3]];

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

interface Outlook {
  key: string;
  plan: Plan;
  /** How good it is to have so many watts in her head with so many rounds left. */
  worth: (head: number, roundsLeft: number) => number;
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

// ------------------------------------------------------------------ imagining

const copyLamp = (lamp: Lamp | null): Lamp | null => lamp && { ...lamp };

function copyRound(round: Round): Round {
  const { slips } = round;
  return {
    ...round,
    fan: round.fan.map((card) => ({ ...card })),
    claims: round.claims.slice(),
    slips: {
      mouth: { ...slips.mouth },
      eyes: { ...slips.eyes },
      antennae: { ...slips.antennae },
      wings: { ...slips.wings },
    },
    meter: { ...round.meter },
    onTable: round.onTable.slice(),
    caught: round.caught.slice(),
    kissed: round.kissed.slice(),
    magic: { ...round.magic, seen: round.magic.seen.slice() },
  };
}

/** A copy of the night in which nothing is too much for her. After a round its watts are in `head`. */
function copyForOneRound(run: Run, random: RandomState): Run {
  return {
    ...run,
    random: [
      rollBelow(random, 2 ** 32) | 0,
      rollBelow(random, 2 ** 32) | 0,
      rollBelow(random, 2 ** 32) | 0,
      1,
    ],
    sockets: run.sockets.map(copyLamp),
    tricks: run.tricks.slice(),
    table: copyRound(run.table),
    stats: { ...run.stats, caught: { ...run.stats.caught } },
    limit: Infinity,
    fuses: 0,
    head: 0,
  };
}

/** The same situation, but the cards nobody has seen are dealt anew. */
function imagine(run: Run, risk: readonly number[], random: RandomState): Run {
  const copy = copyForOneRound(run, random);
  const { fan, claims, magic } = copy.table;
  const blackouts = drawBlackouts(risk, blackoutsIn(run.table).length, random);
  const isKnown = (card: number): boolean => fan[card].open || magic.seen.includes(card);
  const hidden = fan.flatMap(({ picture }, card) => (picture && !isKnown(card) ? [picture] : []));
  shuffle(random, hidden);
  copy.table.fan = fan.map((card, index) => {
    if (blackouts.includes(index)) return { picture: null, open: false };
    if (card.picture && isKnown(index)) return card;
    return { picture: hidden.pop() ?? card.picture!, open: false };
  });
  copy.table.claims = claims.map((claim) => ({ ...claim, lie: !blackouts.includes(claim.card) }));
  return copy;
}

function drawBlackouts(risk: readonly number[], count: number, random: RandomState): number[] {
  const left = [...risk];
  const drawn: number[] = [];
  for (let n = 0; n < count; n++) {
    let mark = roll(random) * left.reduce((sum, weight) => sum + weight, 0);
    let card = left.findIndex((weight) => (mark -= weight) < 0);
    if (card < 0 || drawn.includes(card)) card = left.findIndex((_, index) => !drawn.includes(index));
    drawn.push(card);
    left[card] = 0;
  }
  return drawn;
}

/** Plays this one round to its end by a fixed plan and returns its watts. */
function follow(run: Run, { pointed, quiet, pairs, goal }: Plan, needed: number): number {
  const { round } = run;
  while (run.round === round && (run.phase === 'card' || run.phase === 'word')) {
    if (run.phase === 'word') {
      play(run, bestWord(run));
      continue;
    }
    const { table } = run;
    const canStop = canFlipSwitch(run);
    if (canStop && (table.pairs >= pairs || wattsOf(table.meter) >= needed * goal)) {
      play(run, { do: 'switch' });
      continue;
    }
    const risk = risks(run);
    const { bestPointed, bestQuiet } = safestCards(run, risk);
    if (table.free) play(run, { do: 'take', card: bestPointed >= 0 ? bestPointed : bestQuiet });
    else if (bestPointed >= 0 && risk[bestPointed] <= pointed) play(run, { do: 'take', card: bestPointed });
    else if (bestQuiet >= 0 && (risk[bestQuiet] <= quiet || !canStop))
      play(run, { do: 'take', card: bestQuiet });
    else if (canStop) play(run, { do: 'switch' });
    else play(run, { do: 'take', card: bestPointed });
  }
  return run.head;
}

function safestCards(run: Run, risk: readonly number[]): { bestPointed: number; bestQuiet: number } {
  let bestPointed = -1;
  let bestQuiet = -1;
  risk.forEach((value, card) => {
    if (run.table.claims.some((claim) => claim.card === card)) {
      if (bestPointed < 0 || value < risk[bestPointed]) bestPointed = card;
    } else if (bestQuiet < 0 || value < risk[bestQuiet]) bestQuiet = card;
  });
  return { bestPointed, bestQuiet };
}

function bestWord(run: Run): Choice {
  if (canTalk(run)) return { do: 'say', word: chanceOfMine(run) >= 0.5 ? 'mine' : 'yours' };
  return run.tricks.includes('letter') ? { do: 'trick', trick: 'letter' } : { do: 'give up' };
}

interface Forecast {
  plan: Plan;
  watts: number[];
  score: number;
}

/** Many imagined rounds with this string for every plan, the best plan first. They are spread over the rest of the night. */
function forecast(run: Run, random: RandomState, count: number, needed: number): Forecast[] {
  const roundsLeft = Math.max(1, run.rounds - run.round);
  const results = PLANS.map((tried): Forecast => {
    const watts = Array.from({ length: count }, (_, index) => {
      const copy = copyForOneRound(run, random);
      copy.round = run.round + (index % roundsLeft);
      dealRound({ run: copy, tell: () => {} });
      return follow(copy, tried, needed);
    });
    return { plan: tried, watts, score: watts.reduce((sum, value) => sum + Math.sqrt(value), 0) / count };
  });
  return results.sort((a, b) => b.score - a.score);
}

const once = (run: Run): boolean => run.tonight.includes('allAtOnce');
const together = (run: Run, head: number, watts: number): number =>
  once(run) ? Math.max(head, watts) : head + watts;

/** How likely she flops from here on, if every coming round is played by the plan that suits it best. */
function lookAhead(run: Run, robot: Robot): Outlook {
  const string = run.sockets.map((lamp) => (lamp && !lamp.dark ? lamp.id : '-')).join();
  const key = `${run.night}/${run.round}/${run.head}/${string}`;
  if (robot.outlook?.key === key) return robot.outlook;

  const forecasts = forecast(run, robot.random, 24, once(run) ? run.limit : run.limit - run.head);
  const known = new Map<string, number>();
  const average = (watts: readonly number[], head: number, left: number): number =>
    watts.reduce((sum, value) => sum + worth(together(run, head, value), left), 0) / watts.length;
  const worth = (head: number, left: number): number => {
    if (head >= run.limit) return 1 + 0.03 * (left + overloadDust(head / run.limit));
    if (left <= 0) return 0.1 * Math.sqrt(head / run.limit);
    const place = `${Math.floor((24 * head) / run.limit)}/${left}`;
    const before = known.get(place);
    if (before !== undefined) return before;
    const best = Math.max(...forecasts.map(({ watts }) => average(watts, head, left - 1)));
    known.set(place, best);
    return best;
  };
  const roundsAfter = run.rounds - run.round - 1;
  const ranked = forecasts.map((entry) => ({
    plan: entry.plan,
    value: average(entry.watts, run.head, roundsAfter),
  }));
  ranked.sort((a, b) => b.value - a.value);
  robot.outlook = { key, plan: ranked[0].plan, worth };
  return robot.outlook;
}

/** What a string brings in one round, if it is played by the plan that suits it best. */
export interface Trial {
  plan: Plan;
  /** The middle of all rounds. */
  watts: number;
  /** Rounds that end with nothing. */
  lost: number;
  /** Rounds that make her flop on their own. */
  pays: number;
  score: number;
}

export function tryString(run: Run, robot: Robot, rounds: number): Trial {
  const trials = forecast(run, robot.random, rounds, run.limit).map(({ plan, watts, score }): Trial => {
    const share = (test: (value: number) => boolean): number => watts.filter(test).length / rounds;
    const pays = share((value) => value >= run.limit);
    return {
      plan,
      pays,
      lost: share((value) => value === 0),
      watts: [...watts].sort((a, b) => a - b)[Math.floor(rounds / 2)],
      score: pays + Math.min(1, score / Math.sqrt(run.limit)) / 4,
    };
  });
  return trials.sort((a, b) => b.score - a.score)[0];
}

/** How likely she flops tonight, seen from the first card of the night. */
export function chanceTonight(run: Run, robot: Robot): number {
  robot.outlook = null;
  return Math.min(1, lookAhead(run, robot).worth(run.head, run.rounds - run.round));
}

// ------------------------------------------------------------------ deciding

export function think(run: Run, robot: Robot): Choice {
  if (run.phase === 'shop') return shop(run, robot);
  if (run.phase === 'won') return { do: 'stay up' };
  if (run.phase === 'word') return speak(run, robot);
  if (robot.reads === 'blind') return guess(run, robot);
  return robot.reads === 'glance' ? glance(run, robot) : ponder(run, robot);
}

function speak(run: Run, robot: Robot): Choice {
  if (robot.reads === 'blind' && canTalk(run))
    return { do: 'say', word: pickOne(robot.random, ['mine', 'yours']) };
  const isWorthIt = wattsOf(run.table.meter) > 0.2 * run.limit;
  if (isWorthIt && run.tricks.includes('letter')) return { do: 'trick', trick: 'letter' };
  return (isWorthIt && helpWithTheWord(run, robot)) || bestWord(run);
}

/** Somebody who does not know the right word pays for one more hint, and gives a lamp away if the whole week is at stake. */
function helpWithTheWord(run: Run, robot: Robot): Choice | null {
  const chance = chanceOfMine(run);
  if (!canTalk(run) || Math.max(chance, 1 - chance) > 0.8) return null;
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
  const needed = once(run) ? run.limit : run.limit - run.head;
  const canStop = canFlipSwitch(run);
  if (canStop && (watts >= needed * Math.min(1, plan.goal) || table.pairs >= plan.pairs))
    return { do: 'switch' };
  if (roll(random) < 0.16) return { do: 'take', card: rollBelow(random, table.fan.length) };
  const risk = risks(run).map((value) => value * (0.6 + 0.8 * roll(random)));
  const { bestPointed, bestQuiet } = safestCards(run, risk);
  if (bestPointed >= 0 && (table.free || risk[bestPointed] <= plan.pointed))
    return { do: 'take', card: bestPointed };
  if (bestQuiet >= 0 && (risk[bestQuiet] <= plan.quiet || !canStop)) return { do: 'take', card: bestQuiet };
  return canStop ? { do: 'switch' } : { do: 'take', card: bestPointed >= 0 ? bestPointed : bestQuiet };
}

/** Imagines the rest of the round for every sensible card, and compares that with flipping the switch now. */
function ponder(run: Run, robot: Robot): Choice {
  const { table } = run;
  const risk = risks(run);
  const outlook = lookAhead(run, robot);
  const roundsAfter = run.rounds - run.round - 1;
  const needed = once(run) ? run.limit : run.limit - run.head;
  const worth = (watts: number): number => outlook.worth(together(run, run.head, watts), roundsAfter);
  const plans = [outlook.plan, ...PLANS_TO_COMPARE];
  const options = sensibleCards(run, risk).map((card) => ({
    card,
    risk: risk[card],
    values: plans.map(() => 0),
  }));
  const worlds = 12;
  for (let n = 0; n < worlds; n++) {
    const world = imagine(run, risk, robot.random);
    for (const option of options) {
      plans.forEach((tried, index) => {
        const copy = copyForOneRound(world, robot.random);
        play(copy, { do: 'take', card: option.card });
        option.values[index] += worth(follow(copy, tried, needed)) / worlds;
      });
    }
  }
  options.sort((a, b) => Math.max(...b.values) - Math.max(...a.values));
  const [best] = options;
  const goOn = Math.max(...best.values);
  const canStop = canFlipSwitch(run);
  const stop = canStop ? valueOfStopping(run, robot, worth) : -1;

  const { diary } = robot;
  if (canStop && Math.abs(stop - goOn) < 0.08) diary.close++;
  if (canStop && stop >= goOn) {
    diary.stops++;
    return { do: 'switch' };
  }
  const helper = helpFor(run, best.card, best.risk, needed, stop);
  if (helper) return helper;
  if (!table.free) {
    diary.cards++;
    diary.risk += best.risk;
    if (best.risk > Math.min(...risk) + 0.02) diary.braver++;
  }
  return { do: 'take', card: best.card };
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

function valueOfStopping(run: Run, robot: Robot, worth: (watts: number) => number): number {
  const copy = copyForOneRound(run, robot.random);
  play(copy, { do: 'switch' });
  return worth(copy.head);
}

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

function kissTheBest(run: Run, possible: readonly Choice[]): Choice | null {
  if (!run.tricks.includes('lipstick') || !run.table.kissed.length) return null;
  const price = (socket: number): number => lampKind(run.sockets[socket]!.id).price;
  const options = possible.filter((choice) => choice.do === 'trick' && choice.trick === 'lipstick');
  const best = options.sort(
    (a, b) => price((b as { socket: number }).socket) - price((a as { socket: number }).socket),
  )[0];
  return best && price((best as { socket: number }).socket) > price(run.table.kissed[0]) + 1 ? best : null;
}

// ------------------------------------------------------------------ shopping

function shop(run: Run, robot: Robot): Choice {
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

/** What a growing lamp has probably collected after two nights: a good buyer thinks ahead. */
export const SOON: Partial<Record<LampId, number>> = {
  grow: 15,
  exit: 20,
  spark: 8,
  battery: 16,
  snail: 6,
  candle: 4,
  globe: 15,
  microphone: 20,
  bicycle: 8,
  bus: 9,
  stars: 6,
  tophat: 6,
};

function buyWithAPlan(run: Run, robot: Robot): Choice {
  const now = valueOfString(run, run.sockets, robot);
  let best: { choice: Choice; value: number } | null = null;
  run.shop!.lamps.forEach((id, offer) => {
    if (!id || run.dust < lampKind(id).price) return;
    for (const socket of placesFor(run)) {
      const string = run.sockets.map((lamp, at) =>
        at === socket ? { id, dark: false, grown: SOON[id] ?? 0 } : lamp,
      );
      const bonus = robot.wants.includes(id) ? 4 : 1;
      const value = valueOfString(run, string, robot) * bonus;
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

/** The first free socket, else the first plain bulb, else any lamp may go. */
function placesFor(run: Run): number[] {
  const free = run.sockets.indexOf(null);
  if (free >= 0) return [free];
  const plain = run.sockets.findIndex((lamp) => lamp && PLAIN_LAMPS.includes(lamp.id));
  return plain >= 0 ? [plain] : run.sockets.map((_, socket) => socket);
}

/** The note that leaves more of her head to spare. Dust for the nasty one counts a little. */
function betterNote(run: Run, robot: Robot): number {
  const values = run.shop!.notes.map((rules) => {
    const limit = rules.reduce((factor, id: HouseRuleId) => factor * (houseRule(id).limit ?? 1), 1);
    const watts = valueOfString({ ...run, tomorrow: rules }, run.sockets, robot);
    return (watts / limit) * (1 + 0.12 * payFor(rules));
  });
  return values.indexOf(Math.max(...values));
}

function smallThings(run: Run, robot: Robot): Choice {
  const possible = choices(run);
  const can = (what: Choice['do']): Choice | undefined => possible.find((choice) => choice.do === what);
  const { sticker, rerolls, notes, chosenNote } = run.shop!;
  if (can('buy fuse')) return { do: 'buy fuse' };
  if (sticker && can('buy sticker')) return { do: 'buy sticker', picture: pictureForSticker(run) };
  if (can('buy trick') && run.dust >= 4) return { do: 'buy trick' };
  if (can('reroll') && rerolls < 3 && run.dust >= 5 + rerollPrice(run)) return { do: 'reroll' };
  if (notes.length > 1) {
    const note = betterNote(run, robot);
    if (note !== chosenNote && robot.noteOfNight !== run.night) {
      robot.noteOfNight = run.night;
      return { do: 'choose note', note };
    }
  }
  return { do: 'next night' };
}

function pictureForSticker(run: Run): number {
  const free = run.pictures.findIndex((picture) => !picture.sticker);
  return free >= 0 ? free : 0;
}

/** How good a string is for the next night, close to what a typical round makes. */
function valueOfString(run: Run, string: readonly (Lamp | null)[], robot: Robot): number {
  const copy = copyForOneRound(run, robot.random);
  Object.assign(copy, {
    sockets: string.map(copyLamp),
    night: run.again ? run.night : run.night + 1,
    tonight: run.tomorrow,
    round: 0,
    phase: 'card',
  });
  const [first, second] = forecast(copy, robot.random, 14, Infinity);
  return (first.score + second.score) ** 2;
}

export const ALL_SPECIAL_LAMPS = (Object.keys(LAMPS) as LampId[]).filter((id) => !PLAIN_LAMPS.includes(id));
