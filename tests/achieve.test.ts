import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { achievements, dares, endings, truths } from '../src/content/index.ts';
import { earned, watch } from '../src/game/achieve.ts';
import { nextNight, newRun, sleepless, type Run } from '../src/game/run.ts';
import type { Game } from '../src/game.ts';

const src = join(import.meta.dirname, '../src'), files = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : p.endsWith('.ts') ? [p] : []; });
const data = () => ({ n: {} as Record<string, number>, truths: [] as string[], dares: [] as string[], mouths: [] as Run['mouth3'][], done: [] as string[], endings: [] as string[], run: null });
/** The parts of the game that count and save, without the game. */
function fake(d = data()) {
  const shown: string[] = [], g = { data: d, run: null as Run | null, world: { setBulbs: () => {} }, onUnlock: (_: string) => {}, store() {}, checkpoint() { this.store(); }, tally(k: string, x = 1) { return (d.n[k] = (d.n[k] ?? 0) + x); }, unlock(id: string) { if (d.done.includes(id)) return; d.done.push(id); this.onUnlock(id); this.store(); } };
  watch(g as unknown as Game, (id) => shown.push(id)); return { g, d, shown };
}
beforeEach(() => { (globalThis as { window?: unknown }).window = {}; });

describe('achievements', () => {
  it('has a place in the program for each of the 26, and no id that does not exist', () => {
    const code = files(src).filter((p) => !p.includes('/content/') && !p.includes('/lab/')).map((p) => readFileSync(p, 'utf8')).join('\n'); expect(achievements).toHaveLength(26);
    for (const a of achievements) if (a.id.startsWith('end.')) expect(endings.some((e) => 'end.' + e.id === a.id), a.id).toBe(true); else expect(code.includes(`['${a.id}',`) || code.includes(`unlock('${a.id}')`), a.id).toBe(true);
    for (const m of code.matchAll(/unlock\('([^']+)'\)/g)) expect(achievements.some((a) => a.id === m[1]) || m[1] === 'end.', m[1]).toBe(true); for (const e of endings) expect(achievements.some((a) => a.id === 'end.' + e.id), e.id).toBe(true);
  });
  it('gives nothing to somebody who has only just begun', () => { expect(earned(data() as never, newRun(3))).toEqual([]); });
  it('counts won hands, called parts and drawn mouths', () => {
    const { g, shown } = fake(); g.run = newRun(3); g.tally('lost'); expect(shown).toEqual([]); g.tally('won'); g.tally('won'); g.tally('called'); expect(shown).toEqual(['first-win', 'called']); g.data.mouths.push([[[0, 0, 1]]]); g.store(); /* a ready-made one is no work of art */ expect(shown.at(-1)).toBe('called'); g.tally('drew'); expect(shown.at(-1)).toBe('artist');
  });
  it('wants eight lights that burn at the same time', () => {
    const { g, shown } = fake(); g.run = newRun(3); g.run.bulbs = Array.from({ length: 8 }, (_, i) => ({ kind: i ? 'warm' : 'moon', on: i !== 4 })); g.world.setBulbs(); expect(shown).toEqual([]); g.run.bulbs[4].on = true; g.world.setBulbs(); expect(shown).toEqual(['watts']);
  });
  it('wants every Truth and every Dare', () => {
    const { g, d, shown } = fake(); d.truths.push(...truths.slice(1).map((x) => x.id)); d.dares.push(...dares.slice(1).map((x) => x.id)); g.store(); expect(shown).toEqual([]); d.truths.push(truths[0].id); g.store(); expect(shown).toEqual(['truths']); d.dares.push(dares[0].id); g.store(); expect(shown).toEqual(['truths', 'dares']); expect(truths.length).toBeGreaterThanOrEqual(16); expect(dares.length).toBeGreaterThanOrEqual(10);
  });
  it('adds up honest noes over the weeks, also when a night starts again', () => {
    const { g, d, shown } = fake(); g.run = newRun(3); g.checkpoint(); g.run.noes = 1; g.checkpoint(); g.checkpoint(); expect(d.n.noes).toBe(1); g.run = { ...g.run, noes: 0 }; g.checkpoint(); g.run.noes = 1; g.checkpoint(); expect(d.n.noes).toBe(2); expect(shown).toEqual([]);
    g.run = newRun(4); g.checkpoint(); g.run.noes = 1; g.checkpoint(); expect(shown).toEqual(['noes']);
  });
  it('sees what happened on night 6', () => { const { g, shown } = fake(); g.run = newRun(3); g.run.flags.noticed = true; g.checkpoint(); expect(shown).toEqual(['noticed']); });
  it('unlocks Insomnia when the night is reached, and only there', () => {
    const { g, shown } = fake(); g.run = newRun(3); g.run.night = 7; g.checkpoint(); expect(shown).toEqual([]); g.run = sleepless(3); while (g.run.night < 5) { expect(shown).toEqual([]); nextNight(g.run); g.checkpoint(); } expect(shown).toEqual(['insomnia-5']); while (g.run.night < 12) nextNight(g.run); g.checkpoint(); expect(shown).toEqual(['insomnia-5', 'insomnia-12']);
  });
  it('makes up for endings that were seen before, once', () => { const d = data(); d.endings.push('goodnight', 'window'); d.done.push('end.window'); const { g, shown } = fake(d); expect(d.done).toContain('end.goodnight'); expect(shown).toEqual(['end.goodnight']); g.store(); expect(shown).toHaveLength(1); });
  it('comes once, however often it is earned', () => { const { g, d, shown } = fake(); g.tally('won'); g.tally('won'); g.unlock('first-win'); expect(d.done).toEqual(['first-win']); expect(shown).toEqual(['first-win']); });
  it('tells Steam at one place only, and that is where the notice is due', () => { const code = files(src).filter((p) => !p.includes('/lab/')).filter((p) => /shell\?\.unlock\(/.test(readFileSync(p, 'utf8'))).map((p) => p.slice(src.length + 1)); expect(code.filter((p) => p !== 'shell.ts')).toEqual(['ui/notice.ts']); });
});
