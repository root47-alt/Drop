import { describe, expect, it } from 'vitest';
import { canFeed, deal, defaultHand, feed, give, isRisky, liars, plan, shuffles, spare, stake, take, trusting, type HandCfg, type HandState } from '../src/game/duel.ts';
import { actingFor, LIVE, PARTS, rehearse, type Part } from '../src/game/talk.ts';
import { decide, learn, newReader, placeOf, pool, type Cue, type ReaderState } from '../src/game/reader.ts';
import { blackoutOdds, facts, newBelief, observe, rehearsed, revealed, shifted } from '../src/game/infer.ts';
import { Rng } from '../src/game/rng.ts';

const cuesOf = (s: HandState): Cue[] => s.you.map((c, i) => ({ id: c.id, x: s.you.length < 2 ? 0.5 : i / (s.you.length - 1), lifted: false, grip: 0 }));
const odd = (h: HandState['you']) => h.filter((c) => c.sym === 'blackout').length;
const actingOf = (seed: number): Part[] => new Rng(seed).sample(LIVE, seed % 3);

function playRandom(cfg: HandCfg, seed: number, each?: (s: HandState) => void) {
  const rng = new Rng(seed ^ 0x5bd1); let s = deal(cfg, seed); let reader = newReader(); let steps = 0;
  while (!s.over) {
    each?.(s);
    if (s.turn === 'you') s = take(s, rng.pick(s.lumi).id).state;
    else { const cues = cuesOf(s); const p = plan(s, reader, cues); const g = give(p.state, p.id, reader, cues); s = g.state; reader = g.reader; }
    if (++steps > 500) throw new Error('hand never ends');
  }
  return { s, steps };
}

describe('the card game', () => {
  it('keeps the two hands complementary: the holder always has exactly one extra card', () => {
    for (let seed = 1; seed < 400; seed++) playRandom({ ...defaultHand, pairs: 1 + (seed % 7) }, seed, (s) => {
      expect(odd(s.you) + odd(s.lumi)).toBe(1); const [h, c] = odd(s.you) ? [s.you, s.lumi] : [s.lumi, s.you];
      expect(h.length - c.length).toBe(1); for (const x of c) expect(h.some((y) => y.sym === x.sym)).toBe(true);
    });
  });
  it('the side stuck with the Blackout loses, or wins when it is lucky', () => {
    let y = 0, l = 0;
    for (let seed = 1; seed < 600; seed++) { const { s } = playRandom({ ...defaultHand, lucky: seed % 2 === 0 }, seed); const stuck = odd(s.you) ? 'you' : 'lumi'; expect(s.over!.winner).toBe(s.cfg.lucky ? stuck : stuck === 'you' ? 'lumi' : 'you'); s.over!.winner === 'you' ? y++ : l++; }
    expect(y).toBeGreaterThan(200); expect(l).toBeGreaterThan(150);
  });
  it('two Blackouts are a pair: with one on each side nobody can lose', () => {
    for (let seed = 1; seed < 400; seed++) { const { s } = playRandom({ ...defaultHand, pairs: 1 + (seed % 7), odd: { you: 1, lumi: 1 } }, seed); expect(s.over!.winner).toBe('nobody'); expect(s.you.length + s.lumi.length).toBe(0); }
  });
  it('can start with the Blackout in your hand', () => {
    const wins = { you: 0, lumi: 0, nobody: 0 }; for (let seed = 1; seed < 900; seed++) wins[playRandom({ ...defaultHand, odd: { you: 1, lumi: 0 }, first: 'lumi' }, seed).s.over!.winner]++;
    expect(wins.nobody).toBe(0); expect(wins.lumi).toBeGreaterThan(wins.you);
  });
  it('is fully determined by its seed', () => { for (const seed of [3, 77, 4096]) expect(playRandom(defaultHand, seed)).toEqual(playRandom(defaultHand, seed)); });
  it('puts one more light at stake every time the Blackout comes back', () => {
    let s = deal({ ...defaultHand, pairs: 1 }, 5); expect(stake(s)).toBe(1);
    for (let i = 0; i < 3; i++) { s = take(s, s.lumi.find((c) => c.sym === 'blackout')!.id).state; expect(stake(s)).toBe(1 + i); s = give(s, s.you.find((c) => c.sym === 'blackout')!.id, newReader()).state; }
  });
});

describe('two parts of her argue', () => {
  const each = (over: Partial<HandCfg>, fn: (s: HandState, acting: Part[]) => void) => { for (let seed = 1; seed < 500; seed++) { const acting = actingOf(seed); playRandom({ ...defaultHand, ...over, acting }, seed, (s) => { if (s.turn === 'you' && s.voices) fn(s, acting); }); } };
  const oddId = (s: HandState) => s.lumi.find((c) => c.sym === 'blackout')!.id;
  it('exactly two parts speak on every risky draw, and never her mouth at the last two cards', () => { let last = 0; each({}, (s) => { expect(s.voices!.length).toBe(2); expect(new Set(s.voices!.map((v) => v.part)).size).toBe(2); if (s.lumi.length === 2) { last++; expect(s.voices!.some((v) => v.part === 'mouth')).toBe(false); } }); expect(last).toBeGreaterThan(200); });
  it('real parts always perk up at the Blackout and acting parts never do', () => each({}, (s) => { for (const v of s.voices!) { const acting = v.part === 'mouth' || s.cfg.acting.includes(v.part); expect(v.real).toBe(!acting); expect(v.card === oddId(s)).toBe(!acting); } }));
  it('a painted mouth knows nothing', () => { let hit = 0, n = 0, want = 0; each({ mouth: 'paint' }, (s) => { const m = s.voices!.find((v) => v.part === 'mouth'); if (m) { n++; want += 1 / s.lumi.length; if (m.card === oddId(s)) hit++; } }); expect(Math.abs(hit - want) / n).toBeLessThan(0.05); });
  it('without a mouth or with a mask on, that part never speaks', () => { each({ mouth: 'none' }, (s) => expect(s.voices!.some((v) => v.part === 'mouth')).toBe(false)); each({ hidden: ['eyes'] }, (s) => expect(s.voices!.some((v) => v.part === 'eyes')).toBe(false)); });
  it('a coloured bulb makes its part speak every time', () => each({ always: ['wings'] }, (s) => expect(s.voices!.some((v) => v.part === 'wings')).toBe(true)));
  it('giving her a light makes everything real for one draw', () => {
    const s = deal({ ...defaultHand, acting: ['eyes', 'wings'] }, 12); expect(canFeed(s, 1)).toBe(false); expect(canFeed(s, 2)).toBe(true);
    const f = feed(s); expect(f.voices!.length).toBe(3); for (const v of f.voices!) { expect(v.card).toBe(oddId(f)); expect(v.real).toBe(true); } expect(canFeed(f, 5)).toBe(false);
  });
  it('called it: taking a card an acting part wanted leaves her flustered and late', () => {
    let seen = 0;
    for (let seed = 1; seed < 300; seed++) { const s = deal({ ...defaultHand, acting: ['eyes'] }, seed); const v = s.voices!.find((x) => !x.real); if (!v) continue; const t = take(s, v.card!); expect(t.blackout).toBe(false); expect(t.called).toContain(v.part); expect(t.state.flustered).toBe(true); const id = t.state.you[0].id; const g = give(t.state, id, newReader(), []); if (g.state.voices) { seen++; for (const w of g.state.voices) expect(w.late).toBe(!w.real); expect(g.state.flustered).toBe(false); } }
    expect(seen).toBeGreaterThan(100);
  });
  it('the bow hangs on a card that some part of her body wants', () => { let n = 0, safe = 0; each({ bow: true, mouth: 'paint' }, (s) => { const tied = s.lumi.filter((c) => c.bow); expect(tied.length).toBe(1); const want = s.voices!.filter((v) => v.part !== 'mouth' && v.card !== null).map((v) => v.card); if (want.length) expect(want).toContain(tied[0].id); n++; if (tied[0].sym !== 'blackout') safe++; }); expect(safe / n).toBeGreaterThan(0.3); expect(safe / n).toBeLessThan(0.75); });
  it('a painted mouth has nothing to be caught at', () => { let n = 0; for (let seed = 1; seed < 400; seed++) { const s = deal({ ...defaultHand, mouth: 'paint' }, seed), m = s.voices!.find((v) => v.part === 'mouth' && v.card !== oddId(s)); if (!m) continue; n++; const t = take(s, m.card!); expect(t.called).toEqual([]); expect(t.state.flustered).toBe(false); } expect(n).toBeGreaterThan(60); });
});

describe('a lie that has been found out', () => {
  const oddId = (s: HandState) => s.lumi.find((c) => c.sym === 'blackout')!.id;
  /** Plays on and takes the card of a lying part whenever there is one. */
  const hunt = (cfg: HandCfg, seed: number, each: (before: HandState, after: HandState, found: Part[]) => void) => { const rng = new Rng(seed); let s = deal(cfg, seed); while (!s.over) { if (s.turn === 'you') { const v = s.voices?.find((x) => !x.real && x.part !== 'mouth' && x.card !== oddId(s)), t = take(s, v ? v.card! : rng.pick(s.lumi).id); if (isRisky(s)) each(s, t.state, t.called.filter((p) => p !== 'mouth')); s = t.state; } else { const p = plan(s, newReader(), cuesOf(s)); s = give(p.state, p.id, newReader(), cuesOf(s)).state; } } return s; };
  it('makes that part honest until the hand is over, and exactly one of the others lies instead', () => {
    let moved = 0, bare = 0; for (let seed = 1; seed < 400; seed++) hunt({ ...defaultHand, pairs: 7, acting: actingOf(seed) }, seed, (a, b, found) => {
      for (const p of a.caught) { expect(b.caught).toContain(p); expect(a.voices!.some((v) => v.part === p && !v.real)).toBe(false); } if (!found.length) { expect(b.cfg.acting).toEqual(a.cfg.acting); return; }
      expect(b.caught).toEqual([...a.caught, ...found]); if (b.over) { expect(b.cfg.acting).toEqual(a.cfg.acting); return; } const left = spare(b); expect(b.cfg.acting.length).toBe(left.length ? 1 : 0); for (const p of b.cfg.acting) expect(left).toContain(p); if (left.length) moved++; else bare++;
      const still = a.cfg.acting.filter((p) => !b.caught.includes(p)); if (still.length) expect(still).toContain(b.cfg.acting[0]);
    }); expect(moved).toBeGreaterThan(200); expect(bare).toBeGreaterThan(20);
  });
  it('never moves to a part that is hidden or lit by a coloured bulb', () => { for (let seed = 1; seed < 200; seed++) hunt({ ...defaultHand, pairs: 7, acting: ['eyes'], honest: ['wings'] }, seed, (_a, b) => { expect(b.cfg.acting).not.toContain('wings'); }); for (let seed = 1; seed < 200; seed++) hunt({ ...defaultHand, pairs: 7, acting: ['eyes'], hidden: ['wings'] }, seed, (_a, b) => { expect(b.cfg.acting).not.toContain('wings'); }); });
  it('is forgotten after the hand: only those who got away with it go on lying', () => { for (let seed = 1; seed < 200; seed++) { const s = hunt({ ...defaultHand, acting: actingOf(seed) }, seed, () => {}); for (const p of liars(s)) { expect(s.cfg.acting).toContain(p); expect(s.caught).not.toContain(p); } } });
});

describe('she shuffles', () => {
  it('before every risky draw of yours but the first, and not without her mouth', () => {
    let same = 0, n = 0, still = 0, k = 0;
    for (let seed = 1; seed < 500; seed++) for (const mouth of ['act', 'paint', 'none'] as const) {
      const rng = new Rng(seed); let s = deal({ ...defaultHand, mouth }, seed);
      while (!s.over) { if (s.turn === 'you') { s = take(s, rng.pick(s.lumi).id).state; continue; } const was = s.lumi.map((c) => c.id), id = rng.pick(s.you).id; s = give(s, id, newReader()).state; if (s.over || !isRisky(s)) continue; expect(shuffles(s)).toBe(mouth !== 'none'); const now = s.lumi.map((c) => c.id).filter((x) => was.includes(x)), old = was.filter((x) => now.includes(x)); if (now.length < 4) continue; if (mouth === 'none') { k++; if (now.join() === old.join()) still++; } else { n++; if (now.join() === old.join()) same++; } }
    }
    expect(n).toBeGreaterThan(300); expect(same / n).toBeLessThan(0.1); expect(still).toBe(k);
  });
  it('the Blackout may be anywhere afterwards', () => { const at = [0, 0, 0, 0]; for (let seed = 1; seed < 2500; seed++) { let s = deal({ ...defaultHand, pairs: 4 }, seed); s = take(s, s.lumi.find((c) => c.sym !== 'blackout')!.id).state; s = give(s, s.you[0].id, newReader()).state; if (s.voices && s.lumi.length === 3) at[s.lumi.findIndex((c) => c.sym === 'blackout')]++; } const n = at[0] + at[1] + at[2]; for (const x of at.slice(0, 3)) expect(Math.abs(x / n - 1 / 3)).toBeLessThan(0.04); });
});

describe('between hands', () => {
  it('more light, more acting', () => { expect([1, 3, 4, 5, 6, 8].map((n) => actingFor(n))).toEqual([0, 0, 1, 1, 2, 2]); });
  it('she changes exactly one thing', () => {
    const rng = new Rng(4); let a: Part[] = ['eyes'];
    for (let i = 0; i < 200; i++) { const r = rehearse(a, a.length, rng); expect(r.change).toBe('swap'); expect(r.acting.length).toBe(a.length); expect(r.acting.filter((p) => !a.includes(p)).length).toBe(1); a = r.acting; if (i === 100) { const m = rehearse(a, 2, rng); expect(m.change).toBe('more'); expect(m.acting).toEqual(expect.arrayContaining(a)); a = m.acting; } }
    for (let i = 0; i < 100; i++) { const r = rehearse(['wings'], 1, rng, ['eyes']); expect(r.acting).toEqual(['antennae']); }
    expect(actingFor(8, ['eyes'])).toBe(1); expect(actingFor(2, ['eyes'])).toBe(0);
    const l = rehearse(['eyes', 'wings'], 0, rng); expect(l).toEqual({ acting: [], change: 'less' }); expect(rehearse([], 0, rng).change).toBe('same');
  });
});

describe('in the dark she believes you', () => {
  it('takes the card unless you say it is the Blackout', () => { const s = deal({ ...defaultHand, odd: { you: 1, lumi: 0 }, first: 'lumi' }, 9); const odd = s.you.find((c) => c.sym === 'blackout')!.id, ok = s.you.find((c) => c.sym !== 'blackout')!.id; expect(trusting(s, odd, false).id).toBe(odd); expect(trusting(s, ok, false).id).toBe(ok); for (let i = 0; i < 20; i++) expect(trusting({ ...s, rng: [i, 2, 3, 4] as HandState['rng'] }, odd, true).id).not.toBe(odd); });
  it('double means one more light', () => { expect(stake(deal({ ...defaultHand, double: true, baseStake: 2 }, 3))).toBe(3); });
});

describe('field notes only state what is certain', () => {
  it('never contradict the truth, through a whole night', () => {
    let known = 0, all = 0;
    for (let seed = 1; seed < 250; seed++) {
      const rng = new Rng(seed * 31); let want = 1 + (seed % 2); let acting = rng.sample(LIVE, want); let b = newBelief(want);
      for (let hand = 0; hand < 4; hand++) {
        let s = deal({ ...defaultHand, mouth: hand % 2 ? 'paint' : 'act', acting }, rng.int(1e9)); let reader = newReader();
        while (!s.over) {
          if (s.turn === 'you') { const o = blackoutOdds(b, s); expect(o.length).toBe(s.lumi.length); const odds = isRisky(s) ? o[s.lumi.findIndex((c) => c.sym === 'blackout')] : 1; expect(odds).toBeGreaterThan(0); const id = rng.pick(s.lumi).id; b = observe(b, s, id); const t = take(s, id); s = t.state; if (!s.over && t.called.some((p) => p !== 'mouth')) b = shifted(b, s); }
          else { const g = give(s, rng.pick(s.you).id, reader, cuesOf(s)); s = g.state; reader = g.reader; }
          const f = facts(b); for (const p of LIVE) { all++; if (f[p] !== '?') { known++; expect(f[p]).toBe(s.cfg.acting.includes(p) ? 'acting' : 'real'); } }
        }
        acting = liars(s); b = revealed(acting); want = 1 + rng.int(2); const r = rehearse(acting, want, rng); acting = r.acting; b = rehearsed(b, r.change, want); expect(b.h.some((h) => h.acting.join() === acting.join() && h.w > 0)).toBe(true);
      }
    }
    expect(known / all).toBeGreaterThan(0.4);
  });
});

describe('her notes on you', () => {
  /** `lift` and `ask` are places in the fan, `grip` is what you say about the card under her finger. */
  const hand = (n: number, x: { lift?: number; ask?: number; grip?: number } = {}): Cue[] => Array.from({ length: n }, (_, i) => ({ id: i, x: n < 2 ? 0.5 : i / (n - 1), lifted: i === x.lift, grip: i === x.ask ? x.grip ?? 1 : 0 }));
  const all = (r: ReaderState, c: Cue[], blind = false, wants = false): number[] => { const n = new Array(c.length).fill(0) as number[]; for (let i = 0; i < 600; i++) n[decide(r, c, new Rng(i + 1), blind, wants)]++; return n.map((x) => x / 600); };
  const only = (r: ReaderState, c: Cue[], i: number, wants = false): void => expect(all(r, c, false, wants)[i]).toBe(1);
  it('at first she takes a card that sticks out, every time', () => { for (let i = 0; i < 4; i++) only(newReader(), hand(4, { lift: i }), i); });
  it('at first she takes what you hold on to and leaves what you let go', () => { only(newReader(), hand(4, { ask: 2, grip: 1 }), 2); expect(all(newReader(), hand(4, { ask: 2, grip: -1 }))[2]).toBe(0); });
  it('your word counts first, the lifted card second', () => { only(newReader(), hand(4, { ask: 2, grip: 1, lift: 0 }), 2); only(newReader(), hand(4, { ask: 2, grip: -1, lift: 0 }), 0); });
  it('the same trick does not work twice in a row', () => {
    let r = learn(newReader(), hand(4, { lift: 1 }), 1, 1); expect(r.lift).toBe(1); expect(all(r, hand(4, { lift: 1 }))[1]).toBe(0);
    r = learn(newReader(), hand(4, { ask: 3, grip: 1 }), 3, 3); expect(r.hold).toBe(1); expect(all(r, hand(4, { ask: 3, grip: 1 }))[3]).toBe(0); only(r, hand(4, { ask: 3, grip: -1 }), 3);
  });
  it('learns only from what she has seen', () => {
    const c = hand(4, { ask: 0, grip: 1, lift: 2 }); expect(learn(newReader(), c, 1, 3)).toEqual(newReader()); // She took something else and does not know where the Blackout is.
    expect(learn({ ...newReader(), hold: 1 }, c, 0, 3).hold).toBe(-1); expect(learn({ ...newReader(), lift: 1 }, c, 2, 3).lift).toBe(-1); // A harmless card in her hand clears the word, or the gesture, that came with it.
    const x = learn(newReader(), c, 3, 3); expect([x.hold, x.lift]).toEqual([-1, -1]); const y = learn(newReader(), hand(4, { ask: 0, grip: -1 }), 3, 3); expect(y.hold).toBe(1); // The Blackout in her hand tells her what the other cards were.
  });
  it('writes down where it lives only when she finds it there twice in a row, and then stays away', () => {
    let r = learn(newReader(), hand(4), 0, 0); expect(r.home).toBe(null); r = learn(r, hand(3), 0, 0); expect(r.home).toBe('left'); expect(pool(r, hand(4))).toEqual([2, 3]); expect(placeOf(0.2)).toBe('left'); r = learn(r, hand(4), 3, 3); expect(r.home).toBe(null);
  });
  it('when the Blackout wins she goes after it with the same notes', () => { only(newReader(), hand(3, { ask: 1, grip: -1 }), 1, true); expect(all(newReader(), hand(3, { ask: 1, grip: 1 }), false, true)[1]).toBe(0); expect(all(newReader(), hand(3, { lift: 0 }), false, true)[0]).toBe(0); });
  it('behind a sleep mask she only guesses', () => { for (const x of all(newReader(), hand(4, { lift: 1 }), true)) expect(Math.abs(x - 0.25)).toBeLessThan(0.07); });
  it('always finds a card, whatever the notes say', () => { for (const hold of [-1, 1] as const) for (const lift of [-1, 1] as const) for (const home of [null, 'left', 'middle', 'right'] as const) for (const wants of [false, true]) for (let n = 1; n < 6; n++) for (let l = -1; l < n; l++) for (let k = -1; k < n; k++) for (const grip of [-1, 1]) { const i = decide({ hold, lift, home, last: null }, hand(n, { lift: l, ask: k, grip }), new Rng(7), false, wants); expect(i).toBeGreaterThanOrEqual(0); expect(i).toBeLessThan(n); } });
  it('parts list is complete', () => expect(PARTS.length).toBe(4));
});
