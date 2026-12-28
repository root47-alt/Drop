/** A trick is in your hand, and the table asks what it is for. */
import { describe, expect, it } from 'vitest';
import type { LampId } from '../../src/rules/lamps.ts';
import type { Choice } from '../../src/rules/model.ts';
import { choices } from '../../src/rules/run.ts';
import { Aiming } from '../../src/table/aiming.ts';
import type { CardTable } from '../../src/table/cardtable.ts';
import { tableWith } from '../rules/table.ts';

/** Takes the lipstick out at a table with these lamps, and notes what is asked, what is wrong, and what comes of it. */
function takeLipstick(lamps: LampId[], kissed: number[]) {
  const run = tableWith(lamps);
  run.tricks = ['lipstick'];
  run.table.kissed = kissed;
  const asked: string[] = [];
  const chosen: Choice[] = [];
  const hud = {
    say: (question: string) => asked.push(question),
    sayAgain: () => asked.push('again'),
    el: { classList: { toggle: () => {} } },
    pockets: { aim: () => {} },
  };
  const table = {
    run,
    hud,
    g: { tr: ({ en }: { en: string }) => en },
    partners: { duck: () => {} },
    sounds: { trickInHand: () => {}, notPossible: () => {} },
    strand: { flick: () => {} },
  } as unknown as CardTable;
  const ways = choices(run).filter((choice) => choice.do === 'trick');
  const aiming = new Aiming(table, 'lipstick', ways, (choice) => chosen.push(choice));
  return { aiming, asked, chosen };
}

const lipstick = { do: 'trick', trick: 'lipstick' };

describe('the lipstick', () => {
  it('asks only for the lamp if she has kissed one', () => {
    const { aiming, asked, chosen } = takeLipstick(['moon', 'ghost', 'lava'], [1]);
    aiming.at({ socket: 2 });
    expect(asked).toEqual(['Which lamp?']);
    expect(chosen).toEqual([{ ...lipstick, from: 1, socket: 2 }]);
  });

  it('asks which kiss, and then which lamp, if she has kissed two', () => {
    const { aiming, asked, chosen } = takeLipstick(['moon', 'ghost', 'lava', 'doorbell'], [2, 0]);
    aiming.at({ socket: 1 }); // There is no kiss on it.
    aiming.at({ card: 0 });
    aiming.at({ socket: 0 });
    aiming.at({ socket: 2 }); // There is one already.
    aiming.at({ socket: 3 });
    expect(asked).toEqual(['Which kiss?', 'again', 'again', 'Which lamp?', 'again']);
    expect(chosen).toEqual([{ ...lipstick, from: 0, socket: 3 }]);
  });

  it('does not ask for the lamp if only one is left', () => {
    const { aiming, asked, chosen } = takeLipstick(['moon', 'ghost', 'lava'], [2, 0]);
    aiming.at({ socket: 2 });
    expect(asked).toEqual(['Which kiss?']);
    expect(chosen).toEqual([{ ...lipstick, from: 2, socket: 1 }]);
  });
});
