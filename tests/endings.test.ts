import { describe, expect, it, vi } from 'vitest';
vi.hoisted(() => { const x = globalThis as { document?: unknown; window?: unknown }; x.document ??= { baseURI: 'http://localhost/' }; x.window ??= x; }); // the place of the pictures is worked out when a module loads
import { endings } from '../src/content/index.ts';
import type { Beat, EndingId } from '../src/content/types.ts';
import { cueOf } from '../src/scenes/ending.ts';
import { nextHint } from '../src/scenes/ending/poster.ts';
import { FOG, messages, nameOf, shows } from '../src/scenes/ending/shows.ts';
import { knocks } from '../src/scenes/week.ts';
import { CORRECTION, CREDITS, FAKE } from '../src/ui/strings_ending.ts';

/** All beats of an ending, whichever way it goes. */
const flat = (l: readonly Beat[]): Beat[] => l.flatMap((b) => ('if' in b ? [...flat(b.then), ...flat(b.else ?? [])] : 'ask' in b ? [b, ...b.ask.flatMap((c) => flat(c.then ?? []))] : [b]));
const words = (b: Beat): string => ('say' in b ? b.say.en : 'write' in b ? b.write.en : 'tell' in b ? b.tell.en : 'paper' in b ? b.paper.en : '');

describe('endings', () => {
  it('stages all 14', () => { expect(endings).toHaveLength(14); for (const e of endings) expect(shows[e.id], e.id).toBeTruthy(); expect(endings.map((e) => e.n)).toEqual([...Array(14).keys()].map((i) => i + 1)); });
  it('has a line for every cue, so that no picture is lost when a text changes', () => {
    for (const e of endings) {
      const beats = flat(e.beats), used = new Set<string>(), show = shows[e.id], count: Record<string, number> = {}; for (const b of beats) { const n = nameOf(b); count[n] = (count[n] ?? 0) + 1; for (const after of [false, true]) { const c = cueOf(show, b, count, after); if (c) for (const k of Object.keys(show.cues)) if (show.cues[k] === c && k.startsWith('>') === after) used.add(k); } }
      // Two cues may be the same function, so only what was never found counts.
      const lost = Object.keys(show.cues).filter((k) => !used.has(k) && ![...used].some((u) => show.cues[u] === show.cues[k])); expect(lost, e.id).toEqual([]);
    }
  });
  it('writes on the glass what she says there', () => { const all = endings.flatMap((e) => flat(e.beats)); for (const l of ['en', 'es'] as const) expect(all.some((b) => ('write' in b ? b.write[l] : 'tell' in b ? b.tell[l] : '').toLowerCase().includes(FOG[l])), l).toBe(true); });
  it('brings six messages from Noa', () => { const list = flat(endings.find((e) => e.id === 'moonrise')!.beats).flatMap((b) => messages(words(b)).list); expect(list.map((x) => x.time)).toEqual(['9:02', '9:40', '10:15', '10:16', '11:31', '11:32']); });
  it('lets her knock only after MOONRISE, with trust and honest noes', () => { const r = (trust: number, noes: number) => ({ trust, noes }); expect(knocks('moonrise', r(4, 2))).toBe(true); expect(knocks('moonrise', r(3.5, 2))).toBe(false); expect(knocks('moonrise', r(6, 1))).toBe(false); expect(knocks('stairs', r(6, 6))).toBe(false); });
  it('hints at one missing ending until there is none', () => {
    const have: EndingId[] = [], n: Record<string, number> = {}; for (let i = 0; i < 40 && have.length < 14; i++) { const h = nextHint({ endings: have, n }); if (!h) break; expect(have).not.toContain(h.id); have.push(h.id); } expect(nextHint({ endings: endings.map((e) => e.id), n })).toBeNull(); expect(have.length).toBeGreaterThan(8);
  });
  it('adds up the bill', () => { const watts = (l: typeof CREDITS) => ({ sum: l.filter((x) => x.id !== 'total' && x.w).reduce((a, x) => a + parseFloat(x.w!.replace('\u2212', '-')), 0), total: parseFloat(l.find((x) => x.id === 'total')!.w!) }); const all = watts(CREDITS); expect(all.sum).toBe(all.total); expect(watts(CREDITS.filter((x) => !x.moon)).sum).toBe(all.total); expect(watts(CORRECTION).total).toBe(0); });
  it('breaks her own credits off in the middle of a word', () => { expect(FAKE.last.en.endsWith('.')).toBe(false); expect(FAKE.last.es.endsWith('.')).toBe(false); expect(FAKE.lines.filter((x) => x.en.includes('LUMI')).length).toBeGreaterThanOrEqual(5); });
});
