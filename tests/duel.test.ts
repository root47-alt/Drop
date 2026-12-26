import { describe, expect, it } from 'vitest';
import { canFeed, deal, defaultHand, feed, give, isRisky, plan, stake, take, trusting, type HandCfg, type HandState } from '../src/game/duel.ts';
import { actingFor, LIVE, PARTS, rehearse, type Part } from '../src/game/talk.ts';
import { beliefs, choose, learn, newReader, type Cue } from '../src/game/reader.ts';
import { blackoutOdds, facts, newBelief, observe, rehearsed, revealed } from '../src/game/infer.ts';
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
  it('real parts always perk up at the Blackout and acting parts never do', () => each({}, (s, a) => { for (const v of s.voices!) { const acting = v.part === 'mouth' || a.includes(v.part); expect(v.real).toBe(!acting); expect(v.card === oddId(s)).toBe(!acting); } }));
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
  it('never moves her cards while you look, and the bow is tied without looking', () => { let onOdd = 0, n = 0, want = 0; each({ bow: true }, (s) => { expect(s.lumi.filter((c) => c.bow).length).toBe(1); n++; want += 1 / s.lumi.length; if (s.lumi.find((c) => c.bow)!.sym === 'blackout') onOdd++; }); expect(Math.abs(onOdd - want) / n).toBeLessThan(0.05); });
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
          if (s.turn === 'you') { const o = blackoutOdds(b, s); expect(o.length).toBe(s.lumi.length); const odds = isRisky(s) ? o[s.lumi.findIndex((c) => c.sym === 'blackout')] : 1; expect(odds).toBeGreaterThan(0); const id = rng.pick(s.lumi).id; b = observe(b, s, id); s = take(s, id).state; }
          else { const g = give(s, rng.pick(s.you).id, reader, cuesOf(s)); s = g.state; reader = g.reader; }
          const f = facts(b); for (const p of LIVE) { all++; if (f[p] !== '?') { known++; expect(f[p]).toBe(acting.includes(p) ? 'acting' : 'real'); } }
        }
        b = revealed(acting); want = 1 + rng.int(2); const r = rehearse(acting, want, rng); acting = r.acting; b = rehearsed(b, r.change, want); expect(b.h.some((h) => h.acting.join() === acting.join() && h.w > 0)).toBe(true);
      }
    }
    expect(known / all).toBeGreaterThan(0.4);
  });
});

describe('her reading of you', () => {
  const cues = (lift: number, n = 4): Cue[] => Array.from({ length: n }, (_, i) => ({ id: i, x: i / (n - 1), lifted: i === lift, grip: 0 }));
  const rate = (r: ReturnType<typeof newReader>, c: Cue[], want: number, skill = 1) => Array.from({ length: 4000 }, (_, i) => choose(r, c, skill, new Rng(i + 1)).index).filter((i) => i === want).length / 4000;
  it('beliefs are probabilities', () => { const b = beliefs(newReader(), cues(1)); expect(b.reduce((a, x) => a + x, 0)).toBeCloseTo(1); });
  it('at first she loves a card that sticks out', () => expect(rate(newReader(), cues(1, 2), 1)).toBeGreaterThan(0.68));
  it('gets wary after being burned by it three times', () => { let r = newReader(); for (let i = 0; i < 3; i++) r = learn(r, cues(1, 2), 1); expect(rate(r, cues(1, 2), 1)).toBeLessThan(0.55); });
  it('learns where you like to hide it', () => { let r = newReader(); for (let i = 0; i < 8; i++) r = learn(r, cues(-1), 0); expect(r.w.left).toBeGreaterThan(0.8); expect(rate(r, cues(-1), 0, 1.6)).toBeLessThan(0.1); });
  it('learns that you cling to the bad card on purpose', () => { let r = newReader(); const c = (g: number): Cue[] => [{ id: 0, x: 0, lifted: false, grip: g }, { id: 1, x: 1, lifted: false, grip: 0 }]; expect(rate(r, c(1), 0)).toBeGreaterThan(0.55); for (let i = 0; i < 5; i++) r = learn(r, c(1), 0); expect(rate(r, c(1), 0)).toBeLessThan(0.45); });
  it('is only guessing in the dark', () => expect(Math.abs(rate(newReader(), cues(1), 1, 0) - 0.25)).toBeLessThan(0.05));
  it('parts list is complete', () => expect(PARTS.length).toBe(4));
});
