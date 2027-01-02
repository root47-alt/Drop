/**
 * What is every single lamp worth? Robots play until the shop. There every lamp hangs for a moment where a plain bulb would,
 * and the coming night is imagined with both. The same cards for all of them: only the lamp makes the difference.
 *
 *   node tools/run/lamps.ts 40              the shops of forty runs
 *   node tools/run/lamps.ts 40 tariff=4     on another tariff: some lamps like two house rules every night
 *
 * "x1.50" means: a typical round sends half as much light again as with a plain bulb. "At its best" is one string in ten.
 */
import { LAMP_IDS, lampKind, type LampId } from '../../src/rules/lamps.ts';
import type { Run } from '../../src/rules/model.ts';
import { randomFrom } from '../../src/rules/random.ts';
import { newRun, play } from '../../src/rules/run.ts';
import { isOver, KINDS, optionIn, useLimitsIn } from './kinds.ts';
import { copyForOneRound, copyLamp, forecast } from './imagine.ts';
import { SOON } from './outlook.ts';
import { ALL_SPECIAL_LAMPS, newRobot, think } from './robots.ts';
import { placesFor } from './shopping.ts';

const ROUNDS = 12;
/** The night in which most strings have found their way. */
const NIGHTS_TO_LOOK_AT = [2, 3, 4, 5];

/** The strings of people who buy anything and of people who know what they want, half and half. */
function shopsOf(seed: number, tariff: number): Run[] {
  const run = newRun(seed, { tariff });
  const robot = newRobot(...KINDS[seed % 2 ? 'builder' : 'newcomer'], seed + 17);
  const shops: Run[] = [];
  while (!isOver(run)) {
    const choice = think(run, robot);
    if (choice.do === 'next night' && !run.again && NIGHTS_TO_LOOK_AT.includes(run.night))
      shops.push(structuredClone(run));
    play(run, choice);
  }
  return shops;
}

/** The watts of a typical round of the coming night, with this lamp in this socket. */
function wattsWith(shop: Run, id: LampId, socket: number): number {
  const dice = randomFrom(shop.seed + shop.night);
  const copy = copyForOneRound(shop, dice);
  copy.sockets = shop.sockets.map(copyLamp);
  copy.sockets[socket] = { id, dark: false, grown: SOON[id] ?? 0 };
  Object.assign(copy, { night: shop.night + 1, tonight: shop.tomorrow, round: 0, phase: 'card' });
  const [first, second] = forecast(copy, dice, ROUNDS, Infinity);
  return ((first.score + second.score) / 2) ** 2;
}

const factors = new Map<LampId, number[]>();
const [count = '40', ...args] = process.argv.slice(2);
useLimitsIn(args);
const tariff = Number(optionIn(args, 'tariff') ?? 1);
for (let seed = 1; seed <= Number(count); seed++) {
  for (const shop of shopsOf(seed, tariff)) {
    const wattsOf = (id: LampId): number => wattsWith(shop, id, placesFor(shop, id)[0]);
    const owned = shop.sockets.map((lamp) => lamp?.id);
    const plain = wattsOf(LAMP_IDS[0]);
    for (const id of ALL_SPECIAL_LAMPS) {
      if (owned.includes(id)) continue;
      factors.set(id, [...(factors.get(id) ?? []), wattsOf(id) / Math.max(1, plain)]);
    }
  }
}

const typical = (values: readonly number[]): number =>
  Math.exp(values.reduce((sum, value) => sum + Math.log(Math.max(0.01, value)), 0) / values.length);
const best = (values: readonly number[]): number =>
  [...values].sort((a, b) => b - a)[Math.floor(values.length / 10)];

const rows = [...factors].map(([id, values]) => ({
  id,
  typical: typical(values),
  best: best(values),
  times: values.length,
}));
rows.sort((a, b) => b.typical - a.typical);
console.log('lamp          price  typical  at its best');
for (const { id, typical: usual, best: top } of rows)
  console.log(
    `${id.padEnd(14)}${String(lampKind(id).price).padStart(4)}    x${usual.toFixed(2)}    x${top.toFixed(2)}`,
  );
console.log(`(${rows[0].times} strings or fewer)`);
