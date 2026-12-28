/**
 * What are the rounds made of? The risk that somebody takes card by card, how often they find the right word,
 * how fast the light grows, where rounds end, how much dust falls for too much light, and how often somebody
 * could stop because the night is won, but may try one more card for more dust.
 *
 *   node tools/run/rounds.ts 40 builder expert
 *   node tools/run/rounds.ts 40 expert tariff=5 limits=60,160,560,2000,6000,20000,60000
 */
import { picturesIn } from '../../src/rules/claims.ts';
import type { Choice, Event, Run } from '../../src/rules/model.ts';
import { overloadDust } from '../../src/rules/night.ts';
import { afterSwitch, chanceOfMine, risks } from '../../src/rules/odds.ts';
import { canFlipSwitch, wattsOf } from '../../src/rules/round.ts';
import { newRun, play } from '../../src/rules/run.ts';
import { isOver, kindsIn, KINDS, optionIn, useLimitsIn, type Kind } from './kinds.ts';
import { newRobot, think } from './robots.ts';

/** Numbers under names: "3 pictures left / risk" and so on. */
class Heap {
  private readonly values = new Map<string, number[]>();

  add(name: string, value: number): void {
    this.values.set(name, [...(this.values.get(name) ?? []), value]);
  }
  /** The mean, in percent. */
  share(name: string): string {
    const list = this.values.get(name) ?? [];
    return `${Math.round((100 * list.reduce((sum, value) => sum + value, 0)) / Math.max(1, list.length))}%`;
  }
  middle(name: string): number {
    const list = [...(this.values.get(name) ?? [])].sort((a, b) => a - b);
    return list[list.length >> 1] ?? 0;
  }
  count(name: string): number {
    return this.values.get(name)?.length ?? 0;
  }
  mean(name: string): number {
    const list = this.values.get(name) ?? [];
    return list.reduce((sum, value) => sum + value, 0) / Math.max(1, list.length);
  }
}

const yes = (is: boolean): number => (is ? 1 : 0);

/** What one sees before the card is turned, and before the word is said. */
function noteChoice(heap: Heap, run: Run, choice: Choice): void {
  const { table } = run;
  if (choice.do === 'take' && !table.free) {
    const left = `${picturesIn(table)} left`;
    const risk = risks(run);
    heap.add(`${left}, risk`, risk[choice.card]);
    heap.add(`${left}, safest`, Math.min(...risk));
    heap.add(`${left}, Blackout`, yes(!table.fan[choice.card].picture));
    heap.add(`${left}, lie`, yes(table.claims.some(({ card, lie }) => lie && card === choice.card)));
  }
  if (choice.do === 'say') {
    const nth = `word ${Math.min(3, table.talks + 1)}`;
    const mine = chanceOfMine(run);
    heap.add(`${nth}, sure`, Math.max(mine, 1 - mine));
    heap.add(`${nth}, right`, yes(choice.word === table.rightWord));
  }
}

/** The switch would win the night. Does somebody stop here, or go for one more card? */
const isWonAtTheSwitch = (run: Run): boolean => canFlipSwitch(run) && afterSwitch(run).head >= run.limit;

function noteEvent(heap: Heap, run: Run, pairs: number, event: Event): void {
  switch (event.type) {
    case 'switch':
      return heap.add(`switch after ${pairs}`, 1);
    case 'jackpot':
      return heap.add('jackpot', 1);
    case 'charge lost':
      return heap.add(`lost after ${pairs}`, 1);
    case 'she flops':
      heap.add(`night ${run.night + 1}, overload`, event.overload);
      heap.add(`night ${run.night + 1}, dust for it`, overloadDust(event.overload));
      for (const times of [2, 3, 5, 8, 12, 20, 30])
        heap.add(`night ${run.night + 1}, x${times}`, yes(event.overload >= times));
  }
}

function playRun(heap: Heap, kind: Kind, seed: number, tariff: number): void {
  const run = newRun(seed, { tariff });
  const robot = newRobot(...KINDS[kind], seed + 17);
  let askedIn = -1;
  while (!isOver(run)) {
    const choice = think(run, robot);
    noteChoice(heap, run, choice);
    if (askedIn !== run.night && isWonAtTheSwitch(run) && ['take', 'switch'].includes(choice.do)) {
      askedIn = run.night;
      heap.add(`night ${run.night + 1}, one more card?`, yes(choice.do === 'take'));
    }
    const { pairs } = run.table;
    const { rounds } = run.stats;
    const before = wattsOf(run.table.meter);
    play(run, choice, (event) => noteEvent(heap, run, pairs, event));
    const isNextPair = run.stats.rounds === rounds && run.table.pairs === pairs + 1;
    if (isNextPair && before > 0) heap.add(`growth ${pairs + 1}`, wattsOf(run.table.meter) / before);
  }
}

function report(kind: Kind, heap: Heap): void {
  console.log(`\n${kind}`);
  for (let left = 6; left > 0; left--) {
    const of = (what: string): string => heap.share(`${left} left, ${what}`);
    console.log(
      `  ${left} pictures left: risk ${of('risk')}, the safest card ${of('safest')}, ` +
        `a Blackout ${of('Blackout')}, a caught lie ${of('lie')}`,
    );
  }
  for (const nth of ['word 1', 'word 2', 'word 3'])
    console.log(
      `  ${nth}: ${heap.count(`${nth}, right`)} times, sure ${heap.share(`${nth}, sure`)}, right ${heap.share(`${nth}, right`)}`,
    );
  const growth = [2, 3, 4, 5].map((pair) => `x${heap.middle(`growth ${pair}`).toFixed(2)}`);
  console.log(`  the light grows with pair 2 to 5: ${growth.join(' ')}`);
  const ends = (name: string): string =>
    [0, 1, 2, 3, 4, 5].map((pairs) => heap.count(`${name} after ${pairs}`)).join(' ');
  console.log(
    `  after 0 to 5 pairs: switch ${ends('switch')}, lost ${ends('lost')}, jackpots ${heap.count('jackpot')}`,
  );
  for (let night = 1; night <= 7; night++) {
    const steps = [2, 3, 5, 8, 12, 20, 30].map(
      (times) => `x${times} ${heap.share(`night ${night}, x${times}`)}`,
    );
    const asked = heap.count(`night ${night}, one more card?`) / heap.count(`night ${night}, overload`);
    console.log(
      `  night ${night}: ${steps.join(', ')}, dust for it ${heap.mean(`night ${night}, dust for it`).toFixed(1)}, ` +
        `won before the last card ${Math.round(100 * asked)}%, then one more ${heap.share(`night ${night}, one more card?`)}`,
    );
  }
}

const args = process.argv.slice(2);
useLimitsIn(args);
for (const kind of kindsIn(args)) {
  const heap = new Heap();
  const from = Number(optionIn(args, 'from') ?? 5000);
  for (let nth = 0; nth < Number(args[0] ?? 40); nth++)
    playRun(heap, kind, from + nth, Number(optionIn(args, 'tariff') ?? 1));
  report(kind, heap);
}
