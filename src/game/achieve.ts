import { dares, truths } from '../content/index.ts';
import type { Game, SaveData } from '../game.ts';
import { notice } from '../ui/notice.ts';
import { SOCKETS, lights, type Run } from './run.ts';

/**
 * When the 26 achievements unlock (texts: src/content/achievements.ts). Whatever can be read from the save file or from the running week is read here, each time the game counts, saves or changes the lights.
 * These need a certain moment and are unlocked where it happens:
 *   end.<ending>  scenes/ending/poster.ts, with the stamp on the picture
 *   one-light     scenes/night.ts, after a hand that was won
 *   dark          scenes/night.ts, week.ts and insomnia.ts, when the last light goes out
 */

const all = (have: readonly string[], list: readonly { id: string }[]): boolean => list.length > 0 && list.every((x) => have.includes(x.id));
/** Everything that is true now, new or not. */
export function earned(d: Pick<SaveData, 'n' | 'truths' | 'dares' | 'mouths'>, r: Run | null): string[] {
  const n = (k: string): number => d.n[k] ?? 0, is: [string, boolean][] = [
    ['first-win', n('won') > 0], ['called', n('called') > 0], ['watts', !!r && r.bulbs.filter((b) => b.on).length >= SOCKETS],
    ['truths', all(d.truths, truths)], ['dares', all(d.dares, dares)], ['artist', n('drew') > 0], ['dark', !!r && r.night > 0 && r.bulbs.length > 0 && r.bulbs.every((b) => !b.on)], ['noes', n('noes') >= 3], ['noticed', !!r?.flags.noticed],
    ['insomnia-5', !!r?.endless && r.night >= 5], ['insomnia-12', !!r?.endless && r.night >= 12],
  ]; return is.filter((x) => x[1]).map((x) => x[0]);
}

/** Watches the game from the start of the program on. */
export function watch(g: Game, show: (id: string) => void = notice(g)): void {
  let busy = false, run = g.run, noes = run?.noes ?? 0, lit = run ? lights(run) : 0;
  const look = (): void => {
    if (busy) return; busy = true; const r = g.run;
    // An honest no counts for life. The run only knows those of this week, and a night that starts again forgets them.
    if (r !== run) { run = r; noes = r?.noes ?? 0; lit = r ? lights(r) : 0; } else if (r && r.noes !== noes) { if (r.noes > noes) g.tally('noes', r.noes - noes); noes = r.noes; }
    // Every light that went out, whoever did it: for the receipt in the album.
    if (r) { const n = lights(r); if (n < lit) g.tally('out', lit - n); lit = n; }
    for (const id of earned(g.data, r)) g.unlock(id); busy = false;
  };
  const after = <T extends object, K extends keyof T>(o: T, k: K): void => { const f = o[k] as unknown as (...a: unknown[]) => unknown; o[k] = ((...a: unknown[]) => { const v = f.apply(o, a); look(); return v; }) as unknown as T[K]; };
  after(g, 'store'); after(g, 'checkpoint'); after(g, 'tally'); after(g.world, 'setBulbs');
  g.onUnlock = (id) => { if (window.shell?.steam !== true) show(id); }; // Steam hears of it in Game.unlock, and shows its own notice
  // Saves from before this file existed, or a game that was closed between an ending and its stamp.
  for (const e of g.data.endings) if (!g.data.done.includes('end.' + e)) g.unlock('end.' + e);
}
