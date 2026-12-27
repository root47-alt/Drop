import { describe, expect, it, vi } from 'vitest';
import { dares, nights } from '../src/content/index.ts';
import type { Beat, Fx, Pose, Stage } from '../src/content/types.ts';
import { newRun, type Run } from '../src/game/run.ts';
import { usual } from '../src/scenes/stagehand.ts';

vi.hoisted(() => { (globalThis as { document?: unknown }).document ??= { baseURI: 'http://127.0.0.1/' }; }); // the loader of the pictures asks for it, no picture is loaded here

/** Where she is and what the window does. `by`: the way she took when it was not the window. */
interface Room { open: boolean; out: boolean; by: Fx | ''; black: boolean }
const BY: Partial<Record<string, true>> = { door: true, 'fridge-open': true, 'to-drapes': true };
const wrong: string[] = [];

/** Walks a scene the way the game plays it, every answer and every "if", and writes down where she flies through the glass. */
function walk(beats: readonly Beat[], from: Room[], place: string): Room[] {
  let rooms = from, after = 'the beginning'; const tell = (what: string): void => { const line = `${place}, after ${after}: ${what}`; if (!wrong.includes(line)) wrong.push(line); };
  const fx = (r: Room, f: Fx): void => { if (f === 'window-open') r.open = true; else if (f === 'window-shut') r.open = false; else if (f === 'black') r.black = true; else if (f === 'light') r.black = false; else if (BY[f]) r.by = f; };
  const pose = (r: Room, p: Pose, next: Fx | undefined): void => {
    if (!p.body) return; const out = p.body === 'gone', seen = out && !!p.eyes && p.eyes !== 'closed'; if (next && BY[next]) r.by = next; /* the fridge is shown when she is already there */
    if (out !== r.out && !r.open && !r.black && !r.by && !seen) tell(out ? 'she leaves through a shut window' : 'she comes in through a shut window'); if (!out) r.by = ''; r.out = out;
  };
  const stage = (r: Room, s: Stage | Beat, next: Stage | Beat | undefined): void => { if ('fx' in s) fx(r, s.fx); else if ('pose' in s && s.pose && !('ask' in s)) pose(r, s.pose, next && 'fx' in next ? next.fx : undefined); };
  beats.forEach((b, i) => {
    rooms = rooms.flatMap((x) => {
      const r = { ...x }; if ('if' in b) return [...walk(b.then, [{ ...r }], place), ...walk(b.else ?? [], [{ ...r }], place)]; if ('ask' in b) return b.ask.flatMap((a) => walk(a.then ?? [], [{ ...r }], place));
      stage(r, b, beats[i + 1]); const before = r.open; if ('meanwhile' in b) b.meanwhile?.forEach((s, k, all) => stage(r, s, all[k + 1]));
      const t = 'tell' in b ? b.tell : 'write' in b ? b.write : null; if (t) { after = `"${t.en}"`; if (/\bwindow (is )?open\b/i.test(t.en) && !before && !r.open) tell('the window is shut'); } return [r];
    });
    rooms = [...new Map(rooms.map((r) => [JSON.stringify(r), r])).values()];
  });
  return rooms;
}

describe('the room does what the scripts say', () => {
  it('she never goes through a shut window, and when a text calls it open, it is open', () => {
    for (const s of nights) for (const again of [false, true]) {
      const run: Run = { ...newRun(1), night: s.id, again }, lies = (from: number): Room[] => [{ open: s.id === 7 || !!usual(run, from)?.on.includes('window-open'), out: false, by: '', black: false }], at = (x: string): string => `night ${s.id}, ${x}${again ? ', second week' : ''}`;
      walk((again && s.enterAgain) || s.enter, [{ open: s.id === 7, out: true, by: '', black: false }], at('enter')); walk((again && s.leaveAgain) || s.leave, lies(9), at('leave'));
      for (const part of ['before', 'won', 'lost'] as const) s[part]?.forEach((beats, h) => { if (beats) walk(beats, lies(h), at(`${part} ${h}`)); });
    }
    for (const d of dares) walk(d.beats, [{ open: false, out: false, by: '', black: false }], `dare ${d.id}`);
    expect(wrong).toEqual([]);
  });
});
