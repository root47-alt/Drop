/**
 * How nasty is every house rule? Robots play until the shop, and then the coming night is imagined once with every rule.
 *
 *   node tools/run/rules.ts 40          forty runs, every shop from the second one on
 */
import { HOUSE_RULE_IDS, houseRule, type HouseRuleId } from '../../src/rules/houserules.ts';
import type { Run } from '../../src/rules/model.ts';
import { startNight } from '../../src/rules/night.ts';
import { newRun, play } from '../../src/rules/run.ts';
import { chanceTonight, newRobot, think, type Robot } from './robots.ts';

/** The robots win most nights, so they get a harder one to show what a rule costs them. */
const HARDER = 4;

/** How likely she flops in the coming night, if this is the house rule. */
function chanceWith(rules: HouseRuleId[], run: Run, robot: Robot): number {
  const copy = JSON.parse(JSON.stringify(run)) as Run;
  copy.night++;
  copy.tomorrow = rules;
  startNight({ run: copy, tell: () => {} });
  copy.limit *= HARDER;
  return chanceTonight(copy, robot);
}

function main(): void {
  const runs = Number(process.argv[2] ?? 40);
  const chances = new Map<HouseRuleId | 'none', number[]>();
  const note = (id: HouseRuleId | 'none', chance: number): void => {
    chances.set(id, [...(chances.get(id) ?? []), chance]);
  };
  for (let seed = 1; seed <= runs; seed++) {
    const run = newRun(seed);
    const robot = newRobot('glance', 'well', seed + 17);
    for (let moves = 0; run.phase !== 'won' && run.phase !== 'lost' && moves < 5000; moves++) {
      const choice = think(run, robot);
      if (choice.do === 'next night' && !run.again && run.night >= 1) {
        note('none', chanceWith([], run, robot));
        for (const id of HOUSE_RULE_IDS)
          if (houseRule(id).from <= Math.max(2, run.night + 1)) note(id, chanceWith([id], run, robot));
      }
      play(run, choice);
    }
  }
  const average = (values: number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length;
  for (const [id, values] of [...chances].sort((a, b) => average(b[1]) - average(a[1])))
    console.log(`${id.padEnd(14)} ${(100 * average(values)).toFixed(1)}%  (${values.length} nights)`);
}

main();
