/** When her body gives away that she has nothing but lies left. */
import { describe, expect, it } from 'vitest';
import type { Part, Run } from '../../src/rules/model.ts';
import { isCornered } from '../../src/table/nerves.ts';
import { layCards, letPoint, setSlips, tableWith } from '../rules/table.ts';

const ONLY_LIES = { lies: 1, truths: 0 };
const EVERYTHING = { lies: 1, truths: 2 };

/** She points at a card with each of these parts. The ones in `pink` have only lies left. */
function pointing(parts: readonly Part[], pink: readonly Part[]): Run {
  const run = tableWith([]);
  layCards(run, 'key', 'cat', 'bell', 'blackout');
  letPoint(run, ...parts.map((part): [Part, number] => [part, 0]));
  const left = (part: Part) => (pink.includes(part) ? ONLY_LIES : EVERYTHING);
  setSlips(run, {
    mouth: left('mouth'),
    eyes: left('eyes'),
    antennae: left('antennae'),
    wings: left('wings'),
  });
  return run;
}

describe('she is cornered', () => {
  it('when every row of the notebook is pink, even if only one part points', () => {
    expect(isCornered(pointing(['eyes'], ['mouth', 'eyes', 'antennae', 'wings']))).toBe(true);
    expect(isCornered(pointing(['eyes'], ['mouth', 'eyes', 'antennae']))).toBe(false);
  });

  it('when every tag on her cards must be a lie', () => {
    expect(isCornered(pointing(['eyes', 'wings'], ['eyes', 'wings']))).toBe(true);
    expect(isCornered(pointing(['eyes', 'wings'], ['eyes']))).toBe(false);
  });

  it('when the last pink row is missing only because that part keeps silent tonight', () => {
    const run = pointing(['eyes'], ['mouth', 'eyes', 'antennae']);
    run.tonight = ['foldedWings'];
    expect(isCornered(run)).toBe(true);
  });
});

describe('she keeps her nerve', () => {
  const allPink = (): Run => pointing(['eyes', 'wings'], ['mouth', 'eyes', 'antennae', 'wings']);

  it('while nothing points, because the light is out', () => {
    const run = allPink();
    run.table.claims = [];
    expect(isCornered(run)).toBe(false);
  });

  it('when a trick makes her tell the truth, whatever is left', () => {
    const [present, sugar] = [allPink(), allPink()];
    present.table.magic.honest = true;
    sugar.table.magic.sweet = 'eyes';
    expect([isCornered(present), isCornered(sugar)]).toEqual([false, false]);
  });

  it('at the two words, where other tags hang', () => {
    const run = allPink();
    run.phase = 'word';
    expect(isCornered(run)).toBe(false);
  });
});
