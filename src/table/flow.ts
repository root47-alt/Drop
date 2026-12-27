/** A run from the first night to the last: the table, Watt's counter, the next night, the result. */
import { clear } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import type { Run } from '../rules/model.ts';
import { CardTable } from './cardtable.ts';
import { showResult, type AfterRun } from './result.ts';
import { visitShop } from './shop.ts';
import { startInSteps } from './steps.ts';
import './table.css';

/** Starts a new run. */
export function startRun(seed: number) {
  return async (g: Game): Promise<void> => {
    const { run, steps } = startInSteps(seed);
    const table = await CardTable.open(g, run);
    if (import.meta.env.DEV && g.q.has('auto')) {
      const { sitDown } = await import('./robotseat.ts');
      sitDown(table, g.q.get('auto')!, g.q.get('until'));
    }
    await table.showSteps(steps);
    await playRun(table);
  };
}

/** Goes on with a run that was saved. */
export function resumeRun(run: Run) {
  return async (g: Game): Promise<void> => {
    const table = await CardTable.open(g, structuredClone(run));
    table.restore();
    await playRun(table);
  };
}

async function playRun(table: CardTable): Promise<AfterRun> {
  for (;;) {
    switch (table.run.phase) {
      case 'card':
      case 'word':
        await table.playNight();
        break;
      case 'shop':
        await visitShop(table);
        break;
      case 'won':
      case 'lost': {
        const next = await showResult(table);
        clear(table.g.ui.hud);
        return next;
      }
    }
  }
}
