/** From the demo into the full game: the run and the mouth that she wears in it. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Game } from '../../src/game.ts';
import { beginRun, keepBooks } from '../../src/rules/books.ts';
import type { Run } from '../../src/rules/model.ts';
import { FIRST_PLAN } from '../../src/rules/profile.ts';
import { newRun } from '../../src/rules/run.ts';
import { readSave, writeSave, type Worn } from '../../src/savefile.ts';
import { shine } from '../rules/table.ts';

/** A save file on the disk of the desktop program, and a game that knows no more than what is in it. */
const NOTHING = '{}';
let disk = NOTHING;
vi.stubGlobal('window', {
  __bridge: { load: () => disk, save: (_: string, file: string) => (disk = file) },
});
const started = (): Game => {
  const data = readSave();
  return { data, store: () => writeSave(data) } as Game;
};

/** What the demo and the full game make of a waiting run. */
async function edition(mode: 'demo' | 'production') {
  vi.stubEnv('MODE', mode);
  vi.resetModules();
  return import('../../src/table/waiting.ts');
}

const DRAWN: Worn = { mouth: [[[10, 20, 9]], [[40, 34, 12]]] as never, forGood: false };

/** Night four is won, and she wears the mouth that the player drew before it. */
function wonNight(night: number, seed = 4): Run {
  const run = newRun(seed);
  run.night = night - 1;
  shine(run, run.limit * 2);
  return run;
}

/** Somebody plays the demo to its end. */
async function playTheDemo(run: Run, worn: Worn | null = DRAWN): Promise<void> {
  const { putAside } = await edition('demo');
  const g = started();
  g.data.profile = keepBooks(beginRun(g.data.profile, FIRST_PLAN), run);
  g.data.table = run;
  g.data.worn = worn;
  putAside(g, run);
}

/** And opens the title of the full game. */
async function startTheFullGame(): Promise<Game> {
  const { layOutTheWaitingRun } = await edition('production');
  const g = started();
  layOutTheWaitingRun(g);
  return g;
}

describe('the last run of the demo', () => {
  afterEach(() => {
    disk = NOTHING;
    vi.unstubAllEnvs();
  });

  it('has left the table of the demo, and lies on the one of the full game', async () => {
    const run = wonNight(4);
    await playTheDemo(run);
    expect(readSave().table).toBeNull();
    expect((await startTheFullGame()).data).toMatchObject({ table: run, waiting: null });
    expect(readSave().table).toEqual(run);
  });

  it('never goes on in the demo', async () => {
    await playTheDemo(wonNight(4));
    const { layOutTheWaitingRun } = await edition('demo');
    const g = started();
    layOutTheWaitingRun(g);
    expect(g.data.table).toBeNull();
    expect(g.data.waiting).not.toBeNull();
  });

  it('brings along the mouth that she wore, whatever she has worn since then', async () => {
    await playTheDemo(wonNight(4));
    const later = started();
    later.data.worn = null; // the next run in the demo began with her own lipstick
    later.store();
    expect((await startTheFullGame()).data.worn).toEqual(DRAWN);
  });

  it('leaves her the mouth that was chosen for every run', async () => {
    await playTheDemo(wonNight(4));
    const later = started();
    later.data.worn = { mouth: null, forGood: true };
    later.store();
    expect((await startTheFullGame()).data.worn).toEqual({ mouth: null, forGood: true });
  });

  it('makes room for a later one that gets as far', async () => {
    await playTheDemo(wonNight(4, 1));
    await playTheDemo(wonNight(4, 2));
    const { table, profile } = (await startTheFullGame()).data;
    expect(table!.seed).toBe(2);
    expect(profile).toMatchObject({ runs: 1, wins: 0 }); // the first one. The second one is not over
  });

  it('waits until you have finished the run that you are in the middle of', async () => {
    await playTheDemo(wonNight(4, 1));
    const begun = started();
    begun.data.profile = beginRun(begun.data.profile, FIRST_PLAN);
    begun.data.table = newRun(2);
    begun.store();
    const { data } = await startTheFullGame();
    expect(data.table!.seed).toBe(2);
    expect(data.waiting!.run.seed).toBe(1);

    const over = started();
    over.data.table = null;
    over.store();
    expect((await startTheFullGame()).data).toMatchObject({ table: { seed: 1 }, waiting: null });
  });

  it('is none for somebody who has never played the demo', async () => {
    expect((await startTheFullGame()).data).toMatchObject({ table: null, waiting: null });
  });
});
